//! What each step of a day in the shop works out. One day is one tick.
use knotrail::{
    compute::{Call, Codec, Dependence, Input, Operations},
    ordered2::{Body, EdgeDecl, Edit, Occurrence, Outgoing},
    pin, Error, Id, Pin,
};

/// Told from outside on every day: which day of the week it is, boxes sold, boxes
/// broken, and pounds in the till.
pub const WEEKDAY: Id = 1;
pub const SOLD: Id = 2;
pub const BROKEN: Id = 3;
pub const TAKEN: Id = 4;
/// Boxes that arrive. Every Monday the shelf is filled up again.
pub const ARRIVING: Id = 5;
/// Boxes on the shelf in the evening.
pub const SHELF: Id = 6;
/// Pounds taken on all days so far.
pub const TOTAL: Id = 7;
/// What the owner asks for: the shelf and the total.
pub const REPORT: Id = 8;
pub const STEPS: [Id; 8] = [WEEKDAY, SOLD, BROKEN, TAKEN, ARRIVING, SHELF, TOTAL, REPORT];
/// Boxes on the shelf after it was filled.
pub const FULL: i64 = 80;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Value {
    Number(i64),
    Report { shelf: i64, total: i64 },
}
fn bytes(value: &Value) -> Vec<u8> {
    let words = match *value {
        Value::Number(n) => [0, n, 0],
        Value::Report { shelf, total } => [1, shelf, total],
    };
    words.into_iter().flat_map(i64::to_le_bytes).collect()
}
pub struct Shop;
fn read(inputs: &[Input<'_, Value>], role: &str) -> Option<i64> {
    match inputs.iter().find(|i| i.edge.record.label == role).and_then(Input::value) {
        Some(Value::Number(n)) => Some(*n),
        _ => None,
    }
}
impl Operations for Shop {
    type Value = Value;
    type Error = String;
    fn version(&self) -> Pin {
        pin(b"knotrail.org restart 1")
    }
    fn identity(&self, value: &Value) -> Pin {
        pin(&bytes(value))
    }
    fn delay(&self, edge: &Outgoing<'_>) -> u64 {
        (edge.record.label == "YESTERDAY").into()
    }
    /// A step cares what it reads, not how that came about. So a correction is
    /// followed only as far as numbers change.
    fn dependence(&self, _: &Outgoing<'_>, _: &Occurrence<'_>) -> Dependence {
        Dependence::Value
    }
    fn run(&self, call: Call<'_, Value>) -> Result<Value, String> {
        let get = |role| read(call.inputs, role).ok_or_else(|| format!("{role} is not known"));
        // Before the first day the shelf is empty and nothing was taken.
        let yesterday = || read(call.inputs, "YESTERDAY").unwrap_or(0);
        Ok(match call.node.id {
            WEEKDAY | SOLD | BROKEN | TAKEN => *call.observed.ok_or("nobody wrote this day down")?,
            ARRIVING if get("WEEKDAY")? == 0 => Value::Number(FULL - yesterday()),
            ARRIVING => Value::Number(0),
            SHELF => Value::Number(yesterday() + get("ARRIVING")? - get("SOLD")? - get("BROKEN")?),
            TOTAL => Value::Number(yesterday() + get("TAKEN")?),
            REPORT => Value::Report { shelf: get("SHELF")?, total: get("TOTAL")? },
            id => return Err(format!("unknown step {id}")),
        })
    }
}
/// The bytes that the identity of a value covers, and back.
pub struct Bytes;
impl Codec for Bytes {
    type Value = Value;
    fn version(&self) -> Pin {
        pin(b"knotrail.org restart: three words, little endian")
    }
    fn encode(&self, value: &Value) -> Vec<u8> {
        bytes(value)
    }
    fn decode(&self, bytes: &[u8]) -> Option<Value> {
        let words: Vec<i64> = bytes.chunks_exact(8).filter_map(|w| Some(i64::from_le_bytes(w.try_into().ok()?))).collect();
        match words.as_slice() {
            [0, n, 0] if bytes.len() == 24 => Some(Value::Number(*n)),
            [1, shelf, total] if bytes.len() == 24 => Some(Value::Report { shelf: *shelf, total: *total }),
            _ => None,
        }
    }
}
/// Which day of the week, and what is sold, broken and taken on it. Made up, and
/// the same on every visit.
pub fn day(day: u64) -> [(Id, Value); 4] {
    let mix = (day + 1).wrapping_mul(0x9e37_79b9_7f4a_7c15);
    let mix = (mix ^ (mix >> 29)).wrapping_mul(0xbf58_476d_1ce4_e5b9) >> 40;
    let sold = 4 + (mix % 7) as i64;
    let taken = sold * 12 + (mix / 7 % 9) as i64;
    [(WEEKDAY, (day % 7) as i64), (SOLD, sold), (BROKEN, 0), (TAKEN, taken)].map(|(id, n)| (id, Value::Number(n)))
}
pub fn graph() -> Result<Vec<Edit>, Error> {
    let names = ["Weekday", "Sold", "Broken", "Taken", "Arriving", "Shelf", "Total", "Report"];
    let mut edits = vec![];
    for (id, name) in STEPS.into_iter().zip(names) {
        edits.push(Edit::PutNode(id, Body::new(name, 1, &[])?));
    }
    let rows: [(Id, &[(Id, &str)]); 4] = [
        (ARRIVING, &[(WEEKDAY, "WEEKDAY"), (SHELF, "YESTERDAY")]),
        (SHELF, &[(SHELF, "YESTERDAY"), (ARRIVING, "ARRIVING"), (SOLD, "SOLD"), (BROKEN, "BROKEN")]),
        (TOTAL, &[(TOTAL, "YESTERDAY"), (TAKEN, "TAKEN")]),
        (REPORT, &[(SHELF, "SHELF"), (TOTAL, "TOTAL")]),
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
