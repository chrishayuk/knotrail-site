//! Sudoku as a graph. 81 cells read 27 groups (rows, columns and boxes), and
//! the groups read the cells. Knotrail decides what to run again. The rules
//! below are all it is told about Sudoku. There is no guessing.
use knotrail::{
    compute::{Call, Dependence, Options, Operations, Outcome, Refusal, Session, Trace},
    ordered2::{commit, Body, EdgeDecl, Edit, Graph, Occurrence, Outgoing, Store, Value},
    pin, Error as GraphError, Id, Pin,
};
use std::collections::BTreeSet;

mod web;

const CELL: &str = "Cell";
const GROUP: &str = "Group";
const GIVEN: &str = "given";
/// A group reads its cells as they are now.
const HOLDS: &str = "HOLDS";
/// A cell reads its groups as they were one step ago, which closes the loop.
const OBEYS: &str = "OBEYS";
/// One bit for each digit from 1 to 9.
const ANY: u16 = 0b11_1111_1110;
const LIMITS: Options = Options { operations: 100_000, workers: 1, remembered: 1 << 22, ..Options::DEFAULT };

pub type Board = [u8; 81];

/// Cells are 1 to 81. Groups are 101 to 127: rows, columns, then boxes.
fn groups(cell: usize) -> [usize; 3] {
    let (row, column) = (cell / 9, cell % 9);
    [row, 9 + column, 18 + row / 3 * 3 + column / 3]
}
fn members(group: usize) -> Vec<usize> {
    (0..81).filter(|c| groups(*c).contains(&group)).collect()
}
fn only(digits: u16) -> Option<u8> {
    (digits.count_ones() == 1).then(|| digits.trailing_zeros() as u8)
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Why {
    Open,
    Given,
    /// Every other digit is taken.
    Left,
    /// No other cell of this group can hold it.
    Place(u8),
}
#[derive(Clone, Copy, Debug, PartialEq)]
enum Known {
    Cell { can: u16, why: Why },
    /// The cell that must hold each digit, if that is settled.
    Group([Option<u8>; 10]),
}
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Clash {
    Twice(u8),
    Nowhere(u8),
    Nothing,
    Broken,
}

struct Rules;
impl Operations for Rules {
    type Value = Known;
    type Error = Clash;
    fn version(&self) -> Pin {
        pin(b"knotrail.org sudoku 1")
    }
    fn identity(&self, known: &Known) -> Pin {
        pin(format!("{known:?}").as_bytes())
    }
    fn delay(&self, edge: &Outgoing<'_>) -> u64 {
        (edge.record.label == OBEYS).into()
    }
    fn dependence(&self, _: &Outgoing<'_>, _: &Occurrence<'_>) -> Dependence {
        Dependence::Value
    }
    fn run(&self, call: Call<'_, Known>) -> Result<Known, Clash> {
        if call.node.record.label == GROUP {
            return group(&call);
        }
        let me = call.node.id as u8 - 1;
        let given = match call.node.record.get(GIVEN) {
            Some(Value::Uint(digit)) => Some(digit as u8),
            _ => None,
        };
        let (mut can, mut must) = (ANY, None);
        for input in call.inputs {
            let Some(Known::Group(settled)) = input.value() else { continue };
            for digit in 1..=9u8 {
                match settled[digit as usize] {
                    Some(cell) if cell == me => must = must.or(Some((digit, input.edge.target as u8 - 101))),
                    Some(_) => can &= !(1 << digit),
                    None => {}
                }
            }
        }
        if let Some(digit) = given {
            can &= 1 << digit;
        } else if let Some((digit, _)) = must {
            can &= 1 << digit;
        }
        let why = match (given, must, only(can)) {
            _ if can == 0 => return Err(Clash::Nothing),
            (Some(_), ..) => Why::Given,
            (_, Some((_, group)), _) => Why::Place(group),
            (.., Some(_)) => Why::Left,
            _ => Why::Open,
        };
        Ok(Known::Cell { can, why })
    }
}
fn group(call: &Call<'_, Known>) -> Result<Known, Clash> {
    let mut settled = [None; 10];
    for digit in 1..=9u8 {
        let (mut places, mut fixed) = (vec![], vec![]);
        for input in call.inputs {
            let Some(Known::Cell { can, .. }) = input.value() else { return Err(Clash::Broken) };
            if can & (1 << digit) != 0 {
                let cell = input.edge.target as u8 - 1;
                places.push(cell);
                if only(*can).is_some() {
                    fixed.push(cell);
                }
            }
        }
        settled[digit as usize] = match (&fixed[..], &places[..]) {
            ([_, _, ..], _) => return Err(Clash::Twice(digit)),
            (_, []) => return Err(Clash::Nowhere(digit)),
            ([cell], _) | (_, [cell]) => Some(*cell),
            _ => None,
        };
    }
    // A cell can settle one digit only. If it is the last place for two, one has nowhere to go.
    for a in 1..=9usize {
        for b in a + 1..=9 {
            if settled[a].is_some() && settled[a] == settled[b] {
                return Err(Clash::Nowhere(b as u8));
            }
        }
    }
    Ok(Known::Group(settled))
}

fn edge(id: Id, target: usize, role: &str) -> Result<EdgeDecl, GraphError> {
    Ok(EdgeDecl { id, target: target as Id, port: 0, weight: 1.0, body: Body::new(role, 1, &[])? })
}
fn cell(digit: u8) -> Result<Body, GraphError> {
    let given = [(GIVEN, Value::Uint(digit.into()))];
    Body::new(CELL, 1, if digit == 0 { &[] } else { &given })
}
fn empty() -> Result<Vec<Edit>, GraphError> {
    let mut edits = vec![];
    for c in 0..81 {
        edits.push(Edit::PutNode(c as Id + 1, cell(0)?));
    }
    for g in 0..27 {
        edits.push(Edit::PutNode(g as Id + 101, Body::new(GROUP, 1, &[])?));
    }
    for c in 0..81 {
        let row: Result<_, _> = groups(c).iter().enumerate().map(|(i, g)| edge((1000 + c * 10 + i) as Id, g + 101, OBEYS)).collect();
        edits.push(Edit::SetRow(c as Id + 1, row?));
    }
    for g in 0..27 {
        let row: Result<_, _> = members(g).iter().enumerate().map(|(i, c)| edge((3000 + g * 10 + i) as Id, c + 1, HOLDS)).collect();
        edits.push(Edit::SetRow(g as Id + 101, row?));
    }
    Ok(edits)
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Square {
    /// Digits that still fit.
    pub can: u16,
    pub why: Why,
    /// The step at which it was settled.
    pub at: u64,
}
#[derive(Debug, PartialEq)]
pub enum Stop {
    /// Which cell or group could not go on, and why. Nothing was changed.
    Clash { node: Id, clash: Clash },
    Engine(String),
}
impl From<GraphError> for Stop {
    fn from(e: GraphError) -> Self {
        Self::Engine(format!("{e:?}"))
    }
}
impl From<Refusal<Clash>> for Stop {
    fn from(refusal: Refusal<Clash>) -> Self {
        match refusal {
            Refusal::Operation { node, error, .. } => Self::Clash { node, clash: error },
            other => Self::Engine(format!("{other:?}")),
        }
    }
}

pub struct Game {
    store: Store<'static>,
    root: Pin,
    session: Session<Rules>,
    board: Board,
    pub last: Work,
}
/// What the last call did, over all its steps.
#[derive(Default)]
pub struct Work {
    pub ran: usize,
    /// Results it looked at and did not have to work out.
    pub kept: usize,
    /// Cells and groups that ran at one step at least.
    pub nodes: BTreeSet<Id>,
}
impl Work {
    fn add(&mut self, trace: &Trace) {
        self.ran += trace.ran();
        self.kept += trace.reused();
        self.nodes.extend(trace.events().filter(|(.., what)| matches!(what, Outcome::Ran(_))).map(|(_, id, _)| id));
    }
}
impl Game {
    pub fn new() -> Result<Self, Stop> {
        let mut store = Store::new();
        let root = commit(&store, &[], &empty()?)?.admit(&mut store)?;
        let mut session = {
            let graph = Graph::open(&store, root)?;
            Session::new(Rules, &graph, LIMITS).map_err(|e| Stop::Engine(format!("{e:?}")))?
        };
        let mut last = Work::default();
        rest(&mut session, &Graph::open(&store, root)?, &mut last)?;
        Ok(Self { store, root, session, board: [0; 81], last })
    }
    /// Make the givens equal to `board`. If they contradict each other, nothing changes.
    pub fn set(&mut self, board: Board) -> Result<(), Stop> {
        self.last = Work::default();
        let changed = (0..81).filter(|c| board[*c] != self.board[*c]);
        let edits: Result<Vec<_>, GraphError> = changed.map(|c| Ok(Edit::PutNode(c as Id + 1, cell(board[c])?))).collect();
        let edits = edits?;
        if edits.is_empty() {
            return Ok(());
        }
        let next = commit(&self.store, &[self.root], &edits)?.admit(&mut self.store)?;
        let after = Graph::open(&self.store, next)?;
        let mut work = Work::default();
        work.add(&self.session.revise(&after)?);
        if let Err(stop) = rest(&mut self.session, &after, &mut work) {
            self.session.revise(&Graph::open(&self.store, self.root)?)?;
            return Err(stop);
        }
        (self.root, self.board, self.last) = (next, board, work);
        Ok(())
    }
    fn known(&self, tick: u64, c: usize) -> (u16, Why) {
        match self.session.value(tick, c as Id + 1) {
            Some(Known::Cell { can, why }) => (*can, *why),
            _ => (ANY, Why::Open),
        }
    }
    pub fn square(&self, c: usize) -> Square {
        let last = self.session.ticks() - 1;
        let (can, _) = self.known(last, c);
        let at = (0..=last).find(|t| self.known(*t, c).0 == can).unwrap_or(last);
        // How it was first settled. Later steps can find a second reason.
        Square { can, why: self.known(at, c).1, at }
    }
    /// The settled cells that a deduction rested on, one step before it.
    pub fn because(&self, c: usize) -> Vec<usize> {
        let square = self.square(c);
        let (Some(digit), Some(before)) = (only(square.can), square.at.checked_sub(1)) else { return vec![] };
        let held = |o: usize| only(self.known(before, o).0);
        let sees = |a: usize, b: usize| a != b && groups(a).iter().any(|g| groups(b).contains(g));
        match square.why {
            Why::Open | Why::Given => vec![],
            Why::Left => {
                let mut seen = BTreeSet::new();
                (0..81).filter(|o| sees(c, *o) && held(*o).is_some_and(|d| seen.insert(d))).collect()
            }
            Why::Place(group) => {
                let mut cells = BTreeSet::new();
                for other in members(group as usize).into_iter().filter(|o| *o != c) {
                    // Filled already, or it sees this digit somewhere else.
                    let filled = held(other).map(|_| other);
                    cells.extend(filled.or_else(|| (0..81).find(|o| sees(other, *o) && held(*o) == Some(digit))));
                }
                cells.into_iter().collect()
            }
        }
    }
}
/// Go on until a step repeats the one before. Uses look one step back at most,
/// so every later step would be the same.
fn rest(session: &mut Session<Rules>, graph: &Graph<'_>, work: &mut Work) -> Result<(), Stop> {
    loop {
        let ticks = session.ticks();
        let nodes = || (1..=81).chain(101..=127);
        if ticks > 1 && nodes().all(|id| session.value(ticks - 1, id) == session.value(ticks - 2, id)) {
            return Ok(());
        }
        work.add(&session.observe(graph, [])?);
    }
}
