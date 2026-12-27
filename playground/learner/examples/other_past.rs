//! How long does another past take, over the length of the history?
//!
//! cargo run --release --example other_past
//!
//! One switch is moved at tick 0 in a probe, so one call to `intervene` derives
//! every later graph again. Operations run and graphs learned grow with the
//! number of ticks. The time grows faster. Found on 2026-12-27 with Knotrail at
//! c2f9782, while building the page.
use learner::{world::World, Learner};
use std::time::Instant;

fn main() {
    println!("ticks | learn ms | other past ms | ms per tick | ran | graphs");
    for ticks in [100u64, 200, 400, 800, 1600] {
        let mut learner = Learner::new().expect("a learner");
        let start = Instant::now();
        for tick in 0..ticks {
            learner.step(World { changed: tick >= 60, ..World::default() }).expect("a tick");
        }
        let learn = start.elapsed().as_secs_f64() * 1e3;
        let start = Instant::now();
        // Pressure is off from the first tick on.
        let (found, work) = learner.what_if(0, 3).expect("another past");
        let other = start.elapsed().as_secs_f64() * 1e3;
        assert_eq!(found.len() as u64, ticks);
        println!("{ticks:5} | {learn:8.1} | {other:13.1} | {:11.3} | {} | {}", other / ticks as f64, work.ran, work.graphs);
    }
}
