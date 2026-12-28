//! The browser's side: text in, JSON out. One shop, one thread.
use crate::{shop, Answer, Saved, Stop, Till, Work, ROOM};
use knotrail::{Id, Pin};
use std::{cell::RefCell, path::Path};

/// Where the host gives the page a directory.
const KEPT: &str = "/knotrail";
const LONGEST: usize = 64;

#[derive(Default)]
struct Page {
    input: Vec<u8>,
    output: String,
    till: Option<Till>,
}
thread_local!(static PAGE: RefCell<Page> = RefCell::default());

#[no_mangle]
pub extern "C" fn input(length: usize) -> *mut u8 {
    PAGE.with_borrow_mut(|page| {
        page.input.clear();
        page.input.resize(length.min(LONGEST), 0);
        page.input.as_mut_ptr()
    })
}
/// Words, with a space between them:
/// "open" and perhaps the most bytes of saved results, "days" and how many, "ask" and a
/// day, "rebuild" and a day, "correct", a day, a step and a number, "restore", a day and
/// a step, "save", "checkpoint", "forget" and "look".
#[no_mangle]
pub extern "C" fn play() -> usize {
    PAGE.with_borrow_mut(|page| {
        page.output = reply(page).unwrap_or_else(|Stop(why)| format!("{{\"error\":{why:?}}}"));
        page.output.len()
    })
}
#[no_mangle]
pub extern "C" fn output() -> *const u8 {
    PAGE.with_borrow(|page| page.output.as_ptr())
}
fn hex(pin: &Pin) -> String {
    pin.iter().map(|b| format!("{b:02x}")).collect()
}
fn number(n: Option<i64>) -> String {
    n.map_or("null".into(), |n| n.to_string())
}
fn work(w: &Work) -> String {
    format!("{{\"ran\":{:?},\"restored\":{}}}", w.ran, w.restored)
}
fn answer(a: &Answer) -> String {
    format!("{{\"shelf\":{},\"total\":{},\"provenance\":\"{}\"}}", a.shelf, a.total, hex(&a.provenance))
}
fn saved(s: &Saved) -> String {
    format!("{{\"entries\":{},\"results\":{},\"bytes\":{},\"held\":{}}}", s.entries, s.results, s.bytes, s.held)
}
/// Every day as it stands. A number that is lost is null.
fn state(till: &Till) -> String {
    let days: Vec<String> = (0..till.days()).map(|day| {
        let row = [shop::SOLD, shop::BROKEN, shop::TAKEN, shop::ARRIVING, shop::SHELF, shop::TOTAL].map(|node| number(till.number(day, node)));
        format!("[{},{}]", row.join(","), till.answer(day).is_some())
    }).collect();
    let (here, lost) = till.here();
    format!("\"graph\":\"{}\",\"here\":{here},\"lost\":{lost},\"days\":[{}]", hex(&till.graph()), days.join(","))
}
fn reply(page: &mut Page) -> Result<String, Stop> {
    let text = std::str::from_utf8(&page.input)?;
    let mut words = text.split(' ');
    let kind = words.next().unwrap_or_default();
    let numbers: Vec<i64> = words.map(str::parse).collect::<Result<_, _>>()?;
    if kind == "open" {
        // The one before has the file open.
        page.till = None;
        let room = numbers.first().map_or(ROOM, |n| n.unsigned_abs());
        page.till = Some(Till::open(Path::new(KEPT), room)?);
    }
    let till = page.till.as_mut().ok_or("nothing is open")?;
    let day = numbers.first().map(|n| n.unsigned_abs());
    let step = || numbers.get(1).map(|n| n.unsigned_abs() as Id);
    let more = match (kind, day) {
        ("open" | "look", _) => String::new(),
        ("days", Some(count)) => {
            let mut done = Work::default();
            for _ in 0..count {
                let one = till.next_day()?;
                done.restored += one.restored;
                done.ran.resize(one.ran.len(), 0);
                done.ran.iter_mut().zip(one.ran).for_each(|(sum, n)| *sum += n);
            }
            format!(",\"work\":{}", work(&done))
        }
        ("ask", Some(day)) => {
            let (found, did) = till.ask(day)?;
            format!(",\"answer\":{},\"work\":{}", answer(&found), work(&did))
        }
        ("rebuild", Some(day)) => format!(",\"work\":{}", work(&till.rebuild(day)?)),
        ("correct", Some(day)) => {
            let value = *numbers.get(2).ok_or("which number?")?;
            format!(",\"work\":{}", work(&till.correct(day, step().ok_or("which step?")?, value)?))
        }
        ("restore", Some(day)) => format!(",\"work\":{}", work(&till.restore(day, step().ok_or("which step?")?)?)),
        ("save", _) => format!(",\"saved\":{}", saved(&till.save()?)),
        ("forget", _) => format!(",\"saved\":{}", saved(&till.forget()?)),
        ("checkpoint", _) => {
            let made = till.checkpoint()?;
            format!(",\"checkpoint\":{{\"day\":{},\"results\":{}}}", made.day, made.results)
        }
        _ => return Err(Stop(format!("no such request: {kind}"))),
    };
    Ok(format!("{{{}{more}}}", state(till)))
}
