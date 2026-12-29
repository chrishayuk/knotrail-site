//! What each step works out, and what the learner changes. One basket is one tick.
use knotrail::{
    compute::{Call, Codec, Evolve, Input, Operations},
    ordered2::{Body, EdgeDecl, Edit, Occurrence},
    pin, Error, Id, Pin,
};

/// Told from outside with every basket: how many coins are in it, and what the scales show.
pub const COUNT: Id = 1;
pub const SCALES: Id = 2;
/// What the basket should weigh, by what was learned so far.
pub const GUESS: Id = 3;
/// Compares the two and changes the graph.
pub const LEARNER: Id = 4;
/// The use of the count by the guess. Its weight is what is learned: grams for one coin.
pub const WEIGHS: Id = 10;
/// A pound coin.
pub const GRAMS: f64 = 8.75;
/// How far one basket moves what was learned.
const RATE: f64 = 0.5;

/// Two builds of one program. Both name the same version, and one of them has a mistake.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Build {
    Good,
    /// Counts one coin too few.
    Bad,
}
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Value {
    Number(f64),
    /// What the basket should weigh, and the grams for one coin that this used.
    Guess { total: f64, grams: f64 },
    /// How far off the guess was, and what one coin weighs from now on.
    Lesson { error: f64, grams: f64 },
}
fn bytes(value: &Value) -> Vec<u8> {
    let words = match value {
        Value::Number(n) => vec![0, n.to_bits()],
        Value::Lesson { error, grams } => vec![1, error.to_bits(), grams.to_bits()],
        Value::Guess { total, grams } => vec![2, total.to_bits(), grams.to_bits()],
    };
    words.into_iter().flat_map(u64::to_le_bytes).collect()
}
fn number(input: Option<&Input<'_, Value>>) -> Result<f64, String> {
    match input.and_then(Input::value) {
        Some(Value::Number(n)) => Ok(*n),
        other => Err(format!("{other:?} is no number")),
    }
}
pub struct Coins(pub Build);
impl Operations for Coins {
    type Value = Value;
    type Error = String;
    /// The same for both builds. That is the mistake that nobody can see from here.
    fn version(&self) -> Pin {
        pin(b"knotrail.org doubt 1")
    }
    fn identity(&self, value: &Value) -> Pin {
        pin(&bytes(value))
    }
    fn run(&self, call: Call<'_, Value>) -> Result<Value, String> {
        match call.node.id {
            COUNT | SCALES => call.observed.copied().ok_or_else(|| "nobody said".into()),
            GUESS => {
                let input = call.inputs.first();
                let grams = input.ok_or("nothing to count")?.edge.weight;
                let coins = match self.0 {
                    Build::Good => number(input)?,
                    Build::Bad => number(input)? - 1.0,
                };
                Ok(Value::Guess { total: grams * coins, grams })
            }
            LEARNER => {
                let [shown, guess, count] = call.inputs else { return Err("the learner reads three things".into()) };
                let Some(Value::Guess { total, grams }) = guess.value() else { return Err("there is no guess".into()) };
                let error = number(Some(shown))? - total;
                Ok(Value::Lesson { error, grams: grams + RATE * error / number(Some(count))? })
            }
            id => Err(format!("unknown step {id}")),
        }
    }
}
impl Evolve for Coins {
    fn is_editor(&self, node: &Occurrence<'_>) -> bool {
        node.id == LEARNER
    }
    /// The learner changes one connection: how many grams the guess counts for each coin.
    fn edits(&self, _: &Occurrence<'_>, value: &Value) -> Vec<Edit> {
        let Value::Lesson { grams, .. } = value else { return vec![] };
        weighs(*grams).map(Edit::ReplaceEdge).into_iter().collect()
    }
}
fn link(id: Id, target: Id, weight: f64, role: &str) -> Result<EdgeDecl, Error> {
    Ok(EdgeDecl { id, target, port: 0, weight, body: Body::new(role, 1, &[])? })
}
fn weighs(grams: f64) -> Result<EdgeDecl, Error> {
    link(WEIGHS, COUNT, grams, "WEIGHS")
}
/// The first graph. It knows nothing yet, so a coin weighs nothing.
pub fn graph() -> Result<Vec<Edit>, Error> {
    let mut edits = vec![];
    for (id, name) in [(COUNT, "Count"), (SCALES, "Scales"), (GUESS, "Guess"), (LEARNER, "Learner")] {
        edits.push(Edit::PutNode(id, Body::new(name, 1, &[])?));
    }
    edits.push(Edit::SetRow(GUESS, vec![weighs(0.0)?]));
    edits.push(Edit::SetRow(LEARNER, vec![link(11, SCALES, 1.0, "SHOWN")?, link(12, GUESS, 1.0, "GUESSED")?, link(13, COUNT, 1.0, "COUNTED")?]));
    Ok(edits)
}
/// The coins in a basket, and what the scales show for them. Made up, and the same on
/// every visit.
pub fn basket(tick: u64) -> (f64, f64) {
    let mix = (tick + 1).wrapping_mul(0x9e37_79b9_7f4a_7c15);
    let mix = (mix ^ (mix >> 29)).wrapping_mul(0xbf58_476d_1ce4_e5b9) >> 40;
    let coins = 3.0 + (mix % 8) as f64;
    (coins, coins * GRAMS)
}
/// The bytes that the identity of a value covers, and back.
pub struct Bits;
impl Codec for Bits {
    type Value = Value;
    fn version(&self) -> Pin {
        pin(b"knotrail.org doubt: words, little endian")
    }
    fn encode(&self, value: &Value) -> Vec<u8> {
        bytes(value)
    }
    fn decode(&self, bytes: &[u8]) -> Option<Value> {
        let words: Vec<u64> = bytes.chunks_exact(8).filter_map(|w| Some(u64::from_le_bytes(w.try_into().ok()?))).collect();
        let f = f64::from_bits;
        match words.as_slice() {
            [0, n] if bytes.len() == 16 => Some(Value::Number(f(*n))),
            [1, error, grams] if bytes.len() == 24 => Some(Value::Lesson { error: f(*error), grams: f(*grams) }),
            [2, total, grams] if bytes.len() == 24 => Some(Value::Guess { total: f(*total), grams: f(*grams) }),
            _ => None,
        }
    }
}
