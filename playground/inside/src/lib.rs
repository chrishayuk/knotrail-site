//! TinyStories 1M as a graph: one operation for each step of the model at each
//! position of the text. The graph is the one that Knotrail's own qualification
//! builds for LARQL (qualify/larql). The arithmetic is in model.rs.
pub mod learn;
pub mod model;
pub mod program;
mod web;
pub mod weights;

use knotrail::{
    compute::{Dependence, Outcome, Session},
    ordered2::{commit, Edit, Graph, Store},
    Id, Pin,
};
use model::Model;
use program::{options, Part, Plan, Program};
use std::{collections::BTreeSet, sync::Arc, time::Instant};

/// Ids are laid out for this many positions, so that a text can grow.
pub const MOST: usize = 64;
const PER_LAYER: usize = 8;

pub(crate) fn said(e: impl std::fmt::Debug) -> String {
    format!("{e:?}")
}
pub struct Step {
    pub ran: usize,
    pub reused: usize,
    pub examined: u64,
    pub micros: u128,
    pub events: Vec<(Id, u8)>,
}
pub struct Story {
    pub model: Arc<Model>,
    pub plan: Plan,
    store: Store<'static>,
    root: Pin,
    session: Session<Program>,
    pub tokens: Vec<usize>,
    swapped: BTreeSet<Id>,
}
fn code(outcome: Outcome) -> u8 {
    match outcome {
        Outcome::Ran(_) => 1,
        Outcome::SameCause(_) => 2,
        Outcome::NewProvenance(_) => 3,
        Outcome::Unread(_) => 4,
        Outcome::Remembered(_) => 5,
        Outcome::Recalled(_) => 6,
        Outcome::Replaced(_) => 7,
        Outcome::Suspended(_) => 8,
        _ => 0,
    }
}
fn owner(edit: &Edit) -> Option<Id> {
    match edit {
        Edit::PutNode(id, _) | Edit::SetRow(id, _) => Some(*id),
        _ => None,
    }
}
impl Story {
    fn stride(&self) -> usize {
        4 + PER_LAYER * self.plan.layers
    }
    /// The graph for some tokens: what Plan::declare gives, except that the
    /// scores read the last position that there is.
    fn declared(plan: &Plan, model: &Model, tokens: &[usize]) -> Result<Vec<Edit>, String> {
        let mut edits = plan.declare(model, tokens).map_err(said)?;
        edits.pop();
        let last = plan.last_norm(tokens.len() - 1);
        edits.push(plan.reads(plan.scores(), &[last]).map_err(said)?);
        Ok(edits)
    }
    pub fn new(model: Arc<Model>, tokens: &[usize], early: bool) -> Result<(Self, Step), String> {
        if tokens.is_empty() || tokens.len() > MOST {
            return Err(format!("between 1 and {MOST} tokens"));
        }
        let plan = Plan { layers: model.shape().is_local.len(), positions: MOST };
        let edits = Self::declared(&plan, &model, tokens)?;
        let mut store = Store::new();
        let root = commit(&store, &[], &edits).map_err(said)?.admit(&mut store).map_err(said)?;
        let start = Instant::now();
        let graph = Graph::open(&store, root).map_err(said)?;
        let program = Program { model: model.clone(), dependence: Dependence::Value };
        let mut session = Session::new(program, &graph, options()).map_err(said)?;
        let trace = session.observe(&graph, []).map_err(said)?;
        if early {
            session.skip_provenance(&graph).map_err(said)?;
        }
        let step = Step {
            ran: trace.ran(),
            reused: trace.reused(),
            examined: session.spent().logical.operations,
            micros: start.elapsed().as_micros(),
            events: trace.events().map(|(_, id, o)| (id, code(o))).collect(),
        };
        let story = Self { model, plan, store, root, session, tokens: tokens.to_vec(), swapped: BTreeSet::new() };
        Ok((story, step))
    }
    fn revise(&mut self, edits: &[Edit]) -> Result<Step, String> {
        let start = Instant::now();
        let root = commit(&self.store, &[self.root], edits).map_err(said)?.admit(&mut self.store).map_err(said)?;
        let graph = Graph::open(&self.store, root).map_err(said)?;
        let trace = self.session.revise(&graph).map_err(said)?;
        self.root = root;
        Ok(self.step(&trace, start))
    }
    fn step(&self, trace: &knotrail::compute::Trace, start: Instant) -> Step {
        Step {
            ran: trace.ran(),
            reused: trace.reused(),
            examined: self.session.spent().logical.operations,
            micros: start.elapsed().as_micros(),
            events: trace.events().map(|(_, id, o)| (id, code(o))).collect(),
        }
    }
    /// Another token at a position that there is.
    pub fn change(&mut self, position: usize, token: usize) -> Result<Step, String> {
        if position >= self.tokens.len() {
            return Err("no such position".into());
        }
        let edit = program::put(self.plan.token(position), program::TOKEN, token).map_err(said)?;
        let step = self.revise(&[edit])?;
        self.tokens[position] = token;
        Ok(step)
    }
    /// One more position.
    pub fn append(&mut self, token: usize) -> Result<Step, String> {
        if self.tokens.len() >= MOST {
            return Err(format!("no more than {MOST} tokens"));
        }
        let mut tokens = self.tokens.clone();
        tokens.push(token);
        let from = self.plan.token(self.tokens.len());
        let all = Self::declared(&self.plan, &self.model, &tokens)?;
        let new: Vec<Edit> = all.into_iter().filter(|e| owner(e).is_some_and(|id| id >= from)).collect();
        let step = self.revise(&new)?;
        self.tokens = tokens;
        Ok(step)
    }
    /// The two operands of an addition, as declared.
    fn operands(&self, id: Id) -> Option<[Id; 2]> {
        let (position, offset) = ((id as usize - 1) / self.stride(), (id as usize - 1) % self.stride());
        if position >= self.tokens.len() {
            return None;
        }
        let plan = &self.plan;
        if offset == 2 {
            return Some([plan.token(position), plan.place(position)]);
        }
        let (layer, part) = (offset.checked_sub(3)? / PER_LAYER, (offset - 3) % PER_LAYER);
        if layer >= plan.layers {
            return None;
        }
        match part {
            4 => Some([plan.input_of(layer, position), plan.part(layer, position, Part::Attention)]),
            7 => Some([plan.part(layer, position, Part::AttentionSum), plan.part(layer, position, Part::Feed)]),
            _ => None,
        }
    }
    /// Exchange the operands of an addition, or put them back.
    pub fn exchange(&mut self, id: Id) -> Result<Step, String> {
        let [a, b] = self.operands(id).ok_or("not an addition")?;
        let targets = if self.swapped.contains(&id) { [a, b] } else { [b, a] };
        let step = self.revise(&[self.plan.reads(id, &targets).map_err(said)?])?;
        if !self.swapped.remove(&id) {
            self.swapped.insert(id);
        }
        Ok(step)
    }
    /// Put zeros in place of a result, or give it back to its operation.
    pub fn replace(&mut self, id: Id, zero: bool) -> Result<Step, String> {
        let start = Instant::now();
        let graph = Graph::open(&self.store, self.root).map_err(said)?;
        let value = zero.then(|| vec![0.0f32; self.model.shape().hidden]);
        let trace = self.session.intervene(&graph, 0, id, value).map_err(said)?;
        Ok(self.step(&trace, start))
    }
    pub fn value(&self, id: Id) -> Option<&Vec<f32>> {
        self.session.value(0, id)
    }
    pub fn scores(&self) -> Option<&Vec<f32>> {
        self.value(self.plan.scores())
    }
    /// Every operation: id, kind, layer, position and what it reads.
    pub fn graph(&self) -> Result<String, String> {
        const KINDS: [&str; 8] = ["Norm", "Key", "Value", "Attention", "Add", "Norm", "Feed", "Add"];
        let edits = Self::declared(&self.plan, &self.model, &self.tokens)?;
        let mut out = vec![];
        for edit in &edits {
            let Edit::SetRow(id, uses) = edit else { continue };
            let (position, offset) = ((*id as usize - 1) / self.stride(), (*id as usize - 1) % self.stride());
            let (kind, layer) = match offset {
                _ if *id == self.plan.scores() => ("Scores", -1),
                2 => ("Add", -1),
                o if o == 3 + PER_LAYER * self.plan.layers => ("Norm", -1),
                o => (KINDS[(o - 3) % PER_LAYER], ((o - 3) / PER_LAYER) as i64),
            };
            let reads: Vec<String> = uses.iter().map(|u| u.target.to_string()).collect();
            out.push(format!("[{id},\"{kind}\",{layer},{position},[{}]]", reads.join(",")));
        }
        for (position, token) in self.tokens.iter().enumerate() {
            out.push(format!("[{},\"Token\",-1,{position},[],{token}]", self.plan.token(position)));
            out.push(format!("[{},\"Place\",-1,{position},[]]", self.plan.place(position)));
        }
        Ok(format!("[{}]", out.join(",")))
    }
}
/// The five highest log-probabilities, as qualify/larql prints them.
pub fn likely(scores: &[f32]) -> Vec<(usize, f64)> {
    let most = scores.iter().copied().fold(f32::MIN, f32::max);
    let total: f64 = scores.iter().map(|s| f64::from(s - most).exp()).sum();
    let mut ranked: Vec<_> = scores.iter().enumerate().collect();
    ranked.sort_unstable_by(|a, b| b.1.total_cmp(a.1));
    ranked[..5].iter().map(|(token, score)| (*token, f64::from(**score - most) - total.ln())).collect()
}
/// All bits of some numbers in one.
pub fn digest(row: &[f32]) -> u64 {
    row.iter().flat_map(|n| n.to_bits().to_le_bytes()).fold(0xcbf2_9ce4_8422_2325, |h, b| (h ^ u64::from(b)).wrapping_mul(0x100_0000_01b3))
}
