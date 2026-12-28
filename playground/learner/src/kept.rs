//! What was learned is kept by Knotrail's own Repository and Sessions, in one file
//! under a directory that the page gives. Nothing here stores anything itself. The
//! first commit is published once, an evolution is saved by name with every graph
//! that it learned, and a later process opens it.
use crate::{read, rules::{self, Lesson, Rules, Value, LEARNER, SWITCHES}, world::{World, SWITCHES as COUNT}, Learner, Stop, Tick, Work, OPTIONS};
use knotrail::{
    compute::{tables::Failed, Budget, Codec, Evolution, Sessions, Unadmitted, Unmade, Unopened},
    ordered2::{commit, Durability, Failure, Graph, Repository, Store, Verify},
    pin, Id, Pin,
};
use std::{path::Path, sync::Arc};

const FILE: &str = "learner.db";
const MAIN: &str = "main";
const SAVED: &str = "learner";
/// Bytes of results that the file may hold.
const RESULTS: u64 = 8 << 20;

impl From<Failure> for Stop {
    fn from(e: Failure) -> Self {
        Self(format!("{e}"))
    }
}
macro_rules! told {
    ($($error:ty),*) => {$(impl From<$error> for Stop {
        fn from(e: $error) -> Self {
            Self(format!("{e:?}"))
        }
    })*};
}
told!(Failed, Unadmitted, Unopened<String>, Unmade<String>);

/// The bytes that the identity of a value covers, and back.
pub struct Bits;
impl Codec for Bits {
    type Value = Value;
    fn version(&self) -> Pin {
        pin(b"knotrail.org learner: words, little endian")
    }
    fn encode(&self, value: &Value) -> Vec<u8> {
        rules::bytes(value)
    }
    fn decode(&self, bytes: &[u8]) -> Option<Value> {
        let words: Vec<u64> = bytes.chunks_exact(8).map(|w| u64::from_le_bytes(w.try_into().unwrap_or_default())).collect();
        if words.len() * 8 != bytes.len() {
            return None;
        }
        let f = f64::from_bits;
        match words.as_slice() {
            [0, number] => Some(Value::Number(f(*number))),
            [3, on @ (0 | 1)] => Some(Value::Flag(*on == 1)),
            [1, weight, read, product] => Some(Value::Term { weight: f(*weight), read: f(*read), product: f(*product) }),
            [2, error, large_in_a_row, added, weights @ ..] if weights.len() % 2 == 0 => Some(Value::Lesson(Lesson {
                error: f(*error),
                large_in_a_row: *large_in_a_row,
                added: Some(*added).filter(|sensor| *sensor != 0),
                weights: weights.chunks_exact(2).map(|pair| (pair[0], f(pair[1]))).collect(),
            })),
            _ => None,
        }
    }
}
pub struct Kept {
    repository: Repository,
    sessions: Arc<Sessions<Bits>>,
    /// Graphs that were learned since the last save.
    learned: usize,
}
/// What opening found.
pub struct Opened {
    pub learner: Learner,
    /// What bringing the rest back took, or None if nothing was saved there.
    pub resumed: Option<Work>,
}
/// What one save added.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Saved {
    /// Entries of the log: what the learner was told.
    pub entries: u64,
    pub results: u64,
    pub bytes: u64,
    /// Learned graphs that went into the file.
    pub graphs: usize,
}
/// A checkpoint that was worked out a second time and found the same.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Checked {
    pub ticks: u64,
    pub results: usize,
}
impl Learner {
    /// Continue what was saved in this directory, or start there.
    pub fn open(dir: &Path) -> Result<Opened, Stop> {
        let file = dir.join(FILE);
        let is_there = file.try_exists().map_err(Failure::from)?;
        let mut repository = match is_there {
            true => Repository::open(&file, Durability::Device)?,
            false => Repository::create(&file, Durability::Device)?,
        };
        // Publish the first commit before anything is saved that follows it.
        let first = commit(&Store::new(), &[], &rules::first()?)?;
        if repository.head(MAIN)?.is_none() {
            repository.publish(MAIN, &first, &[])?;
        }
        let mut store = repository.load(Verify::Now)?;
        let sessions = Arc::new(Sessions::of(&mut repository, Bits, RESULTS)?);
        let opened = sessions.open_evolution(&repository, SAVED, Rules, &mut store, OPTIONS)?;
        let (evolution, resumed) = match opened {
            Some(mut evolution) => {
                // Opening runs nothing if every result was kept. What was not is absent
                // until somebody asks. The page wants to draw every tick, so ask for all of
                // them. Settling alone leaves out what lies before a checkpoint.
                let mut work = Work::default();
                for tick in 0..evolution.session().ticks() {
                    let shown = (SWITCHES..SWITCHES + COUNT as Id).chain([LEARNER]);
                    let trace = evolution.demand(&store, tick, shown)?;
                    (work.ran, work.kept) = (work.ran + trace.ran(), work.kept + trace.reused());
                }
                let settled = evolution.settle(&store)?;
                (work.ran, work.kept) = (work.ran + settled.ran(), work.kept + settled.reused());
                (evolution, Some(work))
            }
            None => (Evolution::new(Rules, &Graph::open(&store, first.pin())?, OPTIONS)?, None),
        };
        // The switches are in the evidence, so the worlds are read back from the graph.
        let mut worlds = vec![];
        for tick in 0..evolution.session().ticks() {
            let mut on = [false; COUNT];
            for (switch, on) in on.iter_mut().enumerate() {
                match evolution.session().value(tick, SWITCHES + switch as Id) {
                    Some(Value::Flag(value)) => *on = *value,
                    other => return Err(Stop(format!("switch {switch} at {tick} is {other:?}"))),
                }
            }
            worlds.push(World::of(on));
        }
        let learner = Learner { store, evolution, worlds, kept: Some(Kept { repository, sessions, learned: 0 }) };
        Ok(Opened { learner, resumed })
    }
    pub(crate) fn learned(&mut self, graphs: usize) {
        if let Some(kept) = &mut self.kept {
            kept.learned += graphs;
        }
    }
    /// Save the evolution, the graphs that it learned and the branch that names the
    /// latest of them. All of it is one transaction.
    pub fn save(&mut self) -> Result<Saved, Stop> {
        let Some(kept) = &mut self.kept else { return Err(Stop("nowhere to save".into())) };
        kept.sessions.save_evolution_on(&mut kept.repository, SAVED, Some(MAIN), &mut self.evolution)?;
        let written = kept.sessions.written();
        let graphs = std::mem::take(&mut kept.learned);
        Ok(Saved { entries: written.entries, results: written.results, bytes: written.bytes, graphs })
    }
    /// Save a checkpoint. Then learn everything again from what the learner was told,
    /// compare, and save the receipt. Only then does it count.
    pub fn checkpoint(&mut self) -> Result<Checked, Stop> {
        self.save()?;
        let Some(kept) = &mut self.kept else { return Err(Stop("nowhere to save".into())) };
        let made = self.evolution.checkpoint(&self.store, &Bits)?;
        kept.sessions.save_evolution_checkpoint(&mut kept.repository, SAVED, &mut self.evolution, &made)?;
        let log = kept.sessions.log(&kept.repository, SAVED)?.ok_or_else(|| Stop("there is no log".into()))?;
        let entry = log.entries().last().ok_or_else(|| Stop("the log is empty".into()))?.number();
        let mut again = kept.repository.load(Verify::Now)?;
        let receipt = log.verify_evolution(entry, Rules, &Bits, &mut again, OPTIONS, Budget::UNLIMITED)?;
        if !self.evolution.admit(&receipt)? {
            return Err(Stop("the checkpoint differs from what was told".into()));
        }
        self.save()?;
        Ok(Checked { ticks: made.ticks(), results: made.results() })
    }
    /// Drop every saved result from the file. What the learner was told stays, and so
    /// do its graphs and checkpoints. The next one to open it works the results out.
    pub fn forget(&mut self) -> Result<(), Stop> {
        let Some(kept) = &mut self.kept else { return Err(Stop("nowhere to save".into())) };
        Ok(kept.sessions.forget_results(&mut kept.repository)?)
    }
    /// What the visitor had set at each tick.
    pub fn worlds(&self) -> &[World] {
        &self.worlds
    }
    pub fn ticks(&self) -> Result<Vec<Tick>, Stop> {
        (0..self.worlds.len() as u64).map(|tick| read(&self.evolution, tick)).collect()
    }
}
