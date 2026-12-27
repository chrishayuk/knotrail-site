//! The browser's side, as on the site: bytes in, JSON out.
use crate::{
    digest,
    learn::{Read, Reader, Work},
    likely,
    model::Model,
    weights, Step, Story,
};
use std::{cell::RefCell, sync::Arc};

#[derive(Default)]
struct Page {
    input: Vec<u8>,
    output: String,
    model: Option<Arc<Model>>,
    story: Option<Story>,
    reader: Option<Reader>,
}
thread_local!(static PAGE: RefCell<Page> = RefCell::default());

#[no_mangle]
pub extern "C" fn input(length: usize) -> *mut u8 {
    PAGE.with_borrow_mut(|page| {
        page.input = vec![0; length.min(64 << 20)];
        page.input.as_mut_ptr()
    })
}
#[no_mangle]
pub extern "C" fn play() -> usize {
    PAGE.with_borrow_mut(|page| {
        page.output = reply(page).unwrap_or_else(|why| format!("{{\"error\":{why:?}}}"));
        page.output.len()
    })
}
#[no_mangle]
pub extern "C" fn output() -> *const u8 {
    PAGE.with_borrow(|page| page.output.as_ptr())
}
fn shown(story: &Story, step: Step) -> String {
    let scores = story.scores().map_or(&[][..], |s| s);
    let top: Vec<String> = if scores.is_empty() { vec![] } else { likely(scores).iter().map(|(t, l)| format!("[{t},{l:.6}]")).collect() };
    let events: Vec<String> = step.events.iter().map(|(id, code)| format!("[{id},{code}]")).collect();
    format!(
        "{{\"ran\":{},\"reused\":{},\"examined\":{},\"micros\":{},\"top\":[{}],\"digest\":\"{:016x}\",\"events\":[{}]}}",
        step.ran, step.reused, step.examined, step.micros, top.join(","), digest(scores), events.join(",")
    )
}
fn number(n: Option<f32>) -> String {
    n.map_or("null".into(), |n| format!("{n}"))
}
fn read(read: &Read) -> String {
    let top: Vec<String> = read.top.iter().map(|(t, l)| format!("[{t},{l:.6}]")).collect();
    format!(
        "{{\"tick\":{},\"token\":{},\"loss\":{},\"trained\":{},\"scales\":{:?},\"bonus\":{},\"recalled\":{},\"starts\":{},\"top\":[{}]}}",
        read.tick,
        read.token,
        number(read.loss),
        number(read.trained),
        read.scales,
        number(read.bonus),
        read.recalled.map_or("null".into(), |t| t.to_string()),
        read.starts,
        top.join(",")
    )
}
fn work(work: Work) -> String {
    format!("{{\"ran\":{},\"kept\":{},\"graphs\":{},\"micros\":{}}}", work.ran, work.kept, work.graphs, work.micros)
}
/// The model that learns while it reads.
fn learns(page: &mut Page, model: &std::sync::Arc<Model>, command: &str, numbers: &[usize]) -> Result<String, String> {
    if command == "reader" {
        // The one before goes first, so that two are never held at once.
        page.reader = None;
        page.reader = Some(Reader::new(model.clone())?);
        return Ok("true".into());
    }
    let reader = page.reader.as_mut().ok_or("no reader yet")?;
    let at = |n: usize| numbers.get(n).copied().ok_or("a number is missing");
    match command {
        "read" => {
            let (found, did) = reader.read(at(0)?)?;
            Ok(format!("{{\"read\":{},\"work\":{}}}", read(&found), work(did)))
        }
        _ => {
            let (found, did) = reader.what_if(at(0)? as u64, at(1)?)?;
            let reads: Vec<String> = found.iter().map(read).collect();
            Ok(format!("{{\"reads\":[{}],\"work\":{}}}", reads.join(","), work(did)))
        }
    }
}
fn reply(page: &mut Page) -> Result<String, String> {
    let input = std::mem::take(&mut page.input);
    let Some(model) = &page.model else {
        // The length of config.json in 4 bytes, config.json, model.safetensors.
        let (length, rest) = input.split_first_chunk::<4>().ok_or("too short")?;
        let (config, tensors) = rest.split_at_checked(u32::from_le_bytes(*length) as usize).ok_or("too short")?;
        let weights = weights::read(config, tensors).map_err(|e| e.to_string())?;
        page.model = Some(Arc::new(Model::new(weights, tensors)));
        return Ok("true".into());
    };
    let text = std::str::from_utf8(&input).map_err(|_| "not text")?;
    let mut words = text.split(' ');
    let command = words.next().unwrap_or_default();
    let numbers: Vec<&str> = words.collect();
    let number = |at: usize| -> Result<usize, String> { numbers.get(at).and_then(|n| n.parse().ok()).ok_or("a number is missing".into()) };
    if ["reader", "read", "whatif"].contains(&command) {
        let numbers: Result<Vec<usize>, String> = (0..numbers.len()).map(number).collect();
        let model = model.clone();
        return learns(page, &model, command, &numbers?);
    }
    if command == "run" || command == "early" {
        let tokens: Result<Vec<usize>, _> = (0..numbers.len()).map(number).collect();
        let (story, step) = Story::new(model.clone(), &tokens?, command == "early")?;
        let out = shown(&story, step);
        page.story = Some(story);
        return Ok(out);
    }
    let story = page.story.as_mut().ok_or("run first")?;
    let step = match command {
        "token" => story.change(number(0)?, number(1)?)?,
        "append" => story.append(number(0)?)?,
        "exchange" => story.exchange(number(0)? as u64)?,
        "zero" => story.replace(number(0)? as u64, true)?,
        "restore" => story.replace(number(0)? as u64, false)?,
        "graph" => return story.graph(),
        "value" => {
            let row = story.value(number(0)? as u64).ok_or("no value")?;
            return Ok(format!("{{\"digest\":\"{:016x}\",\"row\":{:?}}}", digest(row), row));
        }
        other => return Err(format!("unknown command {other}")),
    };
    Ok(shown(story, step))
}
