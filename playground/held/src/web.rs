//! The browser's side: text in, JSON out. One run, one thread.
use crate::{counting, Run, Stop, Work};
use std::cell::RefCell;

const LONGEST: usize = 64;

#[derive(Default)]
struct Page {
    input: Vec<u8>,
    output: String,
    run: Option<Run>,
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
/// Words, with a space between them: "start" and perhaps how many readings to hold,
/// "read" and how many more, "correct", how many readings back and how many litres
/// more, and "back" to take that back.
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
fn state(run: &Run, work: Work, peak: usize) -> String {
    let answer = run.answer().map_or("null".into(), |a| {
        let provenance: String = a.provenance.iter().map(|b| format!("{b:02x}")).collect();
        format!("{{\"total\":{},\"provenance\":\"{provenance}\"}}", a.total)
    });
    let (ticks, from, live) = (run.ticks(), run.held_from(), counting::live());
    format!("{{\"ticks\":{ticks},\"from\":{from},\"bytes\":{live},\"peak\":{peak},\"asked\":{},\"restored\":{},\"answer\":{answer}}}", work.asked, work.restored)
}
fn reply(page: &mut Page) -> Result<String, Stop> {
    let text = std::str::from_utf8(&page.input).map_err(|_| Stop("not text".into()))?;
    let mut words = text.split(' ');
    let kind = words.next().unwrap_or_default();
    let numbers: Vec<i64> = words.map(str::parse).collect::<Result<_, _>>().map_err(|_| Stop("not a number".into()))?;
    let first = numbers.first().map(|n| n.unsigned_abs());
    if kind == "start" {
        // Give the one before back first, or its bytes would count too.
        page.run = None;
        page.run = Some(Run::new(first)?);
    }
    let run = page.run.as_mut().ok_or_else(|| Stop("nothing is running".into()))?;
    counting::take_peak();
    let work = match (kind, first) {
        ("start", _) => Work::default(),
        ("read", Some(count)) => run.go_on(count)?,
        ("correct", Some(back)) => run.correct(back, *numbers.get(1).ok_or_else(|| Stop("how much?".into()))?)?,
        ("back", _) => run.take_back()?.unwrap_or_default(),
        _ => return Err(Stop(format!("no such request: {kind}"))),
    };
    Ok(state(run, work, counting::take_peak()))
}
