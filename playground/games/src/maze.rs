//! Steps from every square of a maze to the way out. Each square asks its
//! neighbours how far they were one step ago, and adds one.
use crate::{edge, Stop, LIMITS};
use knotrail::{
    compute::{Call, Dependence, Operations, Session},
    ordered2::{commit, Body, Edit, Graph, Occurrence, Outgoing, Store},
    snapshot::{pin, Error as GraphError, Id, Pin},
};

pub const SIDE: usize = 9;
pub const SQUARES: usize = SIDE * SIDE;
/// The way out is the last square.
pub const EXIT: usize = SQUARES - 1;
pub type Walls = [bool; SQUARES];

pub fn neighbours(square: usize) -> Vec<usize> {
    let (row, column) = (square / SIDE, square % SIDE);
    let mut near = vec![];
    if row > 0 { near.push(square - SIDE); }
    if column > 0 { near.push(square - 1); }
    if column + 1 < SIDE { near.push(square + 1); }
    if row + 1 < SIDE { near.push(square + SIDE); }
    near
}

struct Steps;
impl Operations for Steps {
    /// None if no way out is known.
    type Value = Option<u32>;
    type Error = &'static str;
    fn version(&self) -> Pin {
        pin(b"knotrail.org maze 1")
    }
    fn identity(&self, steps: &Option<u32>) -> Pin {
        pin(format!("{steps:?}").as_bytes())
    }
    /// One step ago, which is what allows the squares to form loops.
    fn delay(&self, _: &Outgoing<'_>) -> u64 {
        1
    }
    fn dependence(&self, _: &Outgoing<'_>, _: &Occurrence<'_>) -> Dependence {
        Dependence::Value
    }
    fn run(&self, call: Call<'_, Option<u32>>) -> Result<Option<u32>, &'static str> {
        Ok(match call.node.record.label {
            "Exit" => Some(0),
            "Wall" => None,
            _ => call.inputs.iter().filter_map(|i| *i.value()?).min().map(|steps| steps + 1),
        })
    }
}
fn square(at: usize, wall: bool) -> Result<Body, GraphError> {
    Body::new(if at == EXIT { "Exit" } else if wall { "Wall" } else { "Floor" }, 1, &[])
}
pub struct Maze {
    store: Store<'static>,
    root: Pin,
    session: Session<Steps>,
    now: Walls,
    /// Operations that ran in the last call.
    pub ran: usize,
}
impl Maze {
    pub fn new() -> Result<Self, Stop> {
        let mut edits = vec![];
        for at in 0..SQUARES {
            edits.push(Edit::PutNode(at as Id + 1, square(at, false)?));
        }
        for at in 0..SQUARES {
            let near = neighbours(at).into_iter().enumerate();
            let row: Result<_, _> = near.map(|(i, to)| edge((1000 + at * 10 + i) as Id, to as Id + 1, "NEXT_TO")).collect();
            edits.push(Edit::SetRow(at as Id + 1, row?));
        }
        let mut store = Store::new();
        let root = commit(&store, &[], &edits)?.admit(&mut store)?;
        let mut session = {
            let graph = Graph::open(&store, root)?;
            Session::new(Steps, &graph, LIMITS).map_err(|e| Stop(format!("{e:?}")))?
        };
        let ran = rest(&mut session, &Graph::open(&store, root)?)?;
        Ok(Self { store, root, session, now: [false; SQUARES], ran })
    }
    /// Put the walls here. The way out cannot be walled up.
    pub fn set(&mut self, mut next: Walls) -> Result<(), Stop> {
        next[EXIT] = false;
        self.ran = 0;
        let mut edits = vec![];
        for at in (0..SQUARES).filter(|at| next[*at] != self.now[*at]) {
            edits.push(Edit::PutNode(at as Id + 1, square(at, next[at])?));
        }
        if edits.is_empty() {
            return Ok(());
        }
        let root = commit(&self.store, &[self.root], &edits)?.admit(&mut self.store)?;
        let graph = Graph::open(&self.store, root)?;
        // Every step is looked at again from the first, so no square can go on
        // relying on a way out that has been closed.
        self.ran = self.session.revise(&graph)?.ran();
        self.ran += rest(&mut self.session, &graph)?;
        (self.root, self.now) = (root, next);
        Ok(())
    }
    pub fn steps(&self, at: usize) -> Option<u32> {
        self.session.value(self.session.ticks() - 1, at as Id + 1).copied().flatten()
    }
}
/// Go on until a step repeats the one before. Then every later one would too.
fn rest(session: &mut Session<Steps>, graph: &Graph<'_>) -> Result<usize, Stop> {
    let mut ran = 0;
    loop {
        let ticks = session.ticks();
        if ticks > 1 && (1..=SQUARES as Id).all(|id| session.value(ticks - 1, id) == session.value(ticks - 2, id)) {
            return Ok(ran);
        }
        ran += session.observe(graph, [])?.ran();
    }
}
