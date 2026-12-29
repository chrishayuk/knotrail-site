//! The browser's side: text in, JSON out. One pair of scales, one thread.
use crate::{fruit::{delivery, weighs, KINDS}, Learned, Scales, Stop, Work, CORRECTED, TOLD};
use std::{cell::RefCell, path::Path};

/// Where the host gives the page a directory.
const KEPT: &str = "/knotrail";
const LONGEST: usize = 64;

#[derive(Default)]
struct Page {
    input: Vec<u8>,
    output: String,
    scales: Option<Scales>,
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
/// Words, with a space between them: "open", "look", "learn" and how many deliveries, "forget",
/// "recall" and a delivery, "correct" with a delivery, a kind and a count, and "compare".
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
fn history(all: &[Learned]) -> String {
    let all: Vec<String> = all.iter().map(|one| {
        let graph: String = one.graph[..4].iter().map(|b| format!("{b:02x}")).collect();
        format!("{{\"graph\":\"{graph}\",\"grams\":{:?}}}", one.grams)
    }).collect();
    format!("[{}]", all.join(","))
}
fn work(work: &Work) -> String {
    let ran: Vec<String> = work.ran.iter().map(|(tick, id)| format!("[{tick},{id}]")).collect();
    format!(",\"work\":{{\"ran\":[{}],\"graphs\":{}}}", ran.join(","), work.graphs)
}
fn told(all: &[(f64, f64); KINDS]) -> String {
    format!("[{}]", all.map(|(count, shown)| format!("[{count},{shown}]")).join(","))
}
fn state(scales: &Scales) -> Result<String, Stop> {
    let deliveries: Vec<String> = (0..scales.deliveries()).map(|tick| told(&delivery(tick))).collect();
    let knows = scales.knows()?;
    Ok(format!("\"deliveries\":[{}],\"here\":{:?},\"knows\":{:?},\"told\":{},\"corrected\":{}", deliveries.join(","), scales.here(), knows.grams, history(&scales.history(TOLD)?), history(&scales.history(CORRECTED)?)))
}
fn reply(page: &mut Page) -> Result<String, Stop> {
    let text = std::str::from_utf8(&page.input).map_err(|_| Stop("not text".into()))?.to_owned();
    let mut words = text.split(' ');
    let kind = words.next().unwrap_or_default();
    let mut number = || words.next().and_then(|word| word.parse::<u64>().ok()).ok_or(Stop("a number is missing".into()));
    if kind == "open" {
        page.scales = Some(Scales::new(Path::new(KEPT))?);
    }
    let scales = page.scales.as_mut().ok_or("nothing is open")?;
    let more = match kind {
        "open" | "look" => String::new(),
        "learn" => {
            let mut all = Work::default();
            for _ in 0..number()? {
                let one = scales.learn()?;
                all.ran.extend(one.ran);
                all.graphs += one.graphs;
            }
            work(&all)
        }
        "forget" => {
            scales.forget()?;
            String::new()
        }
        "recall" => {
            let one = scales.recall(number()?)?;
            format!(",\"recalled\":{{\"told\":{},\"guessed\":{:?},\"total\":{}}}{}", told(&one.told), one.guessed, one.total, work(&one.work))
        }
        "correct" => {
            let (tick, kind, count) = (number()?, number()?, number()?);
            work(&scales.correct(tick, kind as usize, count as f64)?)
        }
        "compare" => {
            let kinds: Vec<usize> = scales.compare()?.iter().map(|id| (0..KINDS).find(|kind| weighs(*kind) == *id).ok_or("another connection changed")).collect::<Result<_, _>>()?;
            format!(",\"differ\":{kinds:?}")
        }
        _ => return Err(Stop(format!("no such request: {kind}"))),
    };
    Ok(format!("{{{}{more}}}", state(scales)?))
}
