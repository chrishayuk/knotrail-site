//! The browser's side. First the model's bytes, then text in and JSON out.
use crate::{model::Model, Stop, Story, PARTS};
use std::{cell::RefCell, sync::Arc};

#[derive(Default)]
struct Page {
    input: Vec<u8>,
    output: String,
    model: Option<Arc<Model>>,
    story: Option<Story>,
}
thread_local!(static PAGE: RefCell<Page> = RefCell::default());

/// Where to write an input of this length.
#[no_mangle]
pub extern "C" fn input(length: usize) -> *mut u8 {
    PAGE.with_borrow_mut(|page| {
        page.input = vec![0; length.min(8 << 20)];
        page.input.as_mut_ptr()
    })
}
/// The model's file, or 16 times 0 or 1 for the parts that are off and then the
/// numbers of the words, with a space before each.
#[no_mangle]
pub extern "C" fn play() -> usize {
    PAGE.with_borrow_mut(|page| {
        page.output = reply(page).unwrap_or_else(|Stop(why)| format!("{{\"error\":{}}}", quoted(&why)));
        page.output.len()
    })
}
#[no_mangle]
pub extern "C" fn output() -> *const u8 {
    PAGE.with_borrow(|page| page.output.as_ptr())
}
fn quoted(text: &str) -> String {
    let mut out = String::from('"');
    for c in text.chars() {
        match c {
            '"' | '\\' => out.extend(['\\', c]),
            c if c < ' ' => out += &format!("\\u{:04x}", c as u32),
            c => out.push(c),
        }
    }
    out + "\""
}
fn reply(page: &mut Page) -> Result<String, Stop> {
    let input = std::mem::take(&mut page.input);
    let Some(model) = &page.model else {
        page.model = Some(Arc::new(Model::read(&input).ok_or_else(|| Stop("not the model's file".into()))?));
        return Ok("true".into());
    };
    let text = std::str::from_utf8(&input).map_err(|_| Stop("not text".into()))?;
    let mut fields = text.split(' ');
    let off: Vec<bool> = fields.next().unwrap_or_default().bytes().map(|b| b == b'1').collect();
    let off: [bool; PARTS] = off.try_into().map_err(|_| Stop("16 parts".into()))?;
    let tokens: Result<Vec<usize>, _> = fields.map(str::parse).collect();
    let tokens = tokens.map_err(|_| Stop("not a number".into()))?;
    if page.story.is_none() {
        page.story = Some(Story::new(model.clone(), &tokens)?);
    }
    let Some(story) = &mut page.story else { return Err(Stop("no story".into())) };
    story.set(&tokens, off)?;
    let guess = |(token, chance): (usize, f32)| {
        format!("{{\"token\":{token},\"text\":{},\"chance\":{chance:.4}}}", quoted(story.model.word(token)))
    };
    let guesses: Vec<String> = story.guesses().into_iter().map(guess).collect();
    Ok(format!("{{\"guesses\":[{}],\"ran\":{:?},\"kept\":{}}}", guesses.join(","), story.ran, story.kept))
}
