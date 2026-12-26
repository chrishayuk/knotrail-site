//! The arithmetic of TinyStories 1M, a GPT-Neo model of eight layers. Nothing
//! here knows about Knotrail. scripts/tinystories.py writes the file it reads.
pub const TOKENS: usize = 50_257;
pub const PLACES: usize = 128;
pub const WIDTH: usize = 64;
const HEADS: usize = 16;
const INNER: usize = 4 * WIDTH;

struct Norm {
    scale: Vec<f32>,
    shift: Vec<f32>,
}
struct Layer {
    before: Norm,
    query: Vec<f32>,
    key: Vec<f32>,
    value: Vec<f32>,
    out: Vec<f32>,
    out_shift: Vec<f32>,
    after: Norm,
    up: Vec<f32>,
    up_shift: Vec<f32>,
    down: Vec<f32>,
    down_shift: Vec<f32>,
}
pub struct Model {
    vectors: Vec<i8>,
    scales: Vec<f32>,
    places: Vec<f32>,
    layers: Vec<Layer>,
    last: Norm,
    words: Vec<String>,
}
struct Reader<'a>(&'a [u8]);
impl<'a> Reader<'a> {
    fn take(&mut self, n: usize) -> Option<&'a [u8]> {
        let (head, rest) = self.0.split_at_checked(n)?;
        self.0 = rest;
        Some(head)
    }
    fn halves(&mut self, n: usize) -> Option<Vec<f32>> {
        Some(self.take(2 * n)?.chunks_exact(2).map(|b| half(u16::from_le_bytes([b[0], b[1]]))).collect())
    }
    fn norm(&mut self) -> Option<Norm> {
        Some(Norm { scale: self.halves(WIDTH)?, shift: self.halves(WIDTH)? })
    }
}
fn half(bits: u16) -> f32 {
    let sign = if bits >> 15 == 1 { -1.0 } else { 1.0 };
    let (power, rest) = (i32::from(bits >> 10 & 31), f32::from(bits & 1023));
    sign * if power == 0 { rest * 2f32.powi(-24) } else { (1024.0 + rest) * 2f32.powi(power - 25) }
}
impl Norm {
    fn apply(&self, x: &[f32]) -> Vec<f32> {
        let n = x.len() as f32;
        let mean = x.iter().sum::<f32>() / n;
        let spread = (x.iter().map(|v| (v - mean).powi(2)).sum::<f32>() / n + 1e-5).sqrt();
        x.iter().zip(&self.scale).zip(&self.shift).map(|((v, a), b)| (v - mean) / spread * a + b).collect()
    }
}
fn dot(a: &[f32], b: &[f32]) -> f32 {
    a.iter().zip(b).map(|(a, b)| a * b).sum()
}
/// One row of weights for each number that comes out.
fn times(weights: &[f32], x: &[f32]) -> Vec<f32> {
    weights.chunks_exact(x.len()).map(|row| dot(row, x)).collect()
}
fn softmax(x: &mut [f32]) {
    let top = x.iter().copied().fold(f32::MIN, f32::max);
    x.iter_mut().for_each(|v| *v = (*v - top).exp());
    let sum: f32 = x.iter().sum();
    x.iter_mut().for_each(|v| *v /= sum);
}
impl Model {
    pub fn read(bytes: &[u8]) -> Option<Self> {
        let mut from = Reader(bytes);
        let vectors = from.take(TOKENS * WIDTH)?.iter().map(|b| *b as i8).collect();
        let scales = from.take(4 * TOKENS)?.chunks_exact(4).map(|b| f32::from_le_bytes([b[0], b[1], b[2], b[3]])).collect();
        let places = from.halves(PLACES * WIDTH)?;
        let mut layers = vec![];
        for _ in 0..8 {
            layers.push(Layer {
                before: from.norm()?,
                query: from.halves(WIDTH * WIDTH)?,
                key: from.halves(WIDTH * WIDTH)?,
                value: from.halves(WIDTH * WIDTH)?,
                out: from.halves(WIDTH * WIDTH)?,
                out_shift: from.halves(WIDTH)?,
                after: from.norm()?,
                up: from.halves(INNER * WIDTH)?,
                up_shift: from.halves(INNER)?,
                down: from.halves(WIDTH * INNER)?,
                down_shift: from.halves(WIDTH)?,
            });
        }
        let last = from.norm()?;
        let mut words = vec![];
        for _ in 0..TOKENS {
            let n = usize::from(from.take(1)?[0]);
            words.push(String::from_utf8_lossy(from.take(n)?).into_owned());
        }
        from.0.is_empty().then_some(Self { vectors, scales, places, layers, last, words })
    }
    pub fn word(&self, token: usize) -> &str {
        self.words.get(token).map_or("", |w| w)
    }
    /// A row of numbers for each word.
    pub fn begin(&self, tokens: &[usize]) -> Vec<f32> {
        let mut rows = vec![];
        for (place, &token) in tokens.iter().enumerate() {
            let vector = &self.vectors[token * WIDTH..][..WIDTH];
            let place = &self.places[place * WIDTH..][..WIDTH];
            rows.extend(vector.iter().zip(place).map(|(v, p)| f32::from(*v) * self.scales[token] + p));
        }
        rows
    }
    /// Parts count from 0. Even ones look back at earlier words, odd ones work
    /// on each word alone. Both add what they find to the rows.
    pub fn part(&self, part: usize, rows: &[f32]) -> Vec<f32> {
        let layer = &self.layers[part / 2];
        let mut next = rows.to_vec();
        if part % 2 == 1 {
            for row in next.chunks_exact_mut(WIDTH) {
                let mut inner = times(&layer.up, &layer.after.apply(row));
                for (v, b) in inner.iter_mut().zip(&layer.up_shift) {
                    let x = *v + b;
                    *v = 0.5 * x * (1.0 + ((2.0 / std::f32::consts::PI).sqrt() * (x + 0.044715 * x * x * x)).tanh());
                }
                for ((v, add), b) in row.iter_mut().zip(times(&layer.down, &inner)).zip(&layer.down_shift) {
                    *v += add + b;
                }
            }
            return next;
        }
        let each = WIDTH / HEADS;
        let (mut keys, mut values) = (vec![], vec![]);
        for row in next.chunks_exact_mut(WIDTH) {
            let x = layer.before.apply(row);
            keys.push(times(&layer.key, &x));
            values.push(times(&layer.value, &x));
            let query = times(&layer.query, &x);
            let mut found = [0.0; WIDTH];
            for head in 0..HEADS {
                let of = head * each..(head + 1) * each;
                let mut share: Vec<f32> = keys.iter().map(|k| dot(&k[of.clone()], &query[of.clone()])).collect();
                softmax(&mut share);
                for (share, value) in share.iter().zip(&values) {
                    for i in of.clone() {
                        found[i] += share * value[i];
                    }
                }
            }
            for ((v, add), b) in row.iter_mut().zip(times(&layer.out, &found)).zip(&layer.out_shift) {
                *v += add + b;
            }
        }
        next
    }
    /// The five likeliest next words and how likely each one is.
    pub fn guess(&self, rows: &[f32]) -> Vec<(usize, f32)> {
        let x = self.last.apply(&rows[rows.len() - WIDTH..]);
        let mut chance: Vec<f32> = (self.vectors.chunks_exact(WIDTH).zip(&self.scales))
            .map(|(row, scale)| row.iter().zip(&x).map(|(a, b)| f32::from(*a) * b).sum::<f32>() * scale)
            .collect();
        softmax(&mut chance);
        let mut order: Vec<usize> = (0..TOKENS).collect();
        let (top, ..) = order.select_nth_unstable_by(5, |a, b| chance[*b].total_cmp(&chance[*a]));
        top.sort_by(|a, b| chance[*b].total_cmp(&chance[*a]));
        top.iter().map(|&t| (t, chance[t])).collect()
    }
}
