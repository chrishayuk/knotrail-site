//! What each part of the graph computes, and what the learner changes.
//! It follows the learner that Knotrail is qualified with, with three sensors.
use crate::world::{output, SENSORS, SWITCHES as COUNT};
use knotrail::{
    compute::{Call, Evolve, Input, Operations},
    ordered2::{Body, EdgeDecl, Edit, Occurrence, Outgoing},
    pin, Error, Id, Pin,
};

/// Sensors are 1, 2 and 3. What the learner sees of them depends on a switch.
pub const TRUTH: Id = 10;
pub const MODEL: Id = 11;
pub const LEARNER: Id = 12;
/// The term that reads a sensor has the ID of the sensor plus this.
pub const TERMS: Id = 20;
/// What a sensor would read, and the measurement error, come from outside at every tick.
pub const READINGS: Id = 40;
pub const JITTER: Id = 44;
/// Five switches: the machine has changed, the output is noisy, and each sensor is off.
/// A switch stays as it was one tick ago until somebody moves it.
pub const SWITCHES: Id = 50;
const WEIGHS_USE: Id = 100;
const ADDS_USE: Id = 200;
const WATCHES_USE: Id = 300;

/// How large an error is too large, for how many ticks in a row, and how far
/// one error moves a weight.
pub const LARGE: f64 = 0.5;
pub const PATIENCE: u64 = 3;
pub const RATE: f64 = 0.5;

pub mod kind {
    pub const INPUT: &str = "Input";
    pub const SWITCH: &str = "Switch";
    pub const SENSOR: &str = "Sensor";
    pub const TRUTH: &str = "Truth";
    pub const TERM: &str = "Term";
    pub const MODEL: &str = "Model";
    pub const LEARNER: &str = "Learner";
}
pub mod role {
    pub const READS: &str = "READS";
    pub const UNLESS: &str = "UNLESS";
    /// A term reads its sensor. The weight of this use is what is learned.
    pub const WEIGHS: &str = "WEIGHS";
    pub const ADDS: &str = "ADDS";
    pub const COMPARES: &str = "COMPARES";
    /// The learner reads itself, one tick ago.
    pub const BEFORE: &str = "BEFORE";
    /// The learner reads a term, or could still make one of this sensor.
    pub const LEARNS: &str = "LEARNS";
    pub const COULD_ADD: &str = "COULD_ADD";
}

#[derive(Clone, Debug, PartialEq)]
pub enum Value {
    Number(f64),
    Flag(bool),
    Term { weight: f64, read: f64, product: f64 },
    Lesson(Lesson),
}
/// What the learner concluded at a tick.
#[derive(Clone, Debug, PartialEq)]
pub struct Lesson {
    pub error: f64,
    pub large_in_a_row: u64,
    /// The new weight for each sensor in use.
    pub weights: Vec<(Id, f64)>,
    pub added: Option<Id>,
}
fn number(input: Option<&Input<'_, Value>>) -> Result<f64, String> {
    match input.and_then(Input::value) {
        Some(Value::Number(number)) => Ok(*number),
        other => Err(format!("{other:?} is no number")),
    }
}
fn flag(input: &Input<'_, Value>) -> Result<bool, String> {
    match input.value() {
        Some(Value::Flag(on)) => Ok(*on),
        other => Err(format!("{other:?} is no switch")),
    }
}
pub(crate) fn bytes(value: &Value) -> Vec<u8> {
    let words = match value {
        Value::Number(number) => vec![0, number.to_bits()],
        Value::Flag(on) => vec![3, u64::from(*on)],
        Value::Term { weight, read, product } => vec![1, weight.to_bits(), read.to_bits(), product.to_bits()],
        Value::Lesson(lesson) => {
            // No sensor has ID zero.
            let mut words = vec![2, lesson.error.to_bits(), lesson.large_in_a_row, lesson.added.unwrap_or(0)];
            words.extend(lesson.weights.iter().flat_map(|(sensor, weight)| [*sensor, weight.to_bits()]));
            words
        }
    };
    words.into_iter().flat_map(u64::to_le_bytes).collect()
}

pub struct Rules;
impl Rules {
    fn learn(call: &Call<'_, Value>) -> Result<Lesson, String> {
        let find = |role| call.inputs.iter().find(|i| i.edge.record.label == role);
        let mut compared = call.inputs.iter();
        let mut compared = || compared.find(|i| i.edge.record.label == role::COMPARES);
        let (truth, prediction) = (number(compared())?, number(compared())?);
        let error = truth - prediction;
        let before = match find(role::BEFORE).and_then(Input::value) {
            Some(Value::Lesson(lesson)) => lesson.large_in_a_row,
            _ => 0,
        };
        let mut weights = vec![];
        for input in call.inputs {
            if let Some(Value::Term { weight, read, .. }) = input.value() {
                weights.push((input.edge.target - TERMS, weight + RATE * error * read));
            }
        }
        let large_in_a_row = if error.abs() > LARGE { before + 1 } else { 0 };
        let is_enough = large_in_a_row == PATIENCE;
        let next = find(role::COULD_ADD).map(|input| input.edge.target);
        Ok(Lesson { error, large_in_a_row: if is_enough { 0 } else { large_in_a_row }, weights, added: next.filter(|_| is_enough) })
    }
}
impl Operations for Rules {
    type Value = Value;
    type Error = String;
    fn version(&self) -> Pin {
        pin(b"knotrail.org learner 1")
    }
    fn identity(&self, value: &Value) -> Pin {
        pin(&bytes(value))
    }
    fn delay(&self, edge: &Outgoing<'_>) -> u64 {
        (edge.record.label == role::BEFORE).into()
    }
    fn run(&self, call: Call<'_, Value>) -> Result<Value, String> {
        match call.node.record.label {
            kind::INPUT => call.observed.cloned().ok_or("nothing is known".into()),
            // Moved now, or as it was one tick ago, or not yet moved at all.
            kind::SWITCH => {
                let before = call.inputs.first().and_then(Input::value);
                Ok(call.observed.or(before).cloned().unwrap_or(Value::Flag(false)))
            }
            // A sensor that is switched off reports nothing, and that reads as zero.
            kind::SENSOR => {
                let [reading, off] = call.inputs else { return Err("a sensor has a reading and a switch".into()) };
                Ok(Value::Number(if flag(off)? { 0.0 } else { number(Some(reading))? }))
            }
            // The machine itself. It feels every reading, switched off or not.
            kind::TRUTH => {
                let [changed, noisy, jitter, readings @ ..] = call.inputs else { return Err("the machine is incomplete".into()) };
                let mut felt = [0.0; SENSORS];
                for (felt, reading) in felt.iter_mut().zip(readings) {
                    *felt = number(Some(reading))?;
                }
                Ok(Value::Number(output(flag(changed)?, flag(noisy)?, felt, number(Some(jitter))?)))
            }
            kind::TERM => {
                let [input] = call.inputs else { return Err("a term reads one sensor".into()) };
                let (weight, read) = (input.edge.weight, number(Some(input))?);
                Ok(Value::Term { weight, read, product: weight * read })
            }
            kind::MODEL => {
                let mut sum = 0.0;
                for input in call.inputs {
                    match input.value() {
                        Some(Value::Term { product, .. }) => sum += product,
                        other => return Err(format!("{other:?} is no term")),
                    }
                }
                Ok(Value::Number(sum))
            }
            kind::LEARNER => Ok(Value::Lesson(Self::learn(&call)?)),
            label => Err(format!("unknown operation {label}")),
        }
    }
}
impl Evolve for Rules {
    fn is_editor(&self, node: &Occurrence<'_>) -> bool {
        node.record.label == kind::LEARNER
    }
    /// The learner changes the graph it runs in: every weight, and now and then a new term.
    fn edits(&self, _: &Occurrence<'_>, value: &Value) -> Vec<Edit> {
        let Value::Lesson(lesson) = value else { return vec![] };
        let weights = lesson.weights.iter();
        let mut edits: Vec<Edit> = weights.filter_map(|(sensor, weight)| Some(Edit::ReplaceEdge(weighs(*sensor, *weight).ok()?))).collect();
        if let Some(sensor) = lesson.added {
            edits.extend(added(sensor, lesson.weights.len()).unwrap_or_default());
        }
        edits
    }
}
fn link(id: Id, target: Id, weight: f64, role: &str) -> Result<EdgeDecl, Error> {
    Ok(EdgeDecl { id, target, port: 0, weight, body: Body::new(role, 1, &[])? })
}
fn weighs(sensor: Id, weight: f64) -> Result<EdgeDecl, Error> {
    link(WEIGHS_USE + sensor, sensor, weight, role::WEIGHS)
}
fn adds(sensor: Id) -> Result<EdgeDecl, Error> {
    link(ADDS_USE + sensor, TERMS + sensor, 1.0, role::ADDS)
}
fn learns(sensor: Id) -> Result<EdgeDecl, Error> {
    link(WATCHES_USE + sensor, TERMS + sensor, 1.0, role::LEARNS)
}
fn could_add(sensor: Id) -> Result<EdgeDecl, Error> {
    link(WATCHES_USE + sensor, sensor, 1.0, role::COULD_ADD)
}
/// A new term, read last by the model.
fn added(sensor: Id, terms: usize) -> Result<Vec<Edit>, Error> {
    Ok(vec![
        Edit::PutNode(TERMS + sensor, Body::new(kind::TERM, 1, &[])?),
        Edit::SetRow(TERMS + sensor, vec![weighs(sensor, 0.0)?]),
        Edit::InsertEdge(MODEL, terms, adds(sensor)?),
        Edit::ReplaceEdge(learns(sensor)?),
    ])
}
/// The first graph. The model reads the first sensor only, with a weight of zero.
pub fn first() -> Result<Vec<Edit>, Error> {
    let sensors = SENSORS;
    let body = |label| Body::new(label, 1, &[]);
    let (mut edits, mut last) = (vec![], 400);
    let mut reads = |target, role| {
        last += 1;
        link(last, target, 1.0, role)
    };
    for switch in SWITCHES..SWITCHES + COUNT as Id {
        edits.push(Edit::PutNode(switch, body(kind::SWITCH)?));
        edits.push(Edit::SetRow(switch, vec![reads(switch, role::BEFORE)?]));
    }
    edits.push(Edit::PutNode(JITTER, body(kind::INPUT)?));
    let mut machine = vec![reads(SWITCHES, role::UNLESS)?, reads(SWITCHES + 1, role::UNLESS)?, reads(JITTER, role::READS)?];
    for sensor in 1..=sensors as Id {
        edits.push(Edit::PutNode(READINGS + sensor, body(kind::INPUT)?));
        edits.push(Edit::PutNode(sensor, body(kind::SENSOR)?));
        edits.push(Edit::SetRow(sensor, vec![reads(READINGS + sensor, role::READS)?, reads(SWITCHES + 1 + sensor, role::UNLESS)?]));
        machine.push(reads(READINGS + sensor, role::READS)?);
    }
    for (id, label) in [(TRUTH, kind::TRUTH), (MODEL, kind::MODEL), (LEARNER, kind::LEARNER), (TERMS + 1, kind::TERM)] {
        edits.push(Edit::PutNode(id, body(label)?));
    }
    let mut watched = vec![link(1, TRUTH, 1.0, role::COMPARES)?, link(2, MODEL, 1.0, role::COMPARES)?, link(3, LEARNER, 1.0, role::BEFORE)?, learns(1)?];
    for sensor in 2..=sensors as Id {
        watched.push(could_add(sensor)?);
    }
    edits.push(Edit::SetRow(TRUTH, machine));
    edits.push(Edit::SetRow(TERMS + 1, vec![weighs(1, 0.0)?]));
    edits.push(Edit::SetRow(MODEL, vec![adds(1)?]));
    edits.push(Edit::SetRow(LEARNER, watched));
    Ok(edits)
}
