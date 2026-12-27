//! A graph that learns. Three sensors, one prediction, and a learner that is
//! part of the graph and edits it: weights at every tick, a new input where
//! errors stay large. Knotrail keeps every graph, and can try another past.
pub mod kept;
pub mod rules;
mod web;
pub mod world;

use knotrail::{
    compute::{Evolution, Options, Refusal},
    ordered2::{commit, Graph, Store},
    Error as GraphError, Id, Pin,
};
use rules::{Rules, Value, JITTER, LEARNER, MODEL, READINGS, SWITCHES, TERMS, TRUTH};
use world::{jitter, readings, World, SENSORS};

pub(crate) const OPTIONS: Options = Options { operations: 10_000, ..Options::DEFAULT };

#[derive(Debug)]
pub struct Stop(pub String);
impl From<GraphError> for Stop {
    fn from(e: GraphError) -> Self {
        Self(format!("{e:?}"))
    }
}
impl<E: std::fmt::Debug> From<Refusal<E>> for Stop {
    fn from(e: Refusal<E>) -> Self {
        Self(format!("{e:?}"))
    }
}
/// One tick as the graph had it.
#[derive(Clone, Debug, PartialEq)]
pub struct Tick {
    pub tick: u64,
    pub truth: f64,
    pub guess: f64,
    pub error: f64,
    /// The weight each sensor had at this tick, or None while the model does not read it.
    pub weights: [Option<f64>; SENSORS],
    /// The sensor that the learner gave the model for the next tick, from 1.
    pub added: Option<Id>,
    /// The graph this tick ran on.
    pub graph: Pin,
}
/// What a call did.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Work {
    pub ran: usize,
    pub kept: usize,
    /// Graphs that were learned.
    pub graphs: usize,
}
pub struct Learner {
    store: Store<'static>,
    evolution: Evolution<Rules>,
    /// The world at each tick so far.
    pub worlds: Vec<World>,
    kept: Option<kept::Kept>,
}
pub(crate) fn read(evolution: &Evolution<Rules>, tick: u64) -> Result<Tick, Stop> {
    let session = evolution.session();
    let number = |node| match session.value(tick, node) {
        Some(Value::Number(n)) => Ok(*n),
        other => Err(Stop(format!("{other:?} at {node}"))),
    };
    let Some(Value::Lesson(lesson)) = session.value(tick, LEARNER) else { return Err(Stop("no lesson".into())) };
    let weight = |sensor: usize| match session.value(tick, TERMS + 1 + sensor as Id) {
        Some(Value::Term { weight, .. }) => Some(*weight),
        _ => None,
    };
    let graph = session.revision_at(tick).ok_or_else(|| Stop("no graph".into()))?;
    Ok(Tick { tick, truth: number(TRUTH)?, guess: number(MODEL)?, error: lesson.error, weights: std::array::from_fn(weight), added: lesson.added, graph })
}
impl Learner {
    pub fn new() -> Result<Self, Stop> {
        let mut store = Store::new();
        let root = commit(&store, &[], &rules::first()?)?.admit(&mut store)?;
        let evolution = Evolution::new(Rules, &Graph::open(&store, root)?, OPTIONS)?;
        Ok(Self { store, evolution, worlds: vec![], kept: None })
    }
    /// One more tick in this world. Only the switches that were moved are told to
    /// the graph. The learner's edits make the graph of the next tick.
    pub fn step(&mut self, world: World) -> Result<(Tick, Work), Stop> {
        let tick = self.worlds.len() as u64;
        let before = self.worlds.last().copied().unwrap_or_default().switches();
        let mut values = vec![(JITTER, Value::Number(jitter(tick)))];
        values.extend((1..).zip(readings(tick)).map(|(sensor, read)| (READINGS + sensor, Value::Number(read))));
        let moved = (SWITCHES..).zip(world.switches()).zip(before).filter(|((_, now), before)| now != before);
        values.extend(moved.map(|((switch, now), _)| (switch, Value::Flag(now))));
        let evolved = self.evolution.observe(&mut self.store, values)?;
        self.worlds.push(world);
        let work = Work { ran: evolved.trace.ran(), kept: evolved.trace.reused(), graphs: evolved.commits.len() };
        self.learned(evolved.commits);
        Ok((read(&self.evolution, tick)?, work))
    }
    pub fn at(&self, tick: u64) -> Result<Tick, Stop> {
        read(&self.evolution, tick)
    }
    /// The graph that the next tick will run on.
    pub fn tip(&self) -> Pin {
        self.evolution.session().revision()
    }
    /// What if a switch had been moved at an earlier tick? Knotrail changes that
    /// one result, follows it through every later tick, learns every later graph
    /// again, lets us look, and takes all of it back. The first course stays.
    /// The switch holds until the tick at which it really was moved.
    pub fn what_if(&mut self, from: u64, switch: usize) -> Result<(Vec<Tick>, Work), Stop> {
        let was = self.worlds.get(from as usize).ok_or_else(|| Stop("no such tick".into()))?.switches();
        let moved = Value::Flag(!*was.get(switch).ok_or_else(|| Stop("no such switch".into()))?);
        let (store, ticks) = (&mut self.store, self.worlds.len() as u64);
        self.evolution.probe(|probe| {
            let evolved = probe.intervene(store, from, SWITCHES + switch as Id, Some(moved))?;
            let work = Work { ran: evolved.trace.ran(), kept: evolved.trace.reused(), graphs: evolved.commits.len() };
            Ok(((from..ticks).map(|tick| read(probe, tick)).collect::<Result<_, _>>()?, work))
        })
    }
}
