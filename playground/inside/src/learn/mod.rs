//! The model learns while it reads: one more token at each tick, and one
//! operation of the graph that changes weights on uses for the next tick.
//! Knotrail's own example trained_learner, with the arithmetic of model.rs.
pub mod gradient;
pub mod plan;
pub mod reference;
pub mod rules;
pub mod texts;

use crate::{likely, model::Model, said};
use knotrail::{
    compute::{Evolution, Options, Session},
    ordered2::{Graph, Store},
};
use plan::{Part, Plan, Weights};
use rules::{lesson, Rules};
use std::{sync::Arc, time::Instant};

/// Attention in the graph looks back this many ticks, so a text has one token more at most.
/// Knotrail's example looks back 179, which is its first text. The second has 194 tokens.
pub const BACK: usize = 199;

/// One tick as the graph had it.
#[derive(Clone, Debug, PartialEq)]
pub struct Read {
    pub tick: u64,
    pub token: usize,
    /// How wrong the last tick was about this token, in nats, with what was learned by then. None at the first.
    pub loss: Option<f32>,
    /// The same for the model as it was trained.
    pub trained: Option<f32>,
    /// The weights that this tick ran on: the start, then attention and feed-forward of each layer.
    pub scales: Vec<f32>,
    /// The weight on what is recalled, once the learner has added that use.
    pub bonus: Option<f32>,
    /// The token that followed the last time this one came.
    pub recalled: Option<usize>,
    /// The learner adds the use of what is recalled for the next tick.
    pub starts: bool,
    /// The five tokens it now expects next, with the logarithm of how likely.
    pub top: Vec<(usize, f64)>,
}
/// What a call did.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Work {
    pub ran: usize,
    pub kept: usize,
    /// Graphs that were learned.
    pub graphs: usize,
    pub micros: u128,
}
pub struct Reader {
    pub model: Arc<Model>,
    pub plan: Plan,
    store: Store<'static>,
    evolution: Evolution<Rules>,
    /// The loss of the model as trained, at each tick.
    trained: Vec<Option<f32>>,
}
fn loss(scores: &[f32], token: usize) -> Result<f32, String> {
    Ok(gradient::error(scores, token)?.0 as f32)
}
impl Reader {
    pub fn new(model: Arc<Model>) -> Result<Self, String> {
        let plan = Plan { layers: model.shape().is_local.len(), back: BACK };
        let mut store = Store::new();
        let first = plan.first(&model, &Weights::trained(&plan)).map_err(said)?;
        let root = first.pin();
        first.admit(&mut store).map_err(said)?;
        let rules = Rules { model: model.clone(), plan };
        let evolution = Evolution::new(rules, &Graph::open(&store, root).map_err(said)?, Options::DEFAULT).map_err(said)?;
        Ok(Self { model, plan, store, evolution, trained: vec![] })
    }
    pub fn ticks(&self) -> u64 {
        self.evolution.session().ticks()
    }
    /// The scores of the model as trained at a tick: the row that the layers pass on, with no weight on it.
    /// Worked out beside the graph, from a result of the graph.
    fn frozen(&self, session: &Session<Rules>, tick: u64) -> Result<Vec<f32>, String> {
        let last = self.plan.part(self.plan.layers - 1, Part::FeedSum);
        let row = session.value(tick, last).ok_or("no last row")?;
        self.model.scores(&self.model.norm(2 * self.plan.layers, row)?)
    }
    fn seen(model: &Model, plan: &Plan, session: &Session<Rules>, tick: u64) -> Result<Read, String> {
        let value = |id| session.value(tick, id).ok_or(format!("no result of {id} at {tick}"));
        let width = model.shape().hidden;
        let lesson = value(plan.learner())?;
        let bonus = session.value(tick, plan.bonus());
        let recalled = value(plan.recall())?[0];
        Ok(Read {
            tick,
            token: value(Plan::TOKEN)?[0] as usize,
            loss: (lesson[lesson::LOSS] >= 0.0).then_some(lesson[lesson::LOSS]),
            trained: None,
            scales: value(plan.readout())?[width..].to_vec(),
            bonus: bonus.and_then(|bonus| bonus.get(1).copied()),
            recalled: (recalled >= 0.0).then_some(recalled as usize),
            starts: lesson[lesson::STARTS] == 1.0,
            top: likely(value(plan.scores())?),
        })
    }
    /// Read one more token, and learn from what had been expected.
    pub fn read(&mut self, token: usize) -> Result<(Read, Work), String> {
        let tick = self.ticks();
        if tick as usize > BACK {
            return Err(format!("the graph looks back {BACK} tokens, and the text is longer"));
        }
        if token >= self.model.shape().vocabulary {
            return Err(format!("no token {token}"));
        }
        let start = Instant::now();
        let evolved = self.evolution.observe(&mut self.store, [(Plan::TOKEN, vec![token as f32])]).map_err(said)?;
        let session = self.evolution.session();
        let work = Work {
            ran: evolved.trace.ran(),
            kept: evolved.trace.reused(),
            graphs: evolved.commits.len(),
            micros: start.elapsed().as_micros(),
        };
        let trained = match tick.checked_sub(1) {
            Some(last) => Some(loss(&self.frozen(session, last)?, token)?),
            None => None,
        };
        self.trained.push(trained);
        Ok((self.at(tick)?, work))
    }
    /// Any result of any tick.
    pub fn value(&self, tick: u64, id: knotrail::Id) -> Option<&Vec<f32>> {
        self.evolution.session().value(tick, id)
    }
    pub fn at(&self, tick: u64) -> Result<Read, String> {
        let mut read = Self::seen(&self.model, &self.plan, self.evolution.session(), tick)?;
        read.trained = self.trained.get(tick as usize).copied().flatten();
        Ok(read)
    }
    /// What if another token had come at an earlier tick? Knotrail changes that
    /// one observation, follows it through every later tick, learns every later
    /// graph again, lets us look, and takes all of it back.
    pub fn what_if(&mut self, from: u64, token: usize) -> Result<(Vec<Read>, Work), String> {
        if from >= self.ticks() {
            return Err("no such tick".into());
        }
        if token >= self.model.shape().vocabulary {
            return Err(format!("no token {token}"));
        }
        let ticks = self.ticks();
        let start = Instant::now();
        let (store, model, plan) = (&mut self.store, &self.model, &self.plan);
        self.evolution.probe(|probe| {
            let evolved = probe.intervene(store, from, Plan::TOKEN, Some(vec![token as f32])).map_err(said)?;
            let work = Work { ran: evolved.trace.ran(), kept: evolved.trace.reused(), graphs: evolved.commits.len(), micros: start.elapsed().as_micros() };
            let reads = (from..ticks).map(|tick| Self::seen(model, plan, probe.session(), tick)).collect::<Result<_, _>>()?;
            Ok((reads, work))
        })
    }
}
