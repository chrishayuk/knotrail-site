//! The browser's side: text in, JSON out. One of each game, one thread.
use crate::{
    adder::{gates, Adder, SWITCHES},
    maze::{Maze, SQUARES},
    Stop,
};
use knotrail::snapshot::Id;
use std::cell::RefCell;

#[derive(Default)]
struct Page {
    input: Vec<u8>,
    output: String,
    adder: Option<Adder>,
    maze: Option<Maze>,
}
thread_local!(static PAGE: RefCell<Page> = RefCell::default());

/// Where to write a text of this length.
#[no_mangle]
pub extern "C" fn input(length: usize) -> *mut u8 {
    PAGE.with_borrow_mut(|page| {
        page.input.clear();
        page.input.resize(length.min(1024), 0);
        page.input.as_mut_ptr()
    })
}
/// The first letter is the game, and then a 0 or 1 for each switch or wall.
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
fn bits<const N: usize>(text: &[u8]) -> Result<[bool; N], Stop> {
    let bits: Vec<bool> = text.iter().map(|b| *b == b'1').collect();
    bits.try_into().map_err(|_| Stop("wrong length".into()))
}
fn reply(page: &mut Page) -> Result<String, Stop> {
    match page.input.split_first() {
        Some((b'a', rest)) => {
            let next = bits::<SWITCHES>(rest)?;
            if page.adder.is_none() {
                page.adder = Some(Adder::new()?);
            }
            let Some(adder) = &mut page.adder else { return Err(Stop("no adder".into())) };
            adder.set(next)?;
            let on: Vec<Id> = gates().iter().map(|g| g.0).filter(|id| adder.is_on(*id)).collect();
            Ok(format!("{{\"on\":{on:?},\"ran\":{:?},\"kept\":{}}}", adder.ran, adder.kept))
        }
        Some((b'm', rest)) => {
            let next = bits::<SQUARES>(rest)?;
            if page.maze.is_none() {
                page.maze = Some(Maze::new()?);
            }
            let Some(maze) = &mut page.maze else { return Err(Stop("no maze".into())) };
            maze.set(next)?;
            let steps: Vec<i64> = (0..SQUARES).map(|at| maze.steps(at).map_or(-1, i64::from)).collect();
            Ok(format!("{{\"steps\":{steps:?},\"ran\":{},\"kept\":{},\"nodes\":{:?}}}", maze.last.ran, maze.last.kept, maze.last.squares.iter().collect::<Vec<_>>()))
        }
        _ => Err(Stop("no such game".into())),
    }
}
