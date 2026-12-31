//! The browser's side: text in, JSON out. Nothing is kept between two requests.
use crate::{teach, Topic, MOST};
use std::cell::RefCell;

#[derive(Default)]
struct Page {
    input: Vec<u8>,
    output: String,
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
/// "r" for the related lesson or "u" for the other, and how many ideas each learner may try.
#[no_mangle]
pub extern "C" fn play() -> usize {
    PAGE.with_borrow_mut(|page| {
        page.output = reply(&page.input).unwrap_or_else(|why| serde_json::json!({ "error": why }).to_string());
        page.output.len()
    })
}
#[no_mangle]
pub extern "C" fn output() -> *const u8 {
    PAGE.with_borrow(|page| page.output.as_ptr())
}
fn reply(input: &[u8]) -> Result<String, String> {
    let (kind, rest) = input.split_first().ok_or("nothing asked")?;
    let topic = match kind {
        b'r' => Topic::Related,
        b'u' => Topic::Unrelated,
        _ => return Err("no such lesson".into()),
    };
    let budget = std::str::from_utf8(rest).ok().and_then(|t| t.parse().ok()).filter(|n| (1..=MOST).contains(n)).ok_or("how many ideas?")?;
    let pair = teach(topic, budget).map_err(|e| e.to_string())?;
    serde_json::to_string(&pair).map_err(|e| e.to_string())
}
