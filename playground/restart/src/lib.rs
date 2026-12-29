//! A small shop that counts its shelf and its till. It is saved, closed, opened
//! again and corrected, and its results can be thrown away. Knotrail's own
//! repository and sessions do all of that. Nothing here stores anything itself.
pub mod shop;
mod web;

use knotrail::{
    compute::{tables::Failed, Budget, Options, Outcome, Refusal, Session, Sessions, Status, Trace, Unadmitted, Unmade, Unopened},
    ordered2::{commit, Durability, Failure, Graph, Repository, Store, Verify},
    Error, Id, Pin,
};
use shop::{Bytes, Shop, Value, REPORT, STEPS};
use std::{path::Path, sync::Arc};

const MAIN: &str = "main";
const SAVED: &str = "shop";
/// Bytes of results that the file may hold, if the page names no other limit.
pub const ROOM: u64 = 8 << 20;
pub const MOST_DAYS: u64 = 200;
const OPTIONS: Options = Options { operations: 100_000, ..Options::DEFAULT };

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
told!(&str, Error, Failure, Failed, Refusal<String>, Unopened<String>, Unmade<String>, Unadmitted, std::io::Error, std::str::Utf8Error, std::num::ParseIntError);

/// What a call did, as the engine counts it.
#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct Work {
    /// Operations that ran, by day.
    pub ran: Vec<usize>,
    /// Of all that ran, how many the engine counts as bringing back what a limit had
    /// dropped. What `forget_results` dropped counts as ordinary work since v0.10.0.
    pub restored: u64,
}
/// An answer with what tells it apart from any other.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Answer {
    pub shelf: i64,
    pub total: i64,
    /// Names what the answer rests on, all the way back.
    pub provenance: Pin,
}
/// What one save added.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Saved {
    pub entries: u64,
    pub results: u64,
    pub bytes: u64,
    /// Bytes of all saved results now.
    pub held: u64,
}
/// A checkpoint that was worked out a second time and found the same.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Checked {
    pub day: u64,
    pub results: usize,
}
pub struct Till {
    repository: Repository,
    sessions: Arc<Sessions<Bytes>>,
    store: Store<'static>,
    session: Session<Shop>,
}
impl Till {
    /// Go on with what is in this directory, or begin there. Opening runs nothing.
    pub fn open(dir: &Path, room: u64) -> Result<Self, Stop> {
        let file = dir.join("shop.db");
        let is_new = !file.try_exists()?;
        let mut repository = match is_new {
            true => Repository::create(&file, Durability::Device)?,
            false => Repository::open(&file, Durability::Device)?,
        };
        if is_new {
            let first = commit(&Store::new(), &[], &shop::graph()?)?;
            repository.publish(MAIN, &first, &[])?;
        }
        let store = repository.load(Verify::Now)?;
        let sessions = Arc::new(Sessions::of(&mut repository, Bytes, room)?);
        let tip = repository.head(MAIN)?.ok_or("there is no branch main")?;
        let session = match sessions.open(&repository, SAVED, Shop, &store, OPTIONS)? {
            Some(session) => session,
            None => Session::new(Shop, &Graph::open(&store, tip)?, OPTIONS)?,
        };
        Ok(Self { repository, sessions, store, session })
    }
    pub fn days(&self) -> u64 {
        self.session.ticks()
    }
    /// The commit of the graph that every day runs on.
    pub fn graph(&self) -> Pin {
        self.session.revision()
    }
    fn work(&self, trace: &Trace) -> Work {
        let mut ran = vec![0; self.days() as usize];
        for (tick, _, outcome) in trace.events() {
            if matches!(outcome, Outcome::Ran(_)) {
                ran[tick as usize] += 1;
            }
        }
        Work { ran, restored: self.session.spent().restoring.operations }
    }
    /// The next day is over, and somebody wrote down what happened.
    pub fn next_day(&mut self) -> Result<Work, Stop> {
        if self.days() >= MOST_DAYS {
            return Err(Stop("that is enough days for a picture".into()));
        }
        let graph = Graph::open(&self.store, self.session.revision())?;
        let trace = self.session.observe(&graph, shop::day(self.days()))?;
        Ok(self.work(&trace))
    }
    /// Say something else about a day that has passed.
    pub fn correct(&mut self, day: u64, node: Id, value: i64) -> Result<Work, Stop> {
        let graph = Graph::open(&self.store, self.session.revision())?;
        let trace = self.session.intervene(&graph, day, node, Some(Value::Number(value)))?;
        Ok(self.work(&trace))
    }
    /// Take that back.
    pub fn restore(&mut self, day: u64, node: Id) -> Result<Work, Stop> {
        let graph = Graph::open(&self.store, self.session.revision())?;
        let trace = self.session.intervene(&graph, day, node, None)?;
        Ok(self.work(&trace))
    }
    /// Ask for the report of a day. What is lost on the way there is brought back.
    pub fn ask(&mut self, day: u64) -> Result<(Answer, Work), Stop> {
        let graph = Graph::open(&self.store, self.session.revision())?;
        let trace = self.session.demand(&graph, day, [REPORT])?;
        let answer = self.answer(day).ok_or("there is no report")?;
        Ok((answer, self.work(&trace)))
    }
    /// Bring everything back that is lost on one day.
    pub fn rebuild(&mut self, day: u64) -> Result<Work, Stop> {
        let graph = Graph::open(&self.store, self.session.revision())?;
        let trace = self.session.demand(&graph, day, STEPS)?;
        Ok(self.work(&trace))
    }
    /// The report of a day, if it is here.
    pub fn answer(&self, day: u64) -> Option<Answer> {
        match self.session.value(day, REPORT) {
            Some(Value::Report { shelf, total }) => Some(Answer { shelf: *shelf, total: *total, provenance: self.session.provenance(day, REPORT)? }),
            _ => None,
        }
    }
    /// A number of a day, or None while it is lost.
    pub fn number(&self, day: u64, node: Id) -> Option<i64> {
        match self.session.value(day, node) {
            Some(Value::Number(n)) => Some(*n),
            _ => None,
        }
    }
    /// How many results of all days are here, and how many are lost.
    pub fn here(&self) -> (usize, usize) {
        let places = (0..self.days()).flat_map(|day| STEPS.map(|node| (day, node)));
        places.fold((0, 0), |(here, lost), (day, node)| match self.session.status(day, node) {
            Some(Status::Lost) => (here, lost + 1),
            Some(_) => (here + 1, lost),
            None => (here, lost),
        })
    }
    fn saved(&self) -> Result<Saved, Stop> {
        let written = self.sessions.written();
        Ok(Saved { entries: written.entries, results: written.results, bytes: written.bytes, held: self.sessions.held(&self.repository)? })
    }
    pub fn save(&mut self) -> Result<Saved, Stop> {
        self.sessions.save(&mut self.repository, SAVED, &mut self.session)?;
        self.saved()
    }
    /// Write down what later days can read. Then work the same out again from what
    /// the shop was told, compare, and keep the receipt. Only then does it count.
    pub fn checkpoint(&mut self) -> Result<Checked, Stop> {
        self.save()?;
        let graph = Graph::open(&self.store, self.session.revision())?;
        let made = self.session.checkpoint(&graph, &Bytes)?;
        self.sessions.save_checkpoint(&mut self.repository, SAVED, &mut self.session, &made)?;
        let log = self.sessions.log(&self.repository, SAVED)?.ok_or("there is no log")?;
        let receipt = log.verify_session(log.entries().last().ok_or("the log is empty")?.number(), Shop, &Bytes, &self.store, OPTIONS, Budget::UNLIMITED)?;
        if !self.session.admit(&receipt)? {
            return Err(Stop("the checkpoint differs from what the shop was told".into()));
        }
        self.save()?;
        Ok(Checked { day: made.ticks(), results: made.results() })
    }
    /// Drop every saved result. What the shop was told stays, and so do the graph
    /// and the checkpoints. What this session holds in memory stays too, so close it.
    pub fn forget(&mut self) -> Result<Saved, Stop> {
        self.sessions.forget_results(&mut self.repository)?;
        self.saved()
    }
}
