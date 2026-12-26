//! Two numbers of four bits, added by 17 gates. Bits count from the smallest.
use crate::{edge, Stop, LIMITS};
use knotrail::{
    compute::{Call, Dependence, Operations, Outcome, Session},
    ordered2::{commit, Body, Edit, Graph, Occurrence, Outgoing, Store, Value},
    snapshot::{pin, Error as GraphError, Id, Pin},
};

const ON: &str = "on";
/// Switches are 1 to 4 for the first number and 5 to 8 for the second.
pub const SWITCHES: usize = 8;
/// Every gate: its ID, what it does and the two things it reads.
/// Bit b has IDs from 10b + 10: half sum, both, sum, carried, carry.
pub fn gates() -> Vec<(Id, &'static str, [Id; 2])> {
    let mut gates = vec![];
    for bit in 0..4 {
        let (a, b, at) = (bit + 1, bit + 5, 10 * bit + 10);
        gates.push((at, "XOR", [a, b]));
        gates.push((at + 1, "AND", [a, b]));
        if bit > 0 {
            let carry = if bit == 1 { 11 } else { 10 * bit + 4 };
            gates.push((at + 2, "XOR", [at, carry]));
            gates.push((at + 3, "AND", [at, carry]));
            gates.push((at + 4, "OR", [at + 1, at + 3]));
        }
    }
    gates
}
/// The five digits of the answer, smallest first.
pub const SUM: [Id; 5] = [10, 22, 32, 42, 44];

struct Gates;
impl Operations for Gates {
    type Value = bool;
    type Error = &'static str;
    fn version(&self) -> Pin {
        pin(b"knotrail.org adder 1")
    }
    fn identity(&self, on: &bool) -> Pin {
        pin(&[u8::from(*on)])
    }
    /// A gate cares whether its inputs are on, not why.
    fn dependence(&self, _: &Outgoing<'_>, _: &Occurrence<'_>) -> Dependence {
        Dependence::Value
    }
    fn run(&self, call: Call<'_, bool>) -> Result<bool, &'static str> {
        let on: Vec<bool> = call.inputs.iter().filter_map(|i| i.value().copied()).collect();
        match (call.node.record.label, &on[..]) {
            ("Switch", []) => Ok(call.node.record.get(ON) == Some(Value::Bool(true))),
            ("XOR", [a, b]) => Ok(a != b),
            ("AND", [a, b]) => Ok(*a && *b),
            ("OR", [a, b]) => Ok(*a || *b),
            _ => Err("not a gate"),
        }
    }
}
fn switch(on: bool) -> Result<Body, GraphError> {
    Body::new("Switch", 1, &[(ON, Value::Bool(on))])
}
pub struct Adder {
    store: Store<'static>,
    root: Pin,
    session: Session<Gates>,
    now: [bool; SWITCHES],
    /// The gates that ran in the last call.
    pub ran: Vec<Id>,
    /// Results it looked at and did not have to work out.
    pub kept: usize,
}
impl Adder {
    pub fn new() -> Result<Self, Stop> {
        let mut edits = vec![];
        for id in 1..=SWITCHES as Id {
            edits.push(Edit::PutNode(id, switch(false)?));
        }
        for (id, label, reads) in gates() {
            edits.push(Edit::PutNode(id, Body::new(label, 1, &[])?));
            edits.push(Edit::SetRow(id, vec![edge(id * 10, reads[0], "READS")?, edge(id * 10 + 1, reads[1], "READS")?]));
        }
        let mut store = Store::new();
        let root = commit(&store, &[], &edits)?.admit(&mut store)?;
        let graph = Graph::open(&store, root)?;
        let mut session = Session::new(Gates, &graph, LIMITS).map_err(|e| Stop(format!("{e:?}")))?;
        session.observe(&graph, [])?;
        Ok(Self { store, root, session, now: [false; SWITCHES], ran: vec![], kept: 0 })
    }
    pub fn set(&mut self, next: [bool; SWITCHES]) -> Result<(), Stop> {
        (self.ran, self.kept) = (vec![], 0);
        let mut edits = vec![];
        for (i, on) in next.into_iter().enumerate().filter(|(i, on)| *on != self.now[*i]) {
            edits.push(Edit::PutNode(i as Id + 1, switch(on)?));
        }
        if edits.is_empty() {
            return Ok(());
        }
        let root = commit(&self.store, &[self.root], &edits)?.admit(&mut self.store)?;
        let trace = self.session.revise(&Graph::open(&self.store, root)?)?;
        self.kept = trace.reused();
        let ran = trace.events().filter(|(_, id, what)| *id > SWITCHES as Id && matches!(what, Outcome::Ran(_)));
        self.ran = ran.map(|(_, id, _)| id).collect();
        (self.root, self.now) = (root, next);
        Ok(())
    }
    pub fn is_on(&self, id: Id) -> bool {
        self.session.value(0, id) == Some(&true)
    }
}
