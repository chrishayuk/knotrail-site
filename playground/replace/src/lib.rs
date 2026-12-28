//! Replace part of a running graph by something simpler, but only with
//! evidence. The graph works out (x + 2)² - x² in four steps. One step, 4x + 4,
//! can take their place. So can 6x, as long as nobody tries any input but 2.
mod web;

use knotrail::{
    compute::{Call, Operations, Options, Outcome, Refusal, Session},
    ordered2::{commit, revert, Body, EdgeDecl, Edit, Graph, Merged, Store, Value},
    pin,
    substitution::{between, requalify, trial, Behaviour, Panel, Proposal, Receipt, Scope, Verdict},
    Error as GraphError, Id, Pin,
};
use std::collections::BTreeSet;

pub const X: Id = 1;
pub const PLUS: Id = 2;
pub const SQUARE_OF_SUM: Id = 3;
pub const SQUARE: Id = 4;
pub const MINUS: Id = 5;
/// Reads the result. It is outside the part that is replaced, and must not notice.
pub const SHOWN: Id = 6;
/// How many inputs a replacement must agree on before that counts.
pub const NEEDED: u64 = 3;
/// The replacements on offer, as times and plus: 4x + 4 is right, 6x is right for 2 only.
pub const OFFERS: [(i64, i64); 2] = [(4, 4), (6, 0)];
/// A replacement is followed at every input so far, so this bounds how long a visitor can play.
const OPTIONS: Options = Options { operations: 1_000_000, ..Options::DEFAULT };
const HISTORY: usize = 100;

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
struct Sums;
impl Operations for Sums {
    type Value = i64;
    type Error = String;
    fn version(&self) -> Pin {
        pin(b"knotrail.org replace 1")
    }
    fn identity(&self, value: &i64) -> Pin {
        pin(&value.to_le_bytes())
    }
    fn run(&self, call: Call<'_, i64>) -> Result<i64, String> {
        let mut read = call.inputs.iter().filter_map(|input| input.value().copied());
        let mut next = || read.next().ok_or("an input is missing");
        let number = |name| match call.node.record.get(name) {
            Some(Value::Int(n)) => Ok(n),
            _ => Err(format!("no {name}")),
        };
        Ok(match call.node.record.label {
            "Input" => *call.observed.ok_or("nothing was put in")?,
            "Plus" => next()?.wrapping_add(number("n")?),
            "Square" => { let n = next()?; n.wrapping_mul(n) }
            "Minus" => next()?.wrapping_sub(next()?),
            "Line" => next()?.wrapping_mul(number("times")?).wrapping_add(number("plus")?),
            "Shown" => next()?,
            label => return Err(format!("unknown step {label}")),
        })
    }
}
fn put(id: Id, label: &str, numbers: &[(&str, i64)]) -> Result<Edit, GraphError> {
    let numbers: Vec<(&str, Value)> = numbers.iter().map(|(name, n)| (*name, Value::Int(*n))).collect();
    Ok(Edit::PutNode(id, Body::new(label, 1, &numbers)?))
}
fn row(owner: Id, uses: &[(Id, Id)]) -> Result<Edit, GraphError> {
    let uses = uses.iter().map(|(id, target)| Ok(EdgeDecl { id: *id, target: *target, port: 0, weight: 1.0, body: Body::new("READS", 1, &[])? }));
    Ok(Edit::SetRow(owner, uses.collect::<Result<_, GraphError>>()?))
}
/// (x + 2)² - x², one step for each sign.
fn first() -> Result<Vec<Edit>, GraphError> {
    Ok(vec![
        put(X, "Input", &[])?, put(PLUS, "Plus", &[("n", 2)])?, put(SQUARE_OF_SUM, "Square", &[])?, put(SQUARE, "Square", &[])?, put(MINUS, "Minus", &[])?, put(SHOWN, "Shown", &[])?,
        row(PLUS, &[(10, X)])?, row(SQUARE_OF_SUM, &[(11, PLUS)])?, row(SQUARE, &[(12, X)])?, row(MINUS, &[(13, SQUARE_OF_SUM), (14, SQUARE)])?, row(SHOWN, &[(15, MINUS)])?,
    ])
}
/// One step in place of four. What reads the result keeps its use of it.
fn offer((times, plus): (i64, i64)) -> Result<Vec<Edit>, GraphError> {
    let mut edits = vec![put(MINUS, "Line", &[("times", times), ("plus", plus)])?, row(MINUS, &[(16, X)])?];
    for gone in [SQUARE_OF_SUM, SQUARE, PLUS] {
        edits.extend([row(gone, &[])?, Edit::RemoveNode(gone)]);
    }
    Ok(edits)
}
/// What a trial found.
#[derive(Clone, Debug, PartialEq)]
pub struct Tried {
    pub verdict: Verdict,
    /// The first input, by its place, at which the two differed.
    pub differs: Option<u64>,
    /// What each version showed for each input.
    pub before: Vec<Option<i64>>,
    pub after: Vec<Option<i64>>,
    /// The steps that would go, and those that would be there instead.
    pub region: Vec<Id>,
    pub candidate: Vec<Id>,
    /// Uses that cross the edge of the region: what it reads, and who reads it.
    pub reads: usize,
    pub readers: usize,
}
pub struct Sheet {
    store: Store<'static>,
    /// The graph in use, and the one before any replacement.
    head: Pin,
    session: Session<Sums>,
    pub x: i64,
    /// The replacement in use: which offer, and the receipt of its trial.
    published: Option<(usize, Receipt)>,
    /// The steps that ran in the last call, and results it found instead.
    pub ran: Vec<Id>,
    pub kept: usize,
}
fn panel(inputs: &[i64]) -> Panel<Sums, impl Fn() -> Sums> {
    Panel { operations: || Sums, options: OPTIONS, observations: inputs.iter().map(|x| vec![(X, *x)]).collect(), scope: Scope::Graph, watched: BTreeSet::new(), needed: NEEDED, from: 0 }
}
impl Sheet {
    pub fn new() -> Result<Self, Stop> {
        let mut store = Store::new();
        let head = commit(&store, &[], &first()?)?.admit(&mut store)?;
        let session = Session::new(Sums, &Graph::open(&store, head)?, OPTIONS)?;
        let mut sheet = Self { store, head, session, x: 0, published: None, ran: vec![], kept: 0 };
        sheet.put_in(2)?;
        Ok(sheet)
    }
    fn account(&mut self, trace: knotrail::compute::Trace) {
        let last = self.session.ticks() - 1;
        let ran = trace.events().filter(|(tick, _, what)| *tick == last && matches!(what, Outcome::Ran(_)));
        self.ran = ran.map(|(_, id, _)| id).collect();
        self.kept = trace.reused();
    }
    /// A new input for the graph in use.
    pub fn put_in(&mut self, x: i64) -> Result<(), Stop> {
        let trace = self.session.observe(&Graph::open(&self.store, self.head)?, [(X, x)])?;
        self.x = x;
        self.account(trace);
        Ok(())
    }
    pub fn shown(&self) -> Option<i64> {
        self.session.value(self.session.ticks() - 1, SHOWN).copied()
    }
    /// The steps that the graph in use has.
    pub fn steps(&self) -> Result<Vec<Id>, Stop> {
        let graph = Graph::open(&self.store, self.head)?;
        Ok((X..=SHOWN).filter(|id| graph.get(*id).is_ok()).collect())
    }
    pub fn head(&self) -> Pin {
        self.head
    }
    pub fn published(&self) -> Option<usize> {
        self.published.as_ref().map(|(which, _)| *which)
    }
    /// What a graph shows for each input, from nothing.
    fn shows(&self, graph: Pin, inputs: &[i64]) -> Result<Vec<Option<i64>>, Stop> {
        let graph = Graph::open(&self.store, graph)?;
        let mut session = Session::new(Sums, &graph, OPTIONS)?;
        let mut shown = vec![];
        for (tick, x) in (0..).zip(inputs) {
            session.observe(&graph, [(X, *x)])?;
            shown.push(session.value(tick, SHOWN).copied());
        }
        Ok(shown)
    }
    fn found(&self, trial: &knotrail::substitution::Trial<Behaviour>, inputs: &[i64]) -> Result<Tried, Stop> {
        let (before, after) = (&trial.original, &trial.candidate);
        Ok(Tried {
            verdict: trial.verdict().clone(),
            differs: before.evidence.first_difference(&after.evidence).map(|(tick, _)| tick),
            before: self.shows(trial.receipt.original, inputs)?,
            after: self.shows(trial.receipt.candidate, inputs)?,
            region: before.part.region.iter().copied().collect(),
            candidate: after.part.region.iter().copied().collect(),
            reads: before.part.boundary.inputs.len(),
            readers: before.part.boundary.outputs.len(),
        })
    }
    /// Show both versions the same inputs. Nothing in use changes.
    pub fn try_out(&mut self, which: usize, inputs: &[i64]) -> Result<(Tried, Receipt), Stop> {
        if self.published.is_some() {
            return Err(Stop("take the replacement back first".into()));
        }
        let edits = offer(*OFFERS.get(which).ok_or_else(|| Stop("no such offer".into()))?)?;
        // Everything between the result and the input.
        let region = between(&Graph::open(&self.store, self.head)?, [MINUS], &[X].into())?;
        let proposal = Proposal { original: self.head, region: &region, edits: &edits };
        let trial = trial(&mut self.store, proposal, &panel(inputs)).map_err(|e| Stop(format!("{e}")))?;
        Ok((self.found(&trial, inputs)?, trial.receipt))
    }
    /// Try it, and use it if the trial accepts it. The running session follows the new graph.
    pub fn publish(&mut self, which: usize, inputs: &[i64]) -> Result<Tried, Stop> {
        let (tried, receipt) = self.try_out(which, inputs)?;
        if tried.verdict == Verdict::Accepted {
            self.follow(receipt.candidate)?;
            self.published = Some((which, receipt));
        }
        Ok(tried)
    }
    /// Ask the recorded trial again, with other inputs. Nothing in use changes.
    pub fn ask_again(&mut self, inputs: &[i64]) -> Result<Tried, Stop> {
        let Some((_, receipt)) = &self.published else { return Err(Stop("nothing was replaced".into())) };
        let again = requalify(&mut self.store, receipt, &panel(inputs)).map_err(|e| Stop(format!("{e}")))?;
        self.found(&again.trial, inputs)
    }
    /// The four steps return. History only grows, so this is a new graph.
    pub fn take_back(&mut self) -> Result<(), Stop> {
        let Some((_, receipt)) = &self.published else { return Err(Stop("nothing was replaced".into())) };
        let Merged::Clean(back) = revert(&self.store, self.head, receipt.candidate, HISTORY)? else { return Err(Stop("a later change is in the way".into())) };
        let back = back.admit(&mut self.store)?;
        self.follow(back)?;
        self.published = None;
        Ok(())
    }
    fn follow(&mut self, head: Pin) -> Result<(), Stop> {
        let trace = self.session.revise(&Graph::open(&self.store, head)?)?;
        self.head = head;
        self.account(trace);
        Ok(())
    }
}
