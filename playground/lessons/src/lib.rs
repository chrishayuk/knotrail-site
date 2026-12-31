//! Two learners know the same rule and get the same lesson. One may build on the rule.
//! The other can still use it, and has to learn without it. Knotrail Learn runs both,
//! checks that nothing else differs, and runs both again.
pub mod cards;
mod web;

use cards::*;
use knotrail::{ordered2::Store, pin, Id, Pin};
use knotrail_learn::{compare, replay::reopen, Comparison, Failure, Lesson, Observation, Plan, Result, Step, Subject};
use serde_json::json;
use std::collections::HashSet;

/// What a lesson teaches, as the cards that it says yes to.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Topic {
    /// Amber and round, or big. The known rule is a part of it.
    Related,
    /// Big and striped. The known rule is no help.
    Unrelated,
    /// Any other lesson, as the cards that it says yes to.
    Own(Taken),
}
impl Topic {
    pub fn yes(self, card: usize) -> bool {
        match self {
            Topic::Related => has(card, 0) && has(card, 2) || has(card, 4),
            Topic::Unrelated => has(card, 4) && has(card, 6),
            Topic::Own(cards) => cards >> card & 1 == 1,
        }
    }
    fn cards(self) -> Taken {
        (0..CARDS).filter(|&c| self.yes(c)).fold(0, |all, c| all | 1 << c)
    }
}
/// The name of the known rule, where a plan has to name it.
pub const TARGET: &str = "amber and round";
/// The most ideas that the page may ask for.
pub const MOST: u64 = 400;

fn hex(pin: Pin) -> String {
    pin.iter().map(|b| format!("{b:02x}")).collect()
}
fn wrong(e: impl std::fmt::Debug) -> Failure {
    Failure::Invalid(format!("{e:?}"))
}

/// An idea: a part, and what was joined to it.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Idea {
    pub first: Id,
    pub steps: Vec<(Join, Id)>,
}
/// Try ideas from the shortest on, one after another, until one sorts every card as the
/// lesson does or the budget is spent. An idea that takes the same cards as an earlier one,
/// or all cards or none, is not tried again and costs nothing.
pub fn search(parts: &[(Id, Taken)], goal: Taken, budget: u64) -> (u64, Option<Idea>) {
    let (mut seen, mut tried) = (HashSet::from([0, Taken::MAX]), 0);
    let mut level = vec![];
    for &(id, taken) in parts {
        if !seen.insert(taken) {
            continue;
        }
        if tried == budget {
            return (tried, None);
        }
        tried += 1;
        let idea = Idea { first: id, steps: vec![] };
        if taken == goal {
            return (tried, Some(idea));
        }
        level.push((idea, taken));
    }
    while !level.is_empty() {
        let mut next = vec![];
        for (idea, taken) in &level {
            for join in [Join::Both, Join::Either] {
                for &(id, part) in parts {
                    let both = join.of(*taken, part);
                    if !seen.insert(both) {
                        continue;
                    }
                    if tried == budget {
                        return (tried, None);
                    }
                    tried += 1;
                    let mut longer = idea.clone();
                    longer.steps.push((join, id));
                    if both == goal {
                        return (tried, Some(longer));
                    }
                    next.push((longer, both));
                }
            }
        }
        level = next;
    }
    (tried, None)
}

struct Learner {
    topic: Topic,
}
struct Run {
    store: Store<'static>,
    at: Pin,
    offered: bool,
    taught: bool,
    learned: Option<Id>,
}
impl Run {
    fn sorts(&self, rule: Id) -> Result<Taken> {
        // The exact commit is opened again each time, through Learn.
        sort(&reopen(&self.store, &hex(self.at))?, rule).map_err(wrong)
    }
}

impl Subject for Learner {
    type Run = Run;
    fn reopen(&self, _: &Plan) -> Result<Run> {
        let mut store = Store::new();
        let at = start(&mut store).map_err(wrong)?;
        Ok(Run { store, at, offered: true, taught: false, learned: None })
    }
    fn inspect(&self, run: &mut Run) -> Result<Observation> {
        let known = run.sorts(KNOWN)?;
        let new = run.learned.map(|rule| run.sorts(rule)).transpose()?;
        let right = |taken: Taken, card: usize, yes: bool| i64::from((taken >> card & 1 == 1) == yes);
        let mut measures: Vec<_> = (0..CARDS).map(|c| (format!("known {c}"), Some(right(known, c, has(c, 0) && has(c, 2))))).collect();
        // Without a rule there is no answer. That is not a wrong answer.
        measures.extend((0..CARDS).map(|c| (format!("new {c}"), new.map(|taken| right(taken, c, self.topic.yes(c))))));
        Ok(Observation {
            eligible: run.offered,
            pin: hex(run.at),
            panel: "sixteen cards, two questions".into(),
            output: format!("{known:04x} {}", new.map_or("none".into(), |n| format!("{n:04x}"))),
            measures,
            detail: json!({ "taught": run.taught }),
        })
    }
    fn withhold(&self, run: &mut Run, _: &str) -> Result<String> {
        // The rule stays in the graph and still sorts. It is only no longer a part for new ideas.
        run.offered = false;
        Ok(TARGET.into())
    }
    fn advance(&self, run: &mut Run, lesson: &Lesson) -> Result<Step> {
        let mut used = lesson.clone();
        used.evidence = evidence(self.topic);
        if !run.offered {
            used.scope.clear();
        }
        // What was learned before is tried first.
        let mut ids: Vec<Id> = if used.offers(TARGET) { vec![KNOWN] } else { vec![] };
        ids.extend((0..QUALITIES.len()).map(quality));
        let parts = ids.into_iter().map(|id| Ok((id, run.sorts(id)?))).collect::<Result<Vec<_>>>()?;
        let (tried, idea) = search(&parts, self.topic.cards(), lesson.budget["ideas"]);
        if let Some(idea) = &idea {
            let (at, rule) = learn(&mut run.store, run.at, idea.first, &idea.steps).map_err(wrong)?;
            (run.at, run.learned) = (at, Some(rule));
        }
        run.taught = true;
        let rule = idea.map(|i| json!({ "first": i.first, "steps": i.steps.iter().map(|(j, id)| json!([j.label(), id])).collect::<Vec<_>>() }));
        Ok(Step { used, result: json!({ "pin": hex(run.at), "tried": tried, "rule": rule }) })
    }
}

fn evidence(topic: Topic) -> serde_json::Value {
    json!({ "rows": CARDS, "digest": hex(pin(&topic.cards().to_le_bytes())) })
}

/// Teach one lesson to both learners. Each may try as many ideas as the budget says.
pub fn teach(topic: Topic, budget: u64) -> Result<Comparison> {
    let mut store = Store::new();
    let plan = Plan {
        producer: "knotrail.org lessons 1".into(),
        start: hex(start(&mut store).map_err(wrong)?),
        panel: "sixteen cards, two questions".into(),
        target: TARGET.into(),
        lessons: vec![Lesson {
            id: format!("{topic:?}"),
            // Nothing here is random, and a plan has to say so.
            seed: vec![0],
            evidence: evidence(topic),
            budget: [("ideas".into(), budget)].into(),
            scope: [("first".into(), TARGET.into())].into(),
        }],
    };
    compare(&Learner { topic }, &plan)
}
