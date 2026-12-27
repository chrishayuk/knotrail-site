//! The browser's side: text in, JSON out. One sheet, one thread.
use crate::{Sheet, Stop, Tried};
use knotrail::substitution::Verdict;
use std::cell::RefCell;

#[derive(Default)]
struct Page {
    input: Vec<u8>,
    output: String,
    sheet: Option<Sheet>,
}
thread_local!(static PAGE: RefCell<Page> = RefCell::default());

#[no_mangle]
pub extern "C" fn input(length: usize) -> *mut u8 {
    PAGE.with_borrow_mut(|page| {
        page.input.clear();
        page.input.resize(length.min(256), 0);
        page.input.as_mut_ptr()
    })
}
/// "n" starts again. "x" and a number puts it in. "t", an offer and inputs
/// tries a replacement, "p" uses it if it is accepted, "a" and inputs asks the
/// recorded trial again, and "b" takes it back. Numbers are parted by commas.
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
fn numbers(text: &[u8]) -> Result<Vec<i64>, Stop> {
    let text = std::str::from_utf8(text).map_err(|_| Stop("not text".into()))?;
    let parts = text.split(',').filter(|part| !part.is_empty());
    // Small numbers only, so that no square leaves what a browser can show exactly.
    parts.map(|part| part.parse().ok().filter(|n: &i64| n.abs() <= 1_000).ok_or_else(|| Stop("not a small number".into()))).collect()
}
fn list<T: ToString>(all: impl IntoIterator<Item = Option<T>>) -> String {
    let all: Vec<String> = all.into_iter().map(|one| one.map_or("null".into(), |one| one.to_string())).collect();
    format!("[{}]", all.join(","))
}
fn tried(t: &Tried) -> String {
    let (verdict, why) = match &t.verdict {
        Verdict::Accepted => ("accepted", String::new()),
        Verdict::Rejected => ("rejected", String::new()),
        Verdict::Insufficient(why) => ("insufficient", why.clone()),
        other => ("other", other.to_string()),
    };
    format!(
        ",\"trial\":{{\"verdict\":\"{verdict}\",\"why\":{why:?},\"differs\":{},\"before\":{},\"after\":{},\"region\":{:?},\"candidate\":{:?},\"reads\":{},\"readers\":{}}}",
        t.differs.map_or(-1, |tick| tick as i64), list(t.before.iter().copied()), list(t.after.iter().copied()), t.region, t.candidate, t.reads, t.readers
    )
}
fn reply(page: &mut Page) -> Result<String, Stop> {
    if page.sheet.is_none() || page.input.first() == Some(&b'n') {
        page.sheet = Some(Sheet::new()?);
    }
    let Some(sheet) = &mut page.sheet else { return Err(Stop("no sheet".into())) };
    let more = match page.input.split_first() {
        Some((b'n', _)) => String::new(),
        Some((b'x', rest)) => {
            let [x] = numbers(rest)?[..] else { return Err(Stop("one number".into())) };
            sheet.put_in(x)?;
            String::new()
        }
        Some((kind @ (b't' | b'p'), rest)) => {
            let all = numbers(rest)?;
            let (which, inputs) = all.split_first().ok_or_else(|| Stop("which offer?".into()))?;
            let which = usize::try_from(*which).map_err(|_| Stop("no such offer".into()))?;
            tried(&if *kind == b'p' { sheet.publish(which, inputs)? } else { sheet.try_out(which, inputs)?.0 })
        }
        Some((b'a', rest)) => tried(&sheet.ask_again(&numbers(rest)?)?),
        Some((b'b', _)) => {
            sheet.take_back()?;
            String::new()
        }
        _ => return Err(Stop("no such request".into())),
    };
    let head: String = sheet.head()[..4].iter().map(|b| format!("{b:02x}")).collect();
    Ok(format!(
        "{{\"x\":{},\"shown\":{},\"steps\":{:?},\"ran\":{:?},\"kept\":{},\"graph\":\"{head}\",\"published\":{}{more}}}",
        sheet.x, list([sheet.shown()]).trim_matches(['[', ']']), sheet.steps()?, sheet.ran, sheet.kept, sheet.published().map_or(-1, |which| which as i64)
    ))
}
