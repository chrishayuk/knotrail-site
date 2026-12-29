//! What each step works out. One reading of all meters is one tick.
use knotrail::{
    compute::{Call, Input, Operations},
    ordered2::{Body, EdgeDecl, Edit, Outgoing},
    pin, Error, Id, Pin,
};

/// Eight water meters, told from outside at every reading.
pub const METERS: [Id; 8] = [1, 2, 3, 4, 5, 6, 7, 8];
/// Litres used since the last reading, by all of them.
pub const USED: Id = 9;
/// Litres used so far. It goes on from its own value one reading before.
pub const TOTAL: Id = 10;
/// What somebody asks for.
pub const REPORT: Id = 11;
/// Every step of one reading.
pub const STEPS: u64 = 11;
const BEFORE: &str = "BEFORE";

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Litres(pub i64);
pub struct Meters;
impl Operations for Meters {
    type Value = Litres;
    type Error = String;
    fn version(&self) -> Pin {
        pin(b"knotrail.org held 1")
    }
    fn identity(&self, value: &Litres) -> Pin {
        pin(&value.0.to_le_bytes())
    }
    fn delay(&self, edge: &Outgoing<'_>) -> u64 {
        (edge.record.label == BEFORE).into()
    }
    fn run(&self, call: Call<'_, Litres>) -> Result<Litres, String> {
        if METERS.contains(&call.node.id) {
            return call.observed.copied().ok_or_else(|| "nobody read this meter".into());
        }
        // Before the first reading nothing was used, so that input is not there.
        Ok(Litres(call.inputs.iter().filter_map(Input::value).map(|litres| litres.0).sum()))
    }
}
/// Made up, and the same on every visit.
pub fn reading(tick: u64, meter: Id) -> i64 {
    let mix = (tick * METERS.len() as u64 + meter).wrapping_mul(0x9e37_79b9_7f4a_7c15);
    let mix = (mix ^ (mix >> 29)).wrapping_mul(0xbf58_476d_1ce4_e5b9) >> 40;
    5 + (mix % 40) as i64
}
pub fn graph() -> Result<Vec<Edit>, Error> {
    let mut edits = vec![];
    for id in METERS {
        edits.push(Edit::PutNode(id, Body::new("Meter", 1, &[])?));
    }
    for (id, name) in [(USED, "Used"), (TOTAL, "Total"), (REPORT, "Report")] {
        edits.push(Edit::PutNode(id, Body::new(name, 1, &[])?));
    }
    let mut last = 100;
    let mut link = |target, role| {
        last += 1;
        Ok::<_, Error>(EdgeDecl { id: last, target, port: 0, weight: 1.0, body: Body::new(role, 1, &[])? })
    };
    let read = METERS.into_iter().map(|meter| link(meter, "READS")).collect::<Result<Vec<_>, _>>()?;
    edits.push(Edit::SetRow(USED, read));
    edits.push(Edit::SetRow(TOTAL, vec![link(TOTAL, BEFORE)?, link(USED, "READS")?]));
    edits.push(Edit::SetRow(REPORT, vec![link(TOTAL, "READS")?]));
    Ok(edits)
}
