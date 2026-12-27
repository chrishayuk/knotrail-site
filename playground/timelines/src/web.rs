//! The browser's side: text in, JSON out. One café, one thread.
use crate::{Change, Stop, Timelines, Work};
use std::cell::RefCell;

#[derive(Default)]
struct Page {
    input: Vec<u8>,
    output: String,
    cafe: Option<Timelines>,
}
thread_local!(static PAGE: RefCell<Page> = RefCell::default());

#[no_mangle]
pub extern "C" fn input(length: usize) -> *mut u8 {
    PAGE.with_borrow_mut(|page| {
        page.input.clear();
        page.input.resize(length.min(32), 0);
        page.input.as_mut_ptr()
    })
}
/// "n" starts again. "d" is the next day. "o", a timeline and 0 or 1 sends its
/// orders to the near or the far supplier from the next day on. "s" and a day
/// changes the supplier on that day in the second timeline, and "f" and a day
/// holds a street fair on it.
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
fn reply(page: &mut Page) -> Result<String, Stop> {
    let (kind, rest) = page.input.split_first().map(|(kind, rest)| (*kind, rest.to_vec())).ok_or_else(|| Stop("nothing asked".into()))?;
    if page.cafe.is_none() || kind == b'n' {
        page.cafe = Some(Timelines::new()?);
    }
    let cafe = page.cafe.as_mut().ok_or_else(|| Stop("no café".into()))?;
    let digit = |at: usize| rest.get(at).map(|b| usize::from(b.wrapping_sub(b'0'))).filter(|n| *n < 10).ok_or_else(|| Stop("a digit is missing".into()));
    let day = || std::str::from_utf8(&rest).ok().and_then(|text| text.parse::<u64>().ok()).ok_or_else(|| Stop("which day?".into()));
    let mut work: Option<Work> = None;
    match kind {
        b'n' => {}
        b'd' => cafe.next_day()?,
        b'o' => cafe.order_from(digit(0)?, digit(1)? == 1)?,
        b's' => work = Some(cafe.change(day()?, Change::Supplier)?),
        b'f' => work = Some(cafe.change(day()?, Change::Fair)?),
        _ => return Err(Stop("no such request".into())),
    }
    let lines: Vec<String> = cafe.lines.iter().map(|line| {
        let days: Vec<String> = (0..cafe.days).map(|day| {
            let d = line.day(day);
            format!("{{\"wanted\":{},\"far\":{},\"arriving\":{},\"served\":{},\"turnedAway\":{},\"left\":{},\"ordered\":{},\"orderedFar\":{},\"profit\":{},\"total\":{}}}", d.wanted, d.far, d.arriving, d.served, d.turned_away, d.left, d.ordered, d.ordered_far, d.profit, d.total)
        }).collect();
        format!("{{\"far\":{},\"days\":[{}]}}", line.far, days.join(","))
    }).collect();
    let work = work.map_or(String::new(), |w| format!(",\"work\":{{\"ran\":{:?},\"kept\":{:?},\"copied\":{}}}", w.ran, w.kept, w.copied));
    Ok(format!("{{\"days\":{},\"lines\":[{}]{work}}}", cafe.days, lines.join(",")))
}
