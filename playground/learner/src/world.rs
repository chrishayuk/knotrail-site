//! What the three sensors read and what the machine really made, tick by tick.
//! It stands in for the world, so the learner and the plain check both get it.

pub const SENSORS: usize = 3;
pub const NAMES: [&str; SENSORS] = ["temperature", "pressure", "speed"];
const STEPS: u64 = 1024;

/// What the visitor has set. It can be different at every tick.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct World {
    /// The machine behaves differently: temperature counts the other way and speed matters.
    pub changed: bool,
    /// The measured output is less exact.
    pub noisy: bool,
    /// Sensors that report nothing. The machine still feels what they would have read.
    pub off: [bool; SENSORS],
}
fn mix(n: u64) -> u64 {
    let x = n.wrapping_add(1).wrapping_mul(0x9e37_79b9_7f4a_7c15);
    let x = (x ^ (x >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
    let x = (x ^ (x >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
    x ^ (x >> 31)
}
/// From -1 to 1 in steps that binary64 has exactly.
fn spread(n: u64) -> f64 {
    let step = mix(n) % (2 * STEPS + 1);
    (step as f64 - STEPS as f64) / STEPS as f64
}
/// What each sensor would read, switched on or not.
pub fn readings(tick: u64) -> [f64; SENSORS] {
    std::array::from_fn(|k| spread(tick * (SENSORS as u64 + 1) + k as u64))
}
/// How far the measurement of the output could be off at this tick.
pub fn jitter(tick: u64) -> f64 {
    spread(tick * (SENSORS as u64 + 1) + SENSORS as u64) * 0.4
}
/// What the machine makes of three readings. This is the world, and the graph has it too.
pub fn output(changed: bool, noisy: bool, [temperature, pressure, speed]: [f64; SENSORS], jitter: f64) -> f64 {
    let counts = if changed { [-1.0, -1.5, 3.0] } else { [2.0, -1.5, 0.0] };
    let exact = counts[0] * temperature + counts[1] * pressure + counts[2] * speed;
    if noisy { exact + jitter } else { exact }
}
/// The switches of a world, in the order the browser sends them.
pub const SWITCHES: usize = 2 + SENSORS;
impl World {
    pub fn switches(&self) -> [bool; SWITCHES] {
        [self.changed, self.noisy, self.off[0], self.off[1], self.off[2]]
    }
    pub fn of(on: [bool; SWITCHES]) -> Self {
        Self { changed: on[0], noisy: on[1], off: [on[2], on[3], on[4]] }
    }
    /// What the learner should have predicted.
    pub fn truth(&self, tick: u64) -> f64 {
        output(self.changed, self.noisy, readings(tick), jitter(tick))
    }
    /// What the learner gets to see of a sensor.
    pub fn seen(&self, tick: u64, sensor: usize) -> f64 {
        if self.off[sensor] { 0.0 } else { readings(tick)[sensor] }
    }
}
