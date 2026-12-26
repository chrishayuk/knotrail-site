//! The browser's side: text in, JSON out. One game, one thread.
use super::{only, Board, Clash, Game, Stop, Why};
use std::{cell::RefCell, fmt::Write};

#[derive(Default)]
struct Page {
    input: Vec<u8>,
    output: String,
    game: Option<Game>,
}
thread_local!(static PAGE: RefCell<Page> = RefCell::default());

/// Where to write the 81 digits, with 0 for an empty cell.
#[no_mangle]
pub extern "C" fn input() -> *mut u8 {
    PAGE.with_borrow_mut(|page| {
        page.input.resize(81, b'0');
        page.input.as_mut_ptr()
    })
}
/// Play the board that was written. Returns the length of the reply.
#[no_mangle]
pub extern "C" fn play() -> usize {
    PAGE.with_borrow_mut(|page| {
        page.output = reply(page).unwrap_or_else(|stop| refusal(&stop));
        page.output.len()
    })
}
#[no_mangle]
pub extern "C" fn output() -> *const u8 {
    PAGE.with_borrow(|page| page.output.as_ptr())
}

fn reply(page: &mut Page) -> Result<String, Stop> {
    let mut board: Board = [0; 81];
    for (to, from) in board.iter_mut().zip(&page.input) {
        *to = from.wrapping_sub(b'0').min(9);
    }
    if page.game.is_none() {
        page.game = Some(Game::new()?);
    }
    let Some(game) = &mut page.game else { return Err(Stop::Engine("no game".into())) };
    game.set(board)?;
    Ok(state(game))
}
pub fn state(game: &Game) -> String {
    let mut out = format!("{{\"ran\":{},\"kept\":{},\"nodes\":{:?},\"cells\":[", game.last.ran, game.last.kept, game.last.nodes.iter().collect::<Vec<_>>());
    for c in 0..81 {
        let square = game.square(c);
        let why = match square.why {
            Why::Open => -1,
            Why::Given => -2,
            Why::Left => -3,
            Why::Place(group) => group.into(),
        };
        let comma = if c == 0 { "" } else { "," };
        let digit = only(square.can).unwrap_or(0);
        let _ = write!(out, "{comma}{{\"digit\":{digit},\"can\":{},\"at\":{},\"why\":{why},\"by\":{:?}}}", square.can, square.at, game.because(c));
    }
    out + "]}"
}
fn refusal(stop: &Stop) -> String {
    match stop {
        Stop::Clash { node, clash } => {
            let (kind, digit) = match clash {
                Clash::Twice(digit) => ("twice", *digit),
                Clash::Nowhere(digit) => ("nowhere", *digit),
                Clash::Nothing => ("nothing", 0),
                Clash::Broken => ("broken", 0),
            };
            format!("{{\"clash\":\"{kind}\",\"digit\":{digit},\"node\":{node}}}")
        }
        Stop::Engine(why) => format!("{{\"error\":{why:?}}}"),
    }
}
