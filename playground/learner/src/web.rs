//! The browser's side: text in, JSON out. One learner, one thread.
use crate::{world::{World, SWITCHES}, Learner, Stop, Tick, Work};
use std::path::Path;

/// Where the host gives the page a directory.
const KEPT: &str = "/knotrail";
use std::cell::RefCell;

#[derive(Default)]
struct Page {
    input: Vec<u8>,
    output: String,
    learner: Option<Learner>,
}
thread_local!(static PAGE: RefCell<Page> = RefCell::default());

/// Where to write a text of this length.
#[no_mangle]
pub extern "C" fn input(length: usize) -> *mut u8 {
    PAGE.with_borrow_mut(|page| {
        page.input.clear();
        page.input.resize(length.min(64), 0);
        page.input.as_mut_ptr()
    })
}
/// "o" opens what is kept, or starts there. "v" saves, "c" saves with a checkpoint that
/// is verified, and "f" drops the saved results. "n" starts again. "s" and a world runs one tick. "w", a tick, a comma and a
/// switch from 0 to 4 asks what if that switch had been moved then. A world is
/// its five switches as digits: changed, noisy, and each sensor off.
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
fn world(text: &[u8]) -> Result<World, Stop> {
    let on: Vec<bool> = text.iter().map(|b| *b == b'1').collect();
    Ok(World::of(<[bool; SWITCHES]>::try_from(on).map_err(|_| Stop("no world".into()))?))
}
fn number(n: f64) -> String {
    if n.is_finite() { format!("{n}") } else { "null".into() }
}
fn tick(t: &Tick) -> String {
    let weights: Vec<String> = t.weights.iter().map(|w| w.map_or("null".into(), number)).collect();
    let graph: String = t.graph[..4].iter().map(|b| format!("{b:02x}")).collect();
    format!("{{\"tick\":{},\"truth\":{},\"guess\":{},\"error\":{},\"weights\":[{}],\"added\":{},\"graph\":\"{graph}\"}}", t.tick, number(t.truth), number(t.guess), number(t.error), weights.join(","), t.added.unwrap_or(0))
}
fn work(w: Work) -> String {
    format!("\"ran\":{},\"kept\":{},\"graphs\":{}", w.ran, w.kept, w.graphs)
}
fn reply(page: &mut Page) -> Result<String, Stop> {
    if page.input.first() == Some(&b'o') {
        page.learner = None;
        let opened = Learner::open(Path::new(KEPT))?;
        let ticks: Vec<String> = opened.learner.ticks()?.iter().map(tick).collect();
        let resumed = opened.resumed.map_or("null".into(), |did| format!("{{{}}}", work(did)));
        let worlds: Vec<String> = opened.learner.worlds().iter().map(|w| format!("\"{}\"", w.switches().map(|on| if on { '1' } else { '0' }).iter().collect::<String>())).collect();
        page.learner = Some(opened.learner);
        return Ok(format!("{{\"ticks\":[{}],\"worlds\":[{}],\"resumed\":{resumed}}}", ticks.join(","), worlds.join(",")));
    }
    if page.learner.is_none() || page.input.first() == Some(&b'n') {
        page.learner = Some(Learner::new()?);
    }
    let Some(learner) = &mut page.learner else { return Err(Stop("no learner".into())) };
    match page.input.split_first() {
        Some((b'n', _)) => Ok("{\"ticks\":0}".into()),
        Some((b'v', _)) => {
            let saved = learner.save()?;
            Ok(format!("{{\"saved\":{{\"entries\":{},\"results\":{},\"bytes\":{},\"graphs\":{}}}}}", saved.entries, saved.results, saved.bytes, saved.graphs))
        }
        Some((b'c', _)) => {
            let made = learner.checkpoint()?;
            Ok(format!("{{\"checkpoint\":{{\"ticks\":{},\"results\":{}}}}}", made.ticks, made.results))
        }
        Some((b'f', _)) => {
            learner.forget()?;
            Ok("{\"forgotten\":true}".into())
        }
        Some((b's', rest)) => {
            let (at, did) = learner.step(world(rest)?)?;
            Ok(format!("{{\"at\":{},{}}}", tick(&at), work(did)))
        }
        Some((b'w', rest)) => {
            let text = std::str::from_utf8(rest).map_err(|_| Stop("not text".into()))?;
            let (from, switch) = text.split_once(',').ok_or_else(|| Stop("no tick".into()))?;
            let from = from.parse().map_err(|_| Stop("no tick".into()))?;
            let (ticks, did) = learner.what_if(from, switch.parse().map_err(|_| Stop("no switch".into()))?)?;
            let ticks: Vec<String> = ticks.iter().map(tick).collect();
            Ok(format!("{{\"ticks\":[{}],{}}}", ticks.join(","), work(did)))
        }
        _ => Err(Stop("no such request".into())),
    }
}
