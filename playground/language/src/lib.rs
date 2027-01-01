//! A learned grammar as a graph. It follows `examples/aq_execute.rs` of ORGANISE: a rule that
//! has lost its evidence is pending, and so is every complete answer that rests on it.
use knotrail::{
    compute::{Call, Operations, Options, Session},
    ordered2::{commit, Body, EdgeDecl, Edit, Graph, Store, Value},
    pin, Id, Pin,
};
use serde::Deserialize;
use serde_json::Value as Json;
use std::collections::BTreeSet;

mod web;

/// What it is, what it holds and what it reads, by number from 1.
#[derive(Deserialize)]
pub struct Node(pub String, pub String, pub Vec<Id>);
#[derive(Deserialize)]
pub struct Plan {
    pub nodes: Vec<Node>,
    /// One for each question: all the ways to say it.
    pub roots: Vec<Id>,
}

pub struct Generate;
/// Every sentence, or nothing yet.
type Answers = Option<Vec<String>>;
impl Operations for Generate {
    type Value = Answers;
    type Error = ();
    fn version(&self) -> Pin {
        pin(b"organise/acquire-q/generate/v1")
    }
    fn identity(&self, x: &Answers) -> Pin {
        pin(&serde_json::to_vec(x).unwrap())
    }
    fn run(&self, c: Call<'_, Answers>) -> Result<Answers, ()> {
        let mut args = vec![];
        for input in c.inputs.iter() {
            match input.value().ok_or(())? {
                None => return Ok(None),
                Some(v) => args.push(v),
            }
        }
        let mut values = vec![];
        match c.node.record.label {
            "Pending" => return Ok(None),
            "Frame" | "Word" => match c.node.record.get("content") {
                Some(Value::Bytes(b)) => values.push(String::from_utf8(b.to_vec()).map_err(|_| ())?),
                _ => return Err(()),
            },
            "All" => args.iter().for_each(|a| values.extend_from_slice(a)),
            "Bind" => {
                let [frame, first, second] = args[..] else { return Err(()) };
                let pattern: Vec<Json> = serde_json::from_str(&frame[0]).map_err(|_| ())?;
                for left in first {
                    for right in second {
                        let words: Option<Vec<&str>> = pattern.iter().map(|part| match part.as_u64() {
                            Some(0) => Some(left.as_str()),
                            Some(1) => Some(right.as_str()),
                            _ => part.as_str(),
                        }).collect();
                        values.push(words.ok_or(())?.join(" "));
                    }
                }
            }
            _ => return Err(()),
        }
        values.sort_unstable();
        values.dedup();
        Ok(Some(values))
    }
}

pub struct Language {
    plan: Plan,
    store: Store<'static>,
    session: Session<Generate>,
    waiting: BTreeSet<Id>,
}
/// How much Knotrail looked at for a change, and how many sentences each question has now.
pub struct Reply {
    pub looked: usize,
    pub answers: Vec<Option<usize>>,
}
fn body(id: Id, n: &Node) -> Result<Edit, String> {
    // The text goes into the graph as it is. Rules are told apart by it.
    Ok(Edit::PutNode(id, Body::new(&n.0, id, &[("content", Value::Bytes(n.1.as_bytes()))]).map_err(|e| format!("{e:?}"))?))
}
fn cold(graph: &Graph<'_>) -> Result<Session<Generate>, String> {
    let mut session = Session::new(Generate, graph, Options::DEFAULT).map_err(|e| format!("{e:?}"))?;
    session.observe(graph, []).map_err(|e| format!("{e:?}"))?;
    Ok(session)
}
impl Language {
    pub fn open(plan: Plan) -> Result<Self, String> {
        let mut edits = vec![];
        for (j, node) in plan.nodes.iter().enumerate() {
            let id = 1 + j as Id;
            edits.push(body(id, node)?);
            if node.2.iter().any(|&target| target == 0 || target >= id) {
                return Err(format!("node {id} reads what comes after it"));
            }
            if !node.2.is_empty() {
                let row: Result<Vec<_>, String> = node.2.iter().enumerate().map(|(k, &target)| Ok(EdgeDecl {
                    id: id * 100 + 1 + k as Id,
                    target,
                    port: 0,
                    weight: 1.,
                    body: Body::new("Read", target, &[]).map_err(|e| format!("{e:?}"))?,
                })).collect();
                edits.push(Edit::SetRow(id, row?));
            }
        }
        let mut store = Store::new();
        let head = commit(&store, &[], &edits).map_err(|e| format!("{e:?}"))?.admit(&mut store).map_err(|e| format!("{e:?}"))?;
        let session = cold(&Graph::open(&store, head).map_err(|e| format!("{e:?}"))?)?;
        Ok(Self { plan, store, session, waiting: BTreeSet::new() })
    }
    /// Let exactly these rules wait for evidence, and give every other one back.
    pub fn without(&mut self, rules: BTreeSet<Id>) -> Result<Reply, String> {
        let mut edits = vec![];
        for &id in self.waiting.symmetric_difference(&rules) {
            let node = self.plan.nodes.get((id as usize).wrapping_sub(1)).filter(|n| n.0 == "Frame").ok_or("no such rule")?;
            edits.push(if rules.contains(&id) { Edit::PutNode(id, Body::new("Pending", id, &[]).map_err(|e| format!("{e:?}"))?) } else { body(id, node)? });
        }
        let mut looked = 0;
        if !edits.is_empty() {
            let head = commit(&self.store, &[self.session.revision()], &edits).map_err(|e| format!("{e:?}"))?.admit(&mut self.store).map_err(|e| format!("{e:?}"))?;
            let graph = Graph::open(&self.store, head).map_err(|e| format!("{e:?}"))?;
            looked = self.session.revise(&graph).map_err(|e| format!("{e:?}"))?.events().count();
            self.waiting = rules;
        }
        Ok(Reply { looked, answers: self.plan.roots.iter().map(|&r| self.answer(r).map(|a| a.len())).collect() })
    }
    pub fn answer(&self, root: Id) -> Option<&Vec<String>> {
        self.session.value(0, root).and_then(|v| v.as_ref())
    }
    pub fn roots(&self) -> &[Id] {
        &self.plan.roots
    }
    /// Work everything out again from nothing. Is every value, cause and provenance the same?
    pub fn check(&self) -> Result<bool, String> {
        let graph = Graph::open(&self.store, self.session.revision()).map_err(|e| format!("{e:?}"))?;
        let fresh = cold(&graph)?;
        Ok((1..=self.plan.nodes.len() as Id).all(|k| {
            self.session.value(0, k) == fresh.value(0, k) && self.session.cause(0, k) == fresh.cause(0, k) && self.session.provenance(0, k) == fresh.provenance(0, k)
        }))
    }
}
