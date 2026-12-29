//! The browser's side: text in, JSON out. One pair of scales, one thread.
use crate::{coins::{basket, Build}, Learned, Scales, Stop};
use knotrail::compute::Trust;
use std::{cell::RefCell, path::Path};

/// Where the host gives the page a directory.
const KEPT: &str = "/knotrail";
const LONGEST: usize = 64;

#[derive(Default)]
struct Page {
    input: Vec<u8>,
    output: String,
    scales: Option<Scales>,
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
/// Words, with a space between them: "open" and "good" or "bad", which is the build of
/// the program, "weigh" and how many baskets, "save", "check", "again" and "look".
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
fn history(all: &[Learned]) -> String {
    let all: Vec<String> = all.iter().map(|one| {
        let graph: String = one.graph[..4].iter().map(|b| format!("{b:02x}")).collect();
        format!("[\"{graph}\",{}]", one.grams)
    }).collect();
    format!("[{}]", all.join(","))
}
fn state(scales: &Scales) -> Result<String, Stop> {
    let trust = match scales.trust() {
        Trust::Unquestioned => "unquestioned",
        Trust::Doubtful => "doubtful",
        Trust::Relearning { .. } => "relearning",
        _ => "unknown",
    };
    let replaced: Vec<String> = scales.replaced()?.iter().map(|(name, all)| format!("{{\"branch\":{name:?},\"learned\":{}}}", history(all))).collect();
    let baskets: Vec<String> = (0..scales.baskets()).map(basket).map(|(coins, grams)| format!("[{coins},{grams}]")).collect();
    Ok(format!("\"trust\":\"{trust}\",\"baskets\":[{}],\"learned\":{},\"replaced\":[{}]", baskets.join(","), history(&scales.learned()?), replaced.join(",")))
}
fn reply(page: &mut Page) -> Result<String, Stop> {
    let text = std::str::from_utf8(&page.input).map_err(|_| Stop("not text".into()))?.to_owned();
    let (kind, rest) = text.split_once(' ').unwrap_or((&text, ""));
    if kind == "open" {
        // The one before has the file open.
        page.scales = None;
        let build = if rest == "bad" { Build::Bad } else { Build::Good };
        page.scales = Some(Scales::open(Path::new(KEPT), build)?);
    }
    let scales = page.scales.as_mut().ok_or("nothing is open")?;
    let more = match kind {
        "open" | "look" => String::new(),
        "weigh" => {
            let count: u64 = rest.parse().map_err(|_| Stop("how many?".into()))?;
            let mut taken = 0;
            while taken < count && scales.weigh()? {
                taken += 1;
            }
            format!(",\"taken\":{taken},\"refused\":{}", taken < count)
        }
        "save" => {
            scales.save()?;
            String::new()
        }
        "check" => format!(",\"same\":{}", scales.check()?),
        "again" => format!(",\"again\":{}", scales.learn_again()?),
        _ => return Err(Stop(format!("no such request: {kind}"))),
    };
    Ok(format!("{{{}{more}}}", state(scales)?))
}
