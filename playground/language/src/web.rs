//! The browser's side: text in, JSON out. One grammar, one thread.
use crate::Language;
use std::cell::RefCell;

const LONGEST: usize = 8 << 20;

#[derive(Default)]
struct Page {
    input: Vec<u8>,
    output: String,
    language: Option<Language>,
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
/// "open" and a plan, "without" and the numbers of the rules that wait, or "check".
#[no_mangle]
pub extern "C" fn play() -> usize {
    PAGE.with_borrow_mut(|page| {
        page.output = reply(page).unwrap_or_else(|why| serde_json::json!({ "error": why }).to_string());
        page.output.len()
    })
}
#[no_mangle]
pub extern "C" fn output() -> *const u8 {
    PAGE.with_borrow(|page| page.output.as_ptr())
}
fn reply(page: &mut Page) -> Result<String, String> {
    let text = std::str::from_utf8(&page.input).map_err(|_| "not text")?;
    let (kind, rest) = text.split_once(' ').unwrap_or((text, ""));
    if kind == "open" {
        page.language = Some(Language::open(serde_json::from_str(rest).map_err(|e| e.to_string())?)?);
    }
    let language = page.language.as_mut().ok_or("nothing is open")?;
    match kind {
        "check" => Ok(serde_json::json!({ "same": language.check()? }).to_string()),
        "open" | "without" => {
            let rules: Result<_, _> = if kind == "open" { Ok(Default::default()) } else { rest.split_whitespace().map(str::parse).collect() };
            let said = language.without(rules.map_err(|_| "a rule is a number")?)?;
            Ok(serde_json::json!({ "looked": said.looked, "answers": said.answers }).to_string())
        }
        _ => Err(format!("no such request: {kind}")),
    }
}
