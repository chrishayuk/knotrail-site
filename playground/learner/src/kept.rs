//! What was learned is kept by Knotrail's own Repository and Archive, under a
//! directory that the page gives. Nothing here stores anything itself. The first commit is published once, an
//! evolution is saved by name, and a later process resumes it.
use crate::{read, rules::{self, Lesson, Rules, Value, SWITCHES}, world::{World, SWITCHES as COUNT}, Learner, Stop, Tick, Work, OPTIONS};
use knotrail::{
    compute::{Archive, Codec, Evolution, Unresumed, Written},
    ordered2::{commit, Commit, Durability, Failure, Graph, Repository, Verify},
    Id,
};
use std::{path::Path, sync::Arc};

const MAIN: &str = "main";
const SAVED: &str = "learner";
/// Bytes of results that the archive may hold.
const RESULTS: u64 = 8 << 20;

impl From<Failure> for Stop {
    fn from(e: Failure) -> Self {
        Self(format!("{e}"))
    }
}
impl<E: std::fmt::Debug> From<Unresumed<E>> for Stop {
    fn from(e: Unresumed<E>) -> Self {
        Self(format!("{e:?}"))
    }
}
/// The bytes that the identity of a value covers, and back.
pub struct Bits;
impl Codec for Bits {
    type Value = Value;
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
    archive: Arc<Archive<Bits>>,
    /// Learned graphs that are not published yet, oldest first.
    learned: Vec<Commit>,
}
/// What opening found.
pub struct Opened {
    pub learner: Learner,
    /// None if nothing was saved there.
    pub resumed: Option<Work>,
}
impl Learner {
    /// Continue what was saved in this directory, or start there.
    pub fn open(dir: &Path) -> Result<Opened, Stop> {
        let (graph, results) = (dir.join("graph"), dir.join("results"));
        let mut repository = match graph.try_exists().map_err(Failure::from)? {
            true => Repository::open(&graph, Durability::Device)?,
            false => Repository::create(&graph, Durability::Device)?,
        };
        let mut store = repository.load(Verify::Now)?;
        // Publish the first commit before anything is saved that follows it.
        let root = match repository.head(MAIN)? {
            Some(_) => commit(&knotrail::ordered2::Store::new(), &[], &rules::first()?)?.pin(),
            None => {
                let first = commit(&store, &[], &rules::first()?)?;
                repository.publish(MAIN, &first, &[])?;
                first.admit(&mut store)?
            }
        };
        let archive = Arc::new(Archive::open(&results, Bits, RESULTS)?);
        let resumed = archive.resume_evolution(SAVED, Rules, &mut store, OPTIONS)?;
        let (evolution, resumed, learned) = match resumed {
            Some((mut evolution, evolved)) => {
                // Editors were read or run to derive the graphs. Bring the rest up to date
                // so that the page can draw every tick.
                let settled = evolution.settle(&store)?;
                let work = Work { ran: evolved.trace.ran() + settled.ran(), kept: evolved.trace.reused() + settled.reused(), graphs: evolved.commits.len() };
                (evolution, Some(work), evolved.commits)
            }
            None => (Evolution::new(Rules, &Graph::open(&store, root)?, OPTIONS)?, None, vec![]),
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
        let mut learner = Learner { store, evolution, worlds, kept: Some(Kept { repository, archive, learned }) };
        // A stop between saving and publishing left learned graphs unpublished.
        learner.publish()?;
        Ok(Opened { learner, resumed })
    }
    /// Publish the learned graphs that continue the branch.
    fn publish(&mut self) -> Result<usize, Stop> {
        let Some(kept) = &mut self.kept else { return Ok(0) };
        let mut head = kept.repository.head(MAIN)?;
        let mut published = 0;
        for commit in kept.learned.drain(..) {
            if commit.parents().first() == head.as_ref() {
                head = Some(kept.repository.publish(MAIN, &commit, &[])?);
                published += 1;
            }
        }
        Ok(published)
    }
    pub(crate) fn learned(&mut self, commits: Vec<Commit>) {
        if let Some(kept) = &mut self.kept {
            kept.learned.extend(commits);
        }
    }
    /// Save the evolution, then publish what it learned. What the save wrote, and
    /// how many graphs were published.
    pub fn save(&mut self) -> Result<(Written, usize), Stop> {
        let Some(kept) = &self.kept else { return Err(Stop("nowhere to save".into())) };
        kept.archive.save_evolution(SAVED, &self.evolution)?;
        let written = kept.archive.written();
        Ok((written, self.publish()?))
    }
    /// What the visitor had set at each tick.
    pub fn worlds(&self) -> &[World] {
        &self.worlds
    }
    pub fn ticks(&self) -> Result<Vec<Tick>, Stop> {
        (0..self.worlds.len() as u64).map(|tick| read(&self.evolution, tick)).collect()
    }
}
