//! Eight meters, read again and again. The program adds up what they used and keeps a
//! running total. How many readings back its results stay in memory is up to the visitor,
//! and Knotrail works out again what is needed and not there.
pub mod counting;
pub mod meters;
mod web;

use knotrail::{
    compute::{Evaluation, Options, Refusal, Session},
    ordered2::{commit, Graph, Store},
    Error, Id, Pin,
};
use meters::{reading, Litres, Meters, METERS, REPORT};

/// More than the page asks for, and little enough for a phone.
pub const MOST: u64 = 20_000;

/// Why something did not happen, in the words of whoever refused.
#[derive(Debug)]
pub struct Stop(pub String);
impl From<Error> for Stop {
    fn from(e: Error) -> Self {
        Self(format!("{e:?}"))
    }
}
impl From<Refusal<String>> for Stop {
    fn from(e: Refusal<String>) -> Self {
        Self(format!("{e:?}"))
    }
}
/// What a call did, as the engine counts it.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Work {
    /// Operations that the call was asked for.
    pub asked: u64,
    /// Operations that only brought back what had been let go.
    pub restored: u64,
}
/// The total after the last reading, with what tells it apart from any other.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Answer {
    pub total: i64,
    /// Names what the total rests on, all the way back.
    pub provenance: Pin,
}
pub struct Run {
    store: Store<'static>,
    tip: Pin,
    session: Session<Meters>,
    /// The correction that is in place: which reading, of the first meter.
    corrected: Option<u64>,
}
impl Run {
    /// A run that holds the results of so many readings, or of all.
    pub fn new(held: Option<u64>) -> Result<Self, Stop> {
        let mut store = Store::new();
        let tip = commit(&store, &[], &meters::graph()?)?.admit(&mut store)?;
        let options = Options { held_ticks: held.unwrap_or(u64::MAX), evaluation: Evaluation::Eager, ..Options::DEFAULT };
        let session = Session::new(Meters, &Graph::open(&store, tip)?, options)?;
        Ok(Self { store, tip, session, corrected: None })
    }
    pub fn ticks(&self) -> u64 {
        self.session.ticks()
    }
    /// The first reading whose results are still in memory.
    pub fn held_from(&self) -> u64 {
        self.session.held_from()
    }
    fn work(&self) -> Work {
        let spent = self.session.spent();
        Work { asked: spent.logical.operations, restored: spent.restoring.operations }
    }
    /// Read all meters so many times more.
    pub fn go_on(&mut self, count: u64) -> Result<Work, Stop> {
        if self.ticks() + count > MOST {
            return Err(Stop("that is enough readings for a page".into()));
        }
        let graph = Graph::open(&self.store, self.tip)?;
        let mut all = Work::default();
        for _ in 0..count {
            let tick = self.session.ticks();
            self.session.observe(&graph, METERS.map(|meter| (meter, Litres(reading(tick, meter)))))?;
            let one = self.work();
            (all.asked, all.restored) = (all.asked + one.asked, all.restored + one.restored);
        }
        Ok(all)
    }
    fn set(&mut self, tick: u64, more: Option<i64>) -> Result<Work, Stop> {
        let graph = Graph::open(&self.store, self.tip)?;
        let value = more.map(|more| Litres(reading(tick, METERS[0]) + more));
        self.session.intervene(&graph, tick, METERS[0], value)?;
        Ok(self.work())
    }
    /// The first meter was read wrongly so many readings back. It had used more.
    pub fn correct(&mut self, back: u64, more: i64) -> Result<Work, Stop> {
        self.take_back()?;
        let tick = self.ticks().checked_sub(back).filter(|tick| *tick < self.ticks()).ok_or_else(|| Stop("no such reading".into()))?;
        let work = self.set(tick, Some(more))?;
        self.corrected = Some(tick);
        Ok(work)
    }
    /// As if nobody had corrected anything.
    pub fn take_back(&mut self) -> Result<Option<Work>, Stop> {
        let Some(tick) = self.corrected else { return Ok(None) };
        let work = self.set(tick, None)?;
        self.corrected = None;
        Ok(Some(work))
    }
    pub fn answer(&self) -> Option<Answer> {
        self.at(self.ticks().checked_sub(1)?, REPORT)
    }
    /// A result that is in memory, or None if it was let go.
    pub fn at(&self, tick: u64, node: Id) -> Option<Answer> {
        Some(Answer { total: self.session.value(tick, node)?.0, provenance: self.session.provenance(tick, node)? })
    }
}
