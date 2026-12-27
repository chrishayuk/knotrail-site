//! Two numbers, their total, and a long row of steps that each read the one
//! before. Swap the numbers and the total stays the same, so nothing after it
//! can be different. Knotrail can follow the change to the end anyway, or stop.
mod web;

use knotrail::{
    compute::{Call, Dependence, Operations, Options, Refusal, Session},
    ordered2::{commit, Body, EdgeDecl, Edit, Graph, Occurrence, Outgoing, Store, Value},
    pin, Error as GraphError, Id, Pin,
};

pub const LEFT: Id = 1;
pub const RIGHT: Id = 2;
/// Adds the two. The first step reads it, and every other step the one before.
pub const TOTAL: Id = 3;
const N: &str = "n";
const OPTIONS: Options = Options { remembered: 1 << 26, ..Options::DEFAULT };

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
    type Error = &'static str;
    fn version(&self) -> Pin {
        pin(b"knotrail.org steps 1")
    }
    fn identity(&self, value: &i64) -> Pin {
        pin(&value.to_le_bytes())
    }
    /// A step cares what number it reads, not how that number was made.
    fn dependence(&self, _: &Outgoing<'_>, _: &Occurrence<'_>) -> Dependence {
        Dependence::Value
    }
    fn run(&self, call: Call<'_, i64>) -> Result<i64, &'static str> {
        match call.node.record.get(N) {
            Some(Value::Int(n)) => Ok(n),
            _ => Ok(call.inputs.iter().filter_map(|input| input.value()).sum()),
        }
    }
}
fn reads(id: Id, target: Id) -> Result<EdgeDecl, GraphError> {
    Ok(EdgeDecl { id, target, port: 0, weight: 1.0, body: Body::new("READS", 1, &[])? })
}
fn number(id: Id, n: i64) -> Result<Edit, GraphError> {
    Ok(Edit::PutNode(id, Body::new("Number", 1, &[(N, Value::Int(n))])?))
}
/// What the last change cost.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Cost {
    /// Steps that Knotrail looked at, the total included.
    pub looked: usize,
    /// Of those, the ones it worked out again.
    pub ran: usize,
    /// And the ones whose result it found was still good.
    pub kept: usize,
}
pub struct Row {
    store: Store<'static>,
    tip: Pin,
    session: Session<Sums>,
    pub steps: u64,
    pub left: i64,
    pub right: i64,
    /// Whether the left number is read first.
    pub left_first: bool,
    /// Whether a change is followed only as far as values change.
    pub early: bool,
    edges: Id,
    pub cost: Cost,
}
impl Row {
    pub fn new(steps: u64) -> Result<Self, Stop> {
        let last = TOTAL + steps;
        let mut edits = vec![number(LEFT, 1)?, number(RIGHT, 2)?];
        for id in TOTAL..=last {
            edits.push(Edit::PutNode(id, Body::new("Sum", 1, &[])?));
            if id > TOTAL {
                edits.push(Edit::SetRow(id, vec![reads(id, id - 1)?]));
            }
        }
        edits.push(Edit::SetRow(TOTAL, vec![reads(LEFT, LEFT)?, reads(RIGHT, RIGHT)?]));
        let mut store = Store::new();
        let tip = commit(&store, &[], &edits)?.admit(&mut store)?;
        let graph = Graph::open(&store, tip)?;
        let mut session = Session::new(Sums, &graph, OPTIONS)?;
        session.observe(&graph, [])?;
        let cost = Cost { looked: last as usize, ran: last as usize, kept: 0 };
        Ok(Self { store, tip, session, steps, left: 1, right: 2, left_first: true, early: false, edges: last + 1, cost })
    }
    pub fn total(&self) -> Option<i64> {
        self.session.value(0, TOTAL).copied()
    }
    pub fn last(&self) -> Option<i64> {
        self.session.value(0, TOTAL + self.steps).copied()
    }
    fn change(&mut self, edits: &[Edit]) -> Result<(), Stop> {
        let tip = commit(&self.store, &[self.tip], edits)?.admit(&mut self.store)?;
        let trace = self.session.revise(&Graph::open(&self.store, tip)?)?;
        let spent = self.session.spent();
        self.tip = tip;
        self.cost = Cost { looked: spent.logical.operations as usize, ran: spent.physical.operations as usize, kept: trace.reused() };
        Ok(())
    }
    /// Read the two numbers the other way round. The total is the same, for another reason.
    pub fn swap(&mut self) -> Result<(), Stop> {
        let (first, second) = if self.left_first { (RIGHT, LEFT) } else { (LEFT, RIGHT) };
        // New uses, so that this is a change to how the total is made and not to a weight.
        let row = vec![reads(self.edges, first)?, reads(self.edges + 1, second)?];
        self.edges += 2;
        self.change(&[Edit::SetRow(TOTAL, row)])?;
        self.left_first = !self.left_first;
        Ok(())
    }
    /// Another right number. Now the total changes, and so does every step.
    pub fn set_right(&mut self, n: i64) -> Result<(), Stop> {
        self.change(&[number(RIGHT, n)?])?;
        self.right = n;
        Ok(())
    }
    /// Stop where values stay the same, or follow every change to the end again.
    /// Going back brings up to date what was left alone, and that counts as a change.
    pub fn follow(&mut self, early: bool) -> Result<(), Stop> {
        let graph = Graph::open(&self.store, self.tip)?;
        if early {
            if !self.session.skip_provenance(&graph)? {
                return Err(Stop("this session cannot stop early".into()));
            }
            self.cost = Cost::default();
        } else {
            let trace = self.session.trace_provenance(&graph)?;
            let spent = self.session.spent();
            self.cost = Cost { looked: spent.logical.operations as usize, ran: spent.physical.operations as usize, kept: trace.reused() };
        }
        self.early = early;
        Ok(())
    }
    /// Does the last step know how its number was made, as of now?
    pub fn knows(&self) -> bool {
        self.session.provenance(0, TOTAL + self.steps).is_some()
    }
    /// Work that out for the last step alone. Nothing is kept of it.
    pub fn ask(&mut self) -> Result<bool, Stop> {
        let graph = Graph::open(&self.store, self.tip)?;
        Ok(self.session.find_provenance(&graph, 0, TOTAL + self.steps)?.is_some())
    }
}
