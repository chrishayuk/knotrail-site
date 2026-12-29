//! Scales that learn what an apple, a pear and a plum weigh. They let their old results
//! go, look at one delivery again, correct it, and compare what they learned before and
//! after. Knotrail does all of that. Nothing here keeps anything itself.
pub mod fruit;
mod web;

use fruit::{delivery, step, weighs, Fruit, Step, Value, KINDS, STEPS, TOTAL};
use knotrail::{
    compute::{Evolution, Evolved, Options, Outcome, Refusal, Trace},
    ordered2::{commit, diff, Durability, Failure, Graph, Repository, Store},
    Error, Id, Pin,
};
use std::path::Path;

const FILE: &str = "fruit.db";
/// The graphs as they were learned first, and those that were learned after the correction.
pub const TOLD: &str = "as-told";
pub const CORRECTED: &str = "corrected";
pub const MOST: u64 = 12;
const OPTIONS: Options = Options { operations: 10_000, ..Options::DEFAULT };

/// Why something did not happen, in the words of whoever refused.
#[derive(Debug)]
pub struct Stop(pub String);
macro_rules! told {
    ($($error:ty),*) => {$(impl From<$error> for Stop {
        fn from(e: $error) -> Self {
            Self(format!("{e:?}"))
        }
    })*};
}
told!(&str, Error, Failure, Refusal<String>);

/// A graph, and what it says that one of each kind weighs.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Learned {
    pub graph: Pin,
    pub grams: [f64; KINDS],
}
/// The steps that ran, by delivery and step, and the graphs that were learned.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Work {
    pub ran: Vec<(u64, Id)>,
    pub graphs: usize,
}
/// One delivery as it was told, and what was worked out from it.
#[derive(Clone, Debug, PartialEq)]
pub struct Recalled {
    pub told: [(f64, f64); KINDS],
    pub guessed: [f64; KINDS],
    pub total: f64,
    pub work: Work,
}
pub struct Scales {
    repository: Repository,
    store: Store<'static>,
    evolution: Evolution<Fruit>,
}
fn ran(trace: &Trace) -> Vec<(u64, Id)> {
    trace.events().filter(|(_, _, outcome)| matches!(outcome, Outcome::Ran(_))).map(|(tick, id, _)| (tick, id)).collect()
}
fn read(store: &Store<'_>, pin: Pin) -> Result<Learned, Stop> {
    let graph = Graph::open(store, pin)?;
    let mut grams = [0.0; KINDS];
    for (kind, grams) in grams.iter_mut().enumerate() {
        *grams = graph.edge(weighs(kind))?.weight;
    }
    Ok(Learned { graph: pin, grams })
}
impl Scales {
    pub fn new(dir: &Path) -> Result<Self, Stop> {
        let mut repository = Repository::create(&dir.join(FILE), Durability::Device)?;
        let mut store = Store::new();
        let first = commit(&store, &[], &fruit::graph()?)?;
        repository.publish(TOLD, &first, &[])?;
        let first = first.admit(&mut store)?;
        let evolution = Evolution::new(Fruit, &Graph::open(&store, first)?, OPTIONS)?;
        Ok(Self { repository, store, evolution })
    }
    pub fn deliveries(&self) -> u64 {
        self.evolution.session().ticks()
    }
    fn publish(&mut self, branch: &str, evolved: &Evolved) -> Result<Work, Stop> {
        for commit in &evolved.commits {
            self.repository.publish(branch, commit, &[])?;
        }
        Ok(Work { ran: ran(&evolved.trace), graphs: evolved.commits.len() })
    }
    /// Weigh one more delivery and learn from it.
    pub fn learn(&mut self) -> Result<Work, Stop> {
        let tick = self.deliveries();
        if tick >= MOST {
            return Err("that is enough deliveries for a picture".into());
        }
        let told = delivery(tick).into_iter().enumerate();
        let values = told.flat_map(|(kind, (count, shown))| [(step(kind, Step::Count), Value::Number(count)), (step(kind, Step::Shown), Value::Number(shown))]);
        let evolved = self.evolution.observe(&mut self.store, values)?;
        self.publish(TOLD, &evolved)
    }
    /// How many results of each delivery are in memory.
    pub fn here(&self) -> Vec<usize> {
        let session = self.evolution.session();
        let steps = || (0..KINDS).flat_map(|kind| [Step::Count, Step::Shown, Step::Guess, Step::Learner].map(|at| step(kind, at))).chain([TOTAL]);
        let here: Vec<usize> = (0..self.deliveries()).map(|tick| steps().filter(|id| session.value(tick, *id).is_some()).count()).collect();
        debug_assert!(here.iter().all(|n| *n <= STEPS));
        here
    }
    /// Let the results of every delivery but the last go.
    pub fn forget(&mut self) -> Result<(), Stop> {
        let last = self.deliveries().saturating_sub(1);
        Ok(self.evolution.release(&self.store, last)?)
    }
    /// What the present graph says. This reads the graph and runs nothing.
    pub fn knows(&self) -> Result<Learned, Stop> {
        read(&self.store, self.evolution.session().revision())
    }
    /// Look at one delivery again: what was told, as it was told, and what it should have weighed.
    pub fn recall(&mut self, tick: u64) -> Result<Recalled, Stop> {
        let trace = self.evolution.demand(&self.store, tick, [TOTAL])?;
        let session = self.evolution.session();
        let told = |id| {
            let mut all = session.observed(id);
            all.find_map(|one| match one {
                Ok(one) if one.tick != tick => None,
                Ok(one) => Some(Ok(*one.value())),
                Err(e) => Some(Err(e)),
            })
        };
        let number = |value| match value {
            Some(Ok(Value::Number(n))) => Ok(n),
            other => Err(Stop(format!("{other:?} is not what was told"))),
        };
        let (mut both, mut guessed) = ([(0.0, 0.0); KINDS], [0.0; KINDS]);
        for kind in 0..KINDS {
            both[kind] = (number(told(step(kind, Step::Count)))?, number(told(step(kind, Step::Shown)))?);
            let Some(Value::Guess { total, .. }) = session.value(tick, step(kind, Step::Guess)) else { return Err("the guess is not here".into()) };
            guessed[kind] = *total;
        }
        let Some(Value::Number(total)) = session.value(tick, TOTAL) else { return Err("the total is not here".into()) };
        Ok(Recalled { told: both, guessed, total: *total, work: Work { ran: ran(&trace), graphs: 0 } })
    }
    /// Put another count in the place of the one that was told, and learn every later graph
    /// again. The branch with the graphs from before does not move.
    pub fn correct(&mut self, tick: u64, kind: usize, count: f64) -> Result<Work, Stop> {
        if kind >= KINDS || self.repository.head(CORRECTED)?.is_some() {
            return Err("this is corrected once".into());
        }
        let from = self.evolution.session().revision_at(tick).ok_or("no such delivery")?;
        let evolved = self.evolution.intervene(&mut self.store, tick, step(kind, Step::Count), Some(Value::Number(count)))?;
        self.repository.branch_at(CORRECTED, from, &self.store)?;
        self.publish(CORRECTED, &evolved)
    }
    /// Every graph of a branch, from the repository's own list, the first one first.
    pub fn history(&self, branch: &str) -> Result<Vec<Learned>, Stop> {
        let (mut all, mut next) = (vec![], self.repository.head(branch)?);
        while let Some(pin) = next {
            all.push(read(&self.store, pin)?);
            next = Graph::open(&self.store, pin)?.parents()?.first().copied();
        }
        all.reverse();
        Ok(all)
    }
    /// The connections in which the last graphs of the two branches differ, as Knotrail compares them.
    pub fn compare(&self) -> Result<Vec<Id>, Stop> {
        let tip = |branch| Ok::<_, Stop>(Graph::open(&self.store, self.repository.head(branch)?.ok_or("no such branch")?)?);
        let found = diff(&tip(TOLD)?, &tip(CORRECTED)?)?;
        if !found.nodes.is_empty() {
            return Err("a step changed, and not only a connection".into());
        }
        Ok(found.edges.iter().map(|change| change.id).collect())
    }
}
