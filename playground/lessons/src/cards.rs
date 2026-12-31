//! Sixteen cards, and rules that sort them. A rule is a part of a Knotrail graph.
use knotrail::{ordered2::*, Error, Id, Pin};

pub const CARDS: usize = 16;
/// Every way in which two cards can differ, both sides of it. A card has one of each pair.
pub const QUALITIES: [&str; 8] = ["amber", "blue", "round", "square", "big", "small", "striped", "plain"];
/// The rule that both learners know from the start: amber and round.
pub const KNOWN: Id = 20;
/// Rules that are learned get numbers from here.
pub const LEARNED: Id = 30;
const QUALITY: &str = "Quality";

pub fn quality(i: usize) -> Id {
    1 + i as Id
}
pub fn has(card: usize, quality: usize) -> bool {
    (card >> (quality / 2) & 1 == 1) == (quality % 2 == 0)
}

/// Which cards a rule takes, one bit for each. Rules that take the same cards count as one idea.
pub type Taken = u16;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Join {
    Both,
    Either,
}
impl Join {
    pub fn label(self) -> &'static str {
        match self {
            Join::Both => "Both",
            Join::Either => "Either",
        }
    }
    pub fn of(self, a: Taken, b: Taken) -> Taken {
        match self {
            Join::Both => a & b,
            Join::Either => a | b,
        }
    }
}

fn joined(id: Id, join: Join, parts: [Id; 2]) -> Result<(Body, Vec<EdgeDecl>), Error> {
    let uses = parts.iter().enumerate().map(|(slot, &target)| {
        Ok(EdgeDecl { id: 10 * id + slot as Id, target, port: 0, weight: 1.0, body: Body::new("part", 1, &[])? })
    });
    Ok((Body::new(join.label(), 1, &[])?, uses.collect::<Result<_, Error>>()?))
}

/// The graph that both learners start from: the eight qualities and the rule they know.
pub fn start(store: &mut Store<'static>) -> Result<Pin, Error> {
    let mut rows = vec![];
    for (i, name) in QUALITIES.iter().enumerate() {
        rows.push(Ok((quality(i), Body::new(QUALITY, 1, &[("name", Value::Text(name))])?, vec![])));
    }
    let (body, uses) = joined(KNOWN, Join::Both, [quality(0), quality(2)])?;
    rows.push(Ok((KNOWN, body, uses)));
    load(store, knotrail::pin(b"knotrail.org lessons 1"), rows)?.admit(store)
}

/// Save a learned rule as a new commit. It keeps a use of every part that it was built from.
pub fn learn(store: &mut Store<'static>, from: Pin, first: Id, steps: &[(Join, Id)]) -> Result<(Pin, Id), Error> {
    let (mut edits, mut top) = (vec![], first);
    for (i, &(join, part)) in steps.iter().enumerate() {
        let id = LEARNED + i as Id;
        let (body, uses) = joined(id, join, [top, part])?;
        edits.extend([Edit::PutNode(id, body), Edit::SetRow(id, uses)]);
        top = id;
    }
    Ok((commit(store, &[from], &edits)?.admit(store)?, top))
}

/// Ask the stored graph which cards a rule takes, by following its parts.
pub fn sort(graph: &Graph<'_>, rule: Id) -> Result<Taken, Error> {
    let label = graph.get(rule)?.record.label;
    if label == QUALITY {
        let i = rule as usize - 1;
        return Ok((0..CARDS).filter(|&c| has(c, i)).fold(0, |all, c| all | 1 << c));
    }
    let join = if label == Join::Both.label() { Join::Both } else { Join::Either };
    let row = graph.row(rule)?;
    let mut parts = row.uses().iter().map(|u| sort(graph, u.target));
    let first = parts.next().ok_or(Error::Missing)??;
    parts.try_fold(first, |all, part| Ok(join.of(all, part?)))
}
