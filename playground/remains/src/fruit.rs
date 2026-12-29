//! What each step works out, and what the learners change. One delivery is one tick.
use knotrail::{
    compute::{Call, Evolve, Input, Operations},
    ordered2::{Body, EdgeDecl, Edit, Occurrence},
    pin, Error, Id, Pin,
};

pub const KINDS: usize = 3;
/// Steps of one delivery: four for each kind of fruit, and the total.
pub const STEPS: usize = 4 * KINDS + 1;
/// What the whole delivery should weigh. It reads the guess of every kind.
pub const TOTAL: Id = 1;
/// The steps of one kind of fruit. The first two are told from outside.
#[derive(Clone, Copy)]
pub enum Step {
    /// How many there are in the crate.
    Count,
    /// What the scales show for them, in grams.
    Shown,
    /// What they should weigh, by what was learned so far.
    Guess,
    /// Compares the two and changes the graph.
    Learner,
}
pub fn step(kind: usize, step: Step) -> Id {
    10 * (kind as Id + 1) + step as Id
}
/// The use of the count by the guess. Its weight is what is learned: grams for one.
pub fn weighs(kind: usize) -> Id {
    100 + kind as Id
}
/// How far one delivery moves what was learned. The first one is taken as it is.
pub const RATE: f64 = 0.25;

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Value {
    Number(f64),
    /// What the fruit should weigh, and the grams for one that this used.
    Guess { total: f64, grams: f64 },
    /// What one weighs from now on.
    Lesson(f64),
}
fn number(input: &Input<'_, Value>) -> Result<f64, String> {
    match input.value() {
        Some(Value::Number(n)) => Ok(*n),
        other => Err(format!("{other:?} is no number")),
    }
}
pub fn learn(grams: f64, shown: f64, count: f64) -> f64 {
    let seen = shown / count;
    if grams == 0.0 { seen } else { grams + RATE * (seen - grams) }
}
pub struct Fruit;
impl Operations for Fruit {
    type Value = Value;
    type Error = String;
    fn version(&self) -> Pin {
        pin(b"knotrail.org remains 1")
    }
    fn identity(&self, value: &Value) -> Pin {
        let words = match value {
            Value::Number(n) => vec![0, n.to_bits()],
            Value::Guess { total, grams } => vec![1, total.to_bits(), grams.to_bits()],
            Value::Lesson(grams) => vec![2, grams.to_bits()],
        };
        pin(&words.into_iter().flat_map(u64::to_le_bytes).collect::<Vec<u8>>())
    }
    fn run(&self, call: Call<'_, Value>) -> Result<Value, String> {
        if call.node.id == TOTAL {
            let guesses = call.inputs.iter().map(|input| match input.value() {
                Some(Value::Guess { total, .. }) => Ok(*total),
                other => Err(format!("{other:?} is no guess")),
            });
            return Ok(Value::Number(guesses.sum::<Result<f64, String>>()?));
        }
        match call.node.id % 10 {
            0 | 1 => call.observed.copied().ok_or_else(|| "nobody said".into()),
            2 => {
                let count = call.inputs.first().ok_or("nothing to count")?;
                let grams = count.edge.weight;
                Ok(Value::Guess { total: grams * number(count)?, grams })
            }
            _ => {
                let [shown, guess, count] = call.inputs else { return Err("a learner reads three things".into()) };
                let Some(Value::Guess { grams, .. }) = guess.value() else { return Err("there is no guess".into()) };
                Ok(Value::Lesson(learn(*grams, number(shown)?, number(count)?)))
            }
        }
    }
}
impl Evolve for Fruit {
    fn is_editor(&self, node: &Occurrence<'_>) -> bool {
        node.id != TOTAL && node.id % 10 == Step::Learner as Id
    }
    /// A learner changes one connection: how many grams the guess counts for each fruit.
    fn edits(&self, node: &Occurrence<'_>, value: &Value) -> Vec<Edit> {
        let Value::Lesson(grams) = value else { return vec![] };
        weight((node.id / 10 - 1) as usize, *grams).map(Edit::ReplaceEdge).into_iter().collect()
    }
}
fn link(id: Id, target: Id, weight: f64, role: &str) -> Result<EdgeDecl, Error> {
    Ok(EdgeDecl { id, target, port: 0, weight, body: Body::new(role, 1, &[])? })
}
fn weight(kind: usize, grams: f64) -> Result<EdgeDecl, Error> {
    link(weighs(kind), step(kind, Step::Count), grams, "WEIGHS")
}
/// The first graph. It knows nothing yet, so nothing weighs anything.
pub fn graph() -> Result<Vec<Edit>, Error> {
    let mut edits = vec![Edit::PutNode(TOTAL, Body::new("Total", 1, &[])?)];
    let mut guesses = vec![];
    for kind in 0..KINDS {
        for (at, name) in [(Step::Count, "Count"), (Step::Shown, "Shown"), (Step::Guess, "Guess"), (Step::Learner, "Learner")] {
            edits.push(Edit::PutNode(step(kind, at), Body::new(name, 1, &[])?));
        }
        let id = 200 + 10 * kind as Id;
        edits.push(Edit::SetRow(step(kind, Step::Guess), vec![weight(kind, 0.0)?]));
        edits.push(Edit::SetRow(step(kind, Step::Learner), vec![
            link(id, step(kind, Step::Shown), 1.0, "SHOWN")?,
            link(id + 1, step(kind, Step::Guess), 1.0, "GUESSED")?,
            link(id + 2, step(kind, Step::Count), 1.0, "COUNTED")?,
        ]));
        guesses.push(link(id + 3, step(kind, Step::Guess), 1.0, "ADDS")?);
    }
    edits.push(Edit::SetRow(TOTAL, guesses));
    Ok(edits)
}
/// About what one apple, one pear and one plum weigh.
const GRAMS: [f64; KINDS] = [150.0, 180.0, 60.0];
/// The delivery and the kind of fruit that somebody counted wrongly, and how many there were.
pub const WRONG: (u64, usize, f64) = (3, 1, 5.0);
/// How many were told, and what the scales showed. Made up, and the same on every visit.
pub fn delivery(tick: u64) -> [(f64, f64); KINDS] {
    std::array::from_fn(|kind| {
        let mix = (tick * KINDS as u64 + kind as u64 + 1).wrapping_mul(0x9e37_79b9_7f4a_7c15);
        let mix = (mix ^ (mix >> 29)).wrapping_mul(0xbf58_476d_1ce4_e5b9) >> 40;
        let count = 4.0 + (mix % 6) as f64;
        // No two pears are the same.
        let more = (mix / 6 % 41) as f64 - 20.0;
        if (tick, kind) == (WRONG.0, WRONG.1) {
            return (WRONG.2 + 1.0, WRONG.2 * GRAMS[kind] + more);
        }
        (count, count * GRAMS[kind] + more)
    })
}
