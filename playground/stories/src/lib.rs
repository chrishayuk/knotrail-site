//! A small language model as a graph: the words, sixteen parts in a row and the
//! guess. Knotrail decides which of them run again after a change.
pub mod model;
mod web;

use knotrail::{
    compute::{Call, Options, Operations, Outcome, Refusal, Session},
    ordered2::{commit, Body, Edit, EdgeDecl, Graph, Store, Value},
    pin, Error as GraphError, Id, Pin,
};
use model::{Model, PLACES, TOKENS};
use std::sync::Arc;

pub const PARTS: usize = 16;
const WORDS: Id = 1;
const GUESS: Id = PARTS as Id + 2;
const TEXT: &str = "text";
const PART: &str = "part";
const OFF: &str = "off";
const LIMITS: Options = Options { operations: 10_000, workers: 1, remembered: 1 << 25, ..Options::DEFAULT };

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
struct Reading(Arc<Model>);
impl Operations for Reading {
    type Value = Arc<[f32]>;
    type Error = &'static str;
    fn version(&self) -> Pin {
        pin(b"knotrail.org stories 1")
    }
    fn identity(&self, rows: &Self::Value) -> Pin {
        pin(&rows.iter().flat_map(|v| v.to_le_bytes()).collect::<Vec<_>>())
    }
    fn size(&self, rows: &Self::Value) -> usize {
        size_of_val(&**rows)
    }
    fn run(&self, call: Call<'_, Self::Value>) -> Result<Self::Value, &'static str> {
        let record = call.node.record;
        if let Some(Value::Bytes(text)) = record.get(TEXT) {
            let tokens: Vec<usize> = text.chunks_exact(2).map(|b| usize::from(u16::from_le_bytes([b[0], b[1]]))).collect();
            return Ok(self.0.begin(&tokens).into());
        }
        let rows = call.inputs.iter().find_map(|i| i.value()).ok_or("nothing to read")?;
        Ok(match (record.get(PART), record.get(OFF)) {
            (Some(Value::Uint(_)), Some(Value::Bool(true))) => rows.clone(),
            (Some(Value::Uint(part)), _) => self.0.part(part as usize, rows).into(),
            _ => self.0.guess(rows).into_iter().flat_map(|(token, chance)| [token as f32, chance]).collect(),
        })
    }
}
fn words(tokens: &[usize]) -> Result<Body, Stop> {
    if tokens.is_empty() || tokens.len() > PLACES || tokens.iter().any(|t| *t >= TOKENS) {
        return Err(Stop("between 1 and 128 known words".into()));
    }
    let text: Vec<u8> = tokens.iter().flat_map(|t| (*t as u16).to_le_bytes()).collect();
    Ok(Body::new("Words", 1, &[(TEXT, Value::Bytes(&text))])?)
}
fn part(at: usize, off: bool) -> Result<Body, GraphError> {
    Body::new("Part", 1, &[(OFF, Value::Bool(off)), (PART, Value::Uint(at as u64))])
}
pub struct Story {
    pub model: Arc<Model>,
    store: Store<'static>,
    root: Pin,
    session: Session<Reading>,
    now: (Vec<usize>, [bool; PARTS]),
    /// What ran in the last call: 0 for the words, 1 to 16 for the parts and
    /// 17 for the guess.
    pub ran: Vec<usize>,
    /// Results it looked at and did not have to work out.
    pub kept: usize,
}
impl Story {
    pub fn new(model: Arc<Model>, tokens: &[usize]) -> Result<Self, Stop> {
        let mut edits = vec![Edit::PutNode(WORDS, words(tokens)?)];
        for at in 0..PARTS {
            edits.push(Edit::PutNode(at as Id + 2, part(at, false)?));
        }
        edits.push(Edit::PutNode(GUESS, Body::new("Guess", 1, &[])?));
        for id in 2..=GUESS {
            let reads = EdgeDecl { id: 100 + id, target: id - 1, port: 0, weight: 1.0, body: Body::new("READS", 1, &[])? };
            edits.push(Edit::SetRow(id, vec![reads]));
        }
        let mut store = Store::new();
        let root = commit(&store, &[], &edits)?.admit(&mut store)?;
        let graph = Graph::open(&store, root)?;
        let mut session = Session::new(Reading(model.clone()), &graph, LIMITS).map_err(|e| Stop(format!("{e:?}")))?;
        session.observe(&graph, [])?;
        Ok(Self { model, store, root, session, now: (tokens.to_vec(), [false; PARTS]), ran: (0..=PARTS + 1).collect(), kept: 0 })
    }
    pub fn set(&mut self, tokens: &[usize], off: [bool; PARTS]) -> Result<(), Stop> {
        (self.ran, self.kept) = (vec![], 0);
        let mut edits = vec![];
        if tokens != self.now.0 {
            edits.push(Edit::PutNode(WORDS, words(tokens)?));
        }
        for at in (0..PARTS).filter(|at| off[*at] != self.now.1[*at]) {
            edits.push(Edit::PutNode(at as Id + 2, part(at, off[at])?));
        }
        if edits.is_empty() {
            return Ok(());
        }
        let root = commit(&self.store, &[self.root], &edits)?.admit(&mut self.store)?;
        let trace = self.session.revise(&Graph::open(&self.store, root)?)?;
        self.kept = trace.reused();
        self.ran = trace.events().filter(|(.., what)| matches!(what, Outcome::Ran(_))).map(|(_, id, _)| id as usize - 1).collect();
        (self.root, self.now) = (root, (tokens.to_vec(), off));
        Ok(())
    }
    pub fn guesses(&self) -> Vec<(usize, f32)> {
        let guess = self.session.value(0, GUESS).map_or(&[][..], |v| v);
        guess.chunks_exact(2).map(|g| (g[0] as usize, g[1])).collect()
    }
}
