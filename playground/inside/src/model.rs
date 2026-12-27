//! The same interface as qualify/larql/src/model.rs, but the arithmetic is
//! written out here instead of being LARQL's. It is a transcription of LARQL's
//! ReferenceBackend (plain loops, no BLAS) at rev 927d696: kernels.rs (matvec,
//! norm, activate, softmax) and reference/ops.rs (attend_position_tapped).
use crate::weights::{Layer, Norm, Shape, Weights};
use knotrail::{pin, Pin};

pub type Answer = Result<Vec<f32>, String>;
const NAMED: &str = "transcribed from LARQL 927d6969524f7bcfad373ce66fe81fd5a05c918e reference 1";

pub struct Model {
    weights: Weights,
    version: Pin,
}
fn matvec(weight: &[f32], out_dim: usize, in_dim: usize, x: &[f32]) -> Vec<f32> {
    assert_eq!(weight.len(), out_dim * in_dim);
    assert_eq!(x.len(), in_dim);
    let mut y = vec![0.0f32; out_dim];
    for (o, y_o) in y.iter_mut().enumerate() {
        let row = &weight[o * in_dim..(o + 1) * in_dim];
        let mut acc = 0.0f32;
        for (w, v) in row.iter().zip(x) {
            acc += w * v;
        }
        *y_o = acc;
    }
    y
}
fn add_in_place(x: &mut [f32], b: &[f32]) {
    for (x, b) in x.iter_mut().zip(b) {
        *x += b;
    }
}
fn softmax(scores: &mut [f32]) {
    let max = scores.iter().copied().fold(f32::NEG_INFINITY, f32::max);
    let mut sum = 0.0f32;
    for s in scores.iter_mut() {
        *s = (*s - max).exp();
        sum += *s;
    }
    for s in scores.iter_mut() {
        *s /= sum;
    }
}
fn gelu_tanh(x: f32) -> f32 {
    const SQRT_2_OVER_PI: f32 = 0.797_884_6;
    const CUBIC: f32 = 0.044_715;
    0.5 * x * (1.0 + (SQRT_2_OVER_PI * (x + CUBIC * x * x * x)).tanh())
}
impl Model {
    pub fn new(weights: Weights, bytes: &[u8]) -> Self {
        let version = pin(&[&pin(bytes)[..], NAMED.as_bytes()].concat());
        Self { weights, version }
    }
    pub fn version(&self) -> Pin {
        self.version
    }
    /// A row for each token, one after the other. Only a learner needs this.
    pub fn table(&self) -> &[f32] {
        &self.weights.tokens
    }
    /// What the last norm multiplies with. Only a learner needs this.
    pub fn last_gain(&self) -> &[f32] {
        &self.weights.last_norm.gain
    }
    pub fn shape(&self) -> &Shape {
        &self.weights.shape
    }
    fn embed(table: &[f32], hidden: usize, at: usize) -> Vec<f32> {
        table[at * hidden..(at + 1) * hidden].to_vec()
    }
    pub fn token(&self, token: usize) -> Answer {
        let shape = self.shape();
        if token >= shape.vocabulary {
            return Err(format!("no token {token}"));
        }
        Ok(Self::embed(&self.weights.tokens, shape.hidden, token))
    }
    pub fn place(&self, position: usize) -> Answer {
        let shape = self.shape();
        if position >= shape.positions {
            return Err(format!("no position {position}"));
        }
        Ok(Self::embed(&self.weights.places, shape.hidden, position))
    }
    pub fn add(&self, rows: &[&[f32]]) -> Answer {
        let (first, others) = rows.split_first().ok_or("nothing to add")?;
        let mut sum = first.to_vec();
        for row in others {
            if row.len() != sum.len() {
                return Err("rows of different widths".into());
            }
            add_in_place(&mut sum, row);
        }
        Ok(sum)
    }
    pub fn scale(&self, row: &[f32], by: f32) -> Vec<f32> {
        row.iter().map(|v| v * by).collect()
    }
    pub fn subtract(&self, rows: [&[f32]; 2]) -> Answer {
        self.add(&[rows[0], &self.scale(rows[1], -1.0)])
    }
    fn normed(&self, norm: &Norm, x: &[f32]) -> Vec<f32> {
        let eps = self.shape().epsilon;
        let mean: f64 = x.iter().map(|v| *v as f64).sum::<f64>() / x.len() as f64;
        let var: f64 = x
            .iter()
            .map(|v| {
                let d = *v as f64 - mean;
                d * d
            })
            .sum::<f64>()
            / x.len() as f64;
        let inv = 1.0 / (var + eps).sqrt();
        let mut out: Vec<f32> = x
            .iter()
            .enumerate()
            .map(|(i, v)| (((*v as f64 - mean) * inv) as f32) * (norm.gain[i] + 0.0))
            .collect();
        add_in_place(&mut out, &norm.bias);
        out
    }
    pub fn norm(&self, at: usize, x: &[f32]) -> Answer {
        let layers = self.weights.layers.iter().flat_map(|layer| &layer.norms);
        let mut norms = layers.chain([&self.weights.last_norm]);
        let norm = norms.nth(at).ok_or(format!("no norm {at}"))?;
        self.is_wide(x)?;
        Ok(self.normed(norm, x))
    }
    fn is_wide(&self, x: &[f32]) -> Result<(), String> {
        let is_wide = x.len() == self.shape().hidden;
        is_wide.then_some(()).ok_or("a row of another width".into())
    }
    fn layer(&self, layer: usize) -> Result<&Layer, String> {
        self.weights.layers.get(layer).ok_or(format!("no layer {layer}"))
    }
    fn project(&self, weight: &[f32], x: &[f32]) -> Answer {
        self.is_wide(x)?;
        let hidden = self.shape().hidden;
        Ok(matvec(weight, hidden, hidden, x))
    }
    pub fn key(&self, layer: usize, x: &[f32]) -> Answer {
        self.project(&self.layer(layer)?.key, x)
    }
    pub fn value(&self, layer: usize, x: &[f32]) -> Answer {
        self.project(&self.layer(layer)?.value, x)
    }
    /// The first earlier position that a position can see. LARQL's sliding
    /// span keeps the last `window` positions, the current one included.
    pub fn sees_from(&self, layer: usize, position: usize) -> usize {
        match self.shape().is_local[layer] {
            true => (position + 1).saturating_sub(self.shape().window),
            false => 0,
        }
    }
    pub fn attention(
        &self,
        layer: usize,
        [base, position]: [usize; 2],
        x: Vec<f32>,
        keys: &[&[f32]],
        values: &[&[f32]],
    ) -> Answer {
        self.is_wide(&x)?;
        let weights = self.layer(layer)?;
        let Shape { hidden, heads, .. } = *self.shape();
        if keys.len() != values.len() || base + keys.len() != position {
            return Err("other sources than this position has".into());
        }
        let head_dim = hidden / heads;
        let q = matvec(&weights.query, hidden, hidden, &x);
        let k = matvec(&weights.key, hidden, hidden, &x);
        let v = matvec(&weights.value, hidden, hidden, &x);
        let start = self.sees_from(layer, position);
        let key_of = |p: usize| if p == position { &k[..] } else { keys[p - base] };
        let value_of = |p: usize| if p == position { &v[..] } else { values[p - base] };
        let mut concat = vec![0.0f32; hidden];
        for head in 0..heads {
            let span = head * head_dim..(head + 1) * head_dim;
            let q_slice = &q[span.clone()];
            let mut scores: Vec<f32> = (start..=position)
                .map(|p| {
                    let mut dot = 0.0f32;
                    for (a, b) in q_slice.iter().zip(&key_of(p)[span.clone()]) {
                        dot += a * b;
                    }
                    dot * 1.0f32
                })
                .collect();
            softmax(&mut scores);
            let head_out = &mut concat[span.clone()];
            for (offset, p) in (start..=position).enumerate() {
                let weight = scores[offset];
                for (acc, v) in head_out.iter_mut().zip(&value_of(p)[span.clone()]) {
                    *acc += weight * v;
                }
            }
        }
        let mut out = matvec(&weights.out, hidden, hidden, &concat);
        add_in_place(&mut out, &weights.out_bias);
        Ok(out)
    }
    pub fn feed(&self, layer: usize, x: &[f32]) -> Answer {
        self.is_wide(x)?;
        let weights = self.layer(layer)?;
        let (hidden, inner) = (self.shape().hidden, self.shape().inner);
        let mut up = matvec(&weights.up, inner, hidden, x);
        add_in_place(&mut up, &weights.up_bias);
        let inner_row: Vec<f32> = up.iter().map(|u| gelu_tanh(*u)).collect();
        let mut out = matvec(&weights.down, hidden, inner, &inner_row);
        add_in_place(&mut out, &weights.down_bias);
        Ok(out)
    }
    pub fn scores(&self, x: &[f32]) -> Answer {
        self.is_wide(x)?;
        let Shape { hidden, vocabulary, .. } = *self.shape();
        Ok(matvec(&self.weights.tokens, vocabulary, hidden, x))
    }
}
