//! The same learner on plain numbers, with nothing of Knotrail in it, says what
//! every tick must be, bit for bit. And another past must be what a learner
//! would have seen that lived in it from the start.
use learner::{rules::{LARGE, PATIENCE, RATE}, world::{World, SENSORS}, Learner, Tick};

#[derive(Default)]
struct Plain {
    weights: [Option<f64>; SENSORS],
    large_in_a_row: u64,
}
impl Plain {
    fn new() -> Self {
        Self { weights: [Some(0.0), None, None], large_in_a_row: 0 }
    }
    /// The guess, the error, the weights that were used and the sensor that was added.
    fn step(&mut self, tick: u64, world: World) -> (f64, f64, [Option<f64>; SENSORS], Option<u64>) {
        let used = self.weights;
        let read: [f64; SENSORS] = std::array::from_fn(|s| world.seen(tick, s));
        // In the order in which the model got its terms, which is the order of the sensors.
        let guess = (0..SENSORS).filter_map(|s| Some(used[s]? * read[s])).fold(0.0, |sum, p| sum + p);
        let error = world.truth(tick) - guess;
        for s in 0..SENSORS {
            self.weights[s] = self.weights[s].map(|w| w + RATE * error * read[s]);
        }
        self.large_in_a_row = if error.abs() > LARGE { self.large_in_a_row + 1 } else { 0 };
        let mut added = None;
        if self.large_in_a_row == PATIENCE {
            self.large_in_a_row = 0;
            if let Some(next) = (0..SENSORS).find(|s| self.weights[*s].is_none()) {
                (self.weights[next], added) = (Some(0.0), Some(next as u64 + 1));
            }
        }
        (guess, error, used, added)
    }
}
fn world_at(tick: u64) -> World {
    World { changed: tick >= 60, noisy: (100..140).contains(&tick), off: [false, (150..170).contains(&tick), false] }
}
fn same(tick: &Tick, plain: (f64, f64, [Option<f64>; SENSORS], Option<u64>), world: World) {
    let bits = |w: [Option<f64>; SENSORS]| w.map(|w| w.map(f64::to_bits));
    assert_eq!(tick.truth.to_bits(), world.truth(tick.tick).to_bits(), "truth at {}", tick.tick);
    assert_eq!((tick.guess.to_bits(), tick.error.to_bits()), (plain.0.to_bits(), plain.1.to_bits()), "tick {}", tick.tick);
    assert_eq!((bits(tick.weights), tick.added), (bits(plain.2), plain.3), "tick {}", tick.tick);
}
#[test]
fn every_tick_is_what_plain_numbers_give() {
    let (mut learner, mut plain) = (Learner::new().unwrap(), Plain::new());
    let mut added = vec![];
    for tick in 0..200 {
        let (at, work) = learner.step(world_at(tick)).unwrap();
        same(&at, plain.step(tick, world_at(tick)), world_at(tick));
        added.extend(at.added.map(|sensor| (tick, sensor)));
        assert!(work.ran > 0 && work.graphs == 1, "tick {tick}: {work:?}");
    }
    // The page tells this story: pressure early, speed soon after the machine changes.
    assert_eq!(added, [(8, 2), (62, 3)]);
    // Earlier ticks can still be read, and are what they were.
    let mut plain = Plain::new();
    for tick in 0..200 {
        same(&learner.at(tick).unwrap(), plain.step(tick, world_at(tick)), world_at(tick));
    }
}
/// The world that follows if one switch is moved at a tick and holds until it really was moved.
fn moved(worlds: &[World], from: usize, switch: usize) -> Vec<World> {
    let to = !worlds[from].switches()[switch];
    let until = (from + 1..worlds.len()).find(|t| worlds[*t].switches()[switch] != worlds[*t - 1].switches()[switch]);
    let other = |(t, world): (usize, &World)| {
        let mut on = world.switches();
        if t >= from && until.is_none_or(|until| t < until) {
            on[switch] = to;
        }
        World::of(on)
    };
    worlds.iter().enumerate().map(other).collect()
}
#[test]
fn another_past_is_what_a_learner_in_it_would_have_seen() {
    let worlds: Vec<World> = (0..120).map(world_at).collect();
    let mut learner = Learner::new().unwrap();
    for world in &worlds {
        learner.step(*world).unwrap();
    }
    let (tip, before): (_, Vec<Tick>) = (learner.tip(), (0..120).map(|t| learner.at(t).unwrap()).collect());
    // The machine changes at 30, not at 60. Speed is off from 10 on. Noise comes at 90 and ends at 100, when it really began.
    for (from, switch) in [(30, 0), (10, 4), (90, 1), (0, 3), (119, 2)] {
        let others = moved(&worlds, from, switch);
        let (ticks, work) = learner.what_if(from as u64, switch).unwrap();
        let mut plain = Plain::new();
        for (tick, other) in others.iter().enumerate() {
            let expected = plain.step(tick as u64, *other);
            if tick >= from {
                same(&ticks[tick - from], expected, *other);
            }
        }
        assert_eq!(ticks.len(), 120 - from);
        assert!(work.ran > 0, "{from} {switch}: {work:?}");
        // All of it was taken back.
        assert_eq!(learner.tip(), tip);
        assert_eq!((0..120).map(|t| learner.at(t).unwrap()).collect::<Vec<_>>(), before);
    }
    let (ticks, work) = learner.what_if(30, 0).unwrap();
    assert_ne!(ticks[89].graph, before[119].graph);
    assert!(work.graphs >= 30, "{work:?}");
    // And the first course goes on as if nobody had asked.
    let mut plain = Plain::new();
    for (tick, world) in worlds.iter().enumerate() {
        plain.step(tick as u64, *world);
    }
    same(&learner.step(world_at(120)).unwrap().0, plain.step(120, world_at(120)), world_at(120));
}
