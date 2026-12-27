//! A café orders beans. Each day is a tick. Change something on an earlier day,
//! and a second timeline is kept beside the first. Both go on from there, each
//! with its own decisions.
mod web;

use knotrail::{
    compute::{Call, Dependence, Input, Operations, Options, Outcome, Refusal, Session, Trace},
    ordered2::{commit, Body, EdgeDecl, Edit, Graph, Occurrence, Outgoing, Store},
    pin, Error as GraphError, Id, Pin,
};

/// Cups that people want on a day. It comes from outside.
pub const WANTED: Id = 1;
/// Which supplier orders go to. It stays as it was a day ago until somebody moves it.
pub const SUPPLIER: Id = 2;
pub const ARRIVING: Id = 3;
pub const ON_HAND: Id = 4;
pub const SERVED: Id = 5;
pub const TURNED_AWAY: Id = 6;
pub const LEFT: Id = 7;
pub const ORDER: Id = 8;
pub const PROFIT: Id = 9;
/// Profit of all days so far.
pub const TOTAL: Id = 10;
/// The café wants this many cups of beans on hand or on the way each evening.
pub const TARGET: i64 = 120;
/// Pence: what a cup sells for, and what its beans cost from the near and the far supplier.
pub const CUP: i64 = 300;
pub const NEAR: i64 = 100;
pub const FAR: i64 = 60;
/// What people want from Monday on, week after week.
pub const WEEK: [i64; 7] = [40, 55, 35, 60, 80, 90, 50];
/// Extra cups on the day of a street fair.
pub const FAIR: i64 = 60;
pub const MOST_DAYS: usize = 14;
const OPTIONS: Options = Options { operations: 100_000, ..Options::DEFAULT };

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
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Value {
    Cups(i64),
    Pence(i64),
    /// True for the far supplier: cheaper, and a day slower.
    Far(bool),
    /// Cups ordered this evening. No cups, no supplier.
    Order { cups: i64, far: bool },
}
fn bytes(value: &Value) -> Vec<u8> {
    let words = match *value {
        Value::Cups(n) => [0, n, 0],
        Value::Pence(n) => [1, n, 0],
        Value::Far(far) => [2, far.into(), 0],
        Value::Order { cups, far } => [3, cups, far.into()],
    };
    words.into_iter().flat_map(i64::to_le_bytes).collect()
}
struct Cafe;
/// The inputs of a step by the role of their use.
struct Read<'a>(&'a [Input<'a, Value>]);
impl Read<'_> {
    fn value(&self, role: &str) -> Option<Value> {
        self.0.iter().find(|i| i.edge.record.label == role).and_then(|i| i.value().copied())
    }
    fn cups(&self, role: &str) -> i64 {
        match self.value(role) {
            Some(Value::Cups(n)) => n,
            _ => 0,
        }
    }
    /// What was ordered on the day this use looks back to, if it went to that supplier.
    fn ordered(&self, role: &str, from_far: bool) -> i64 {
        match self.value(role) {
            Some(Value::Order { cups, far }) if far == from_far => cups,
            _ => 0,
        }
    }
}
impl Operations for Cafe {
    type Value = Value;
    type Error = String;
    fn version(&self) -> Pin {
        pin(b"knotrail.org timelines 1")
    }
    fn identity(&self, value: &Value) -> Pin {
        pin(&bytes(value))
    }
    /// Yesterday's and the day before's.
    fn delay(&self, edge: &Outgoing<'_>) -> u64 {
        match edge.record.label {
            "YESTERDAY" => 1,
            "BEFORE_THAT" => 2,
            _ => 0,
        }
    }
    /// A step cares what it reads, not how that came about. So a change is
    /// followed only as far as numbers change.
    fn dependence(&self, _: &Outgoing<'_>, _: &Occurrence<'_>) -> Dependence {
        Dependence::Value
    }
    fn run(&self, call: Call<'_, Value>) -> Result<Value, String> {
        let read = Read(call.inputs);
        Ok(match call.node.id {
            WANTED => *call.observed.ok_or("nobody counted the customers")?,
            SUPPLIER => call.observed.copied().or(read.value("YESTERDAY")).unwrap_or(Value::Far(false)),
            // The near supplier brings it the next morning, the far one a morning later.
            ARRIVING => Value::Cups(read.ordered("YESTERDAY", false) + read.ordered("BEFORE_THAT", true)),
            // The very first morning the shelf holds the target.
            ON_HAND => Value::Cups(read.value("YESTERDAY").map_or(TARGET, |_| read.cups("YESTERDAY")) + read.cups("ARRIVING")),
            SERVED => Value::Cups(read.cups("WANTED").min(read.cups("ON_HAND"))),
            TURNED_AWAY => Value::Cups(read.cups("WANTED") - read.cups("SERVED")),
            LEFT => Value::Cups(read.cups("ON_HAND") - read.cups("SERVED")),
            ORDER => {
                // What the far supplier still has on the road from yesterday's order.
                let coming = read.ordered("YESTERDAY", true);
                let cups = (TARGET - read.cups("LEFT") - coming).max(0);
                let far = read.value("SUPPLIER") == Some(Value::Far(true));
                Value::Order { cups, far: far && cups > 0 }
            }
            PROFIT => {
                let cost = read.ordered("ORDER", false) * NEAR + read.ordered("ORDER", true) * FAR;
                Value::Pence(read.cups("SERVED") * CUP - cost)
            }
            TOTAL => {
                let pence = |role| match read.value(role) {
                    Some(Value::Pence(n)) => n,
                    _ => 0,
                };
                Value::Pence(pence("YESTERDAY") + pence("PROFIT"))
            }
            id => return Err(format!("unknown step {id}")),
        })
    }
}
fn graph() -> Result<Vec<Edit>, GraphError> {
    let names = [(WANTED, "Wanted"), (SUPPLIER, "Supplier"), (ARRIVING, "Arriving"), (ON_HAND, "OnHand"), (SERVED, "Served"), (TURNED_AWAY, "TurnedAway"), (LEFT, "Left"), (ORDER, "Order"), (PROFIT, "Profit"), (TOTAL, "Total")];
    let mut edits = vec![];
    for (id, name) in names {
        edits.push(Edit::PutNode(id, Body::new(name, 1, &[])?));
    }
    let rows: [(Id, &[(Id, &str)]); 9] = [
        (SUPPLIER, &[(SUPPLIER, "YESTERDAY")]),
        (ARRIVING, &[(ORDER, "YESTERDAY"), (ORDER, "BEFORE_THAT")]),
        (ON_HAND, &[(LEFT, "YESTERDAY"), (ARRIVING, "ARRIVING")]),
        (SERVED, &[(WANTED, "WANTED"), (ON_HAND, "ON_HAND")]),
        (TURNED_AWAY, &[(WANTED, "WANTED"), (SERVED, "SERVED")]),
        (LEFT, &[(ON_HAND, "ON_HAND"), (SERVED, "SERVED")]),
        (ORDER, &[(LEFT, "LEFT"), (ORDER, "YESTERDAY"), (SUPPLIER, "SUPPLIER")]),
        (PROFIT, &[(SERVED, "SERVED"), (ORDER, "ORDER")]),
        (TOTAL, &[(TOTAL, "YESTERDAY"), (PROFIT, "PROFIT")]),
    ];
    let mut last = 100;
    for (owner, uses) in rows {
        let mut row = vec![];
        for (target, role) in uses {
            last += 1;
            row.push(EdgeDecl { id: last, target: *target, port: 0, weight: 1.0, body: Body::new(role, 1, &[])? });
        }
        edits.push(Edit::SetRow(owner, row));
    }
    Ok(edits)
}
/// One day as a timeline has it.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Day {
    pub wanted: i64,
    pub far: bool,
    pub arriving: i64,
    pub served: i64,
    pub turned_away: i64,
    pub left: i64,
    pub ordered: i64,
    pub ordered_far: bool,
    pub profit: i64,
    pub total: i64,
}
/// Something that was said about a day after it had passed.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Change {
    /// Orders went to the other supplier from that day on.
    Supplier,
    /// There was a street fair, or there was none after all.
    Fair,
}
/// What following a change cost, day by day: steps worked out again, and steps
/// that were looked at and found still good.
#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct Work {
    pub ran: Vec<usize>,
    pub kept: Vec<usize>,
    /// Steps worked out to give a new timeline the days of the first.
    pub copied: usize,
}
pub struct Line {
    session: Session<Cafe>,
    /// Which supplier the next days' orders go to.
    pub far: bool,
    /// Everything this timeline was told, in order, so that another one can be told the same.
    told: Vec<Told>,
}
#[derive(Clone, Copy)]
enum Told {
    Day { wanted: i64, moved: Option<bool> },
    Changed { day: u64, node: Id, value: Value },
}
pub struct Timelines {
    store: Store<'static>,
    root: Pin,
    pub lines: Vec<Line>,
    pub days: u64,
}
fn cups(session: &Session<Cafe>, day: u64, node: Id) -> i64 {
    match session.value(day, node) {
        Some(Value::Cups(n) | Value::Pence(n)) => *n,
        _ => 0,
    }
}
impl Line {
    pub fn day(&self, day: u64) -> Day {
        let s = &self.session;
        let (ordered, ordered_far) = match s.value(day, ORDER) {
            Some(Value::Order { cups, far }) => (*cups, *far),
            _ => (0, false),
        };
        Day {
            wanted: cups(s, day, WANTED), far: s.value(day, SUPPLIER) == Some(&Value::Far(true)), arriving: cups(s, day, ARRIVING), served: cups(s, day, SERVED),
            turned_away: cups(s, day, TURNED_AWAY), left: cups(s, day, LEFT), ordered, ordered_far, profit: cups(s, day, PROFIT), total: cups(s, day, TOTAL),
        }
    }
    fn tell(&mut self, graph: &Graph<'_>, told: Told) -> Result<Trace, Stop> {
        let trace = match told {
            Told::Day { wanted, moved } => {
                let moved = moved.map(|far| (SUPPLIER, Value::Far(far)));
                self.session.observe(graph, [(WANTED, Value::Cups(wanted))].into_iter().chain(moved))?
            }
            Told::Changed { day, node, value } => self.session.intervene(graph, day, node, Some(value))?,
        };
        self.told.push(told);
        Ok(trace)
    }
}
impl Timelines {
    pub fn new() -> Result<Self, Stop> {
        let mut store = Store::new();
        let root = commit(&store, &[], &graph()?)?.admit(&mut store)?;
        let mut all = Self { store, root, lines: vec![], days: 0 };
        let first = all.line()?;
        all.lines.push(first);
        Ok(all)
    }
    fn line(&self) -> Result<Line, Stop> {
        Ok(Line { session: Session::new(Cafe, &Graph::open(&self.store, self.root)?, OPTIONS)?, far: false, told: vec![] })
    }
    /// The next day, in every timeline. People want the same in each. Where the
    /// orders go is each timeline's own decision.
    pub fn next_day(&mut self) -> Result<(), Stop> {
        if self.days as usize >= MOST_DAYS {
            return Err(Stop("two weeks are enough".into()));
        }
        let graph = Graph::open(&self.store, self.root)?;
        let wanted = WEEK[self.days as usize % WEEK.len()];
        for line in &mut self.lines {
            let was = self.days.checked_sub(1).map_or(false, |day| line.day(day).far);
            line.tell(&graph, Told::Day { wanted, moved: (line.far != was).then_some(line.far) })?;
        }
        self.days += 1;
        Ok(())
    }
    /// Say something else about a day that has passed, in the second timeline.
    /// If there is none yet, it starts as a session that is told what the first
    /// one was told. Then that one moment is changed, and Knotrail follows it.
    pub fn change(&mut self, day: u64, change: Change) -> Result<Work, Stop> {
        if day >= self.days {
            return Err(Stop("that day has not come".into()));
        }
        let graph = Graph::open(&self.store, self.root)?;
        let mut work = Work::default();
        if self.lines.len() == 1 {
            let mut second = self.line()?;
            for told in self.lines[0].told.clone() {
                work.copied += second.tell(&graph, told)?.ran();
            }
            second.far = self.lines[0].far;
            second.told.clear();
            second.told.extend(self.lines[0].told.iter().copied());
            self.lines.push(second);
        }
        let line = &mut self.lines[1];
        let was = line.day(day);
        let (node, value) = match change {
            Change::Supplier => (SUPPLIER, Value::Far(!was.far)),
            // A fair adds to what the week brings, and saying so again takes it away.
            Change::Fair => (WANTED, Value::Cups(if was.wanted == WEEK[day as usize % WEEK.len()] { was.wanted + FAIR } else { was.wanted - FAIR })),
        };
        let trace = line.tell(&graph, Told::Changed { day, node, value })?;
        // The supplier holds until the day it really was moved, so the last day says where orders go now.
        line.far = line.day(self.days - 1).far;
        (work.ran, work.kept) = (vec![0; self.days as usize], vec![0; self.days as usize]);
        for (tick, _, outcome) in trace.events() {
            match outcome {
                Outcome::Ran(_) | Outcome::Replaced(_) => work.ran[tick as usize] += 1,
                Outcome::NotExamined | Outcome::Suspended(_) => {}
                _ => work.kept[tick as usize] += 1,
            }
        }
        Ok(work)
    }
    /// Where a timeline's orders go from the next day on.
    pub fn order_from(&mut self, line: usize, far: bool) -> Result<(), Stop> {
        self.lines.get_mut(line).ok_or_else(|| Stop("no such timeline".into()))?.far = far;
        Ok(())
    }
}
