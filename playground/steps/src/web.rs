//! The browser's side: text in, JSON out. One row, one thread.
use crate::{Row, Stop};
use std::cell::RefCell;

#[derive(Default)]
struct Page {
    input: Vec<u8>,
    output: String,
    row: Option<Row>,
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
/// "n" and a number of steps starts again. "s" swaps the two numbers. "r" and a
/// number sets the right one. "e" stops early from now on, "f" follows to the
/// end again, and "w" asks the last step why.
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
    let (kind, rest) = page.input.split_first().ok_or_else(|| Stop("nothing asked".into()))?;
    let number = std::str::from_utf8(rest).ok().and_then(|text| text.parse::<i64>().ok());
    if *kind == b'n' {
        let steps = number.filter(|n| (1..=200_000).contains(n)).ok_or_else(|| Stop("how many steps?".into()))?;
        page.row = Some(Row::new(steps as u64)?);
    }
    let row = page.row.as_mut().ok_or_else(|| Stop("no row yet".into()))?;
    let mut found = None;
    match kind {
        b'n' => {}
        b's' => row.swap()?,
        b'r' => row.set_right(number.filter(|n| n.abs() <= 1_000).ok_or_else(|| Stop("a small number".into()))?)?,
        b'e' => row.follow(true)?,
        b'f' => row.follow(false)?,
        b'w' => found = Some(row.ask()?),
        _ => return Err(Stop("no such request".into())),
    }
    let (total, last) = (row.total().ok_or_else(|| Stop("no total".into()))?, row.last().ok_or_else(|| Stop("no last step".into()))?);
    Ok(format!(
        "{{\"steps\":{},\"left\":{},\"right\":{},\"leftFirst\":{},\"early\":{},\"total\":{total},\"last\":{last},\"looked\":{},\"ran\":{},\"kept\":{},\"knows\":{},\"found\":{}}}",
        row.steps, row.left, row.right, row.left_first, row.early, row.cost.looked, row.cost.ran, row.cost.kept, row.knows(), found.map_or("null".into(), |f| f.to_string())
    ))
}
