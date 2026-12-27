//! Two small consumers of the released Knotrail: an adder made of logic gates,
//! and the shortest way out of a maze.
pub mod adder;
pub mod maze;
mod web;

use knotrail::{
    compute::{Options, Refusal},
    ordered2::{Body, EdgeDecl},
    Error as GraphError, Id,
};

const LIMITS: Options = Options { operations: 200_000, workers: 1, remembered: 1 << 22, ..Options::DEFAULT };

/// Only the engine can refuse here. Both games accept every board.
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
fn edge(id: Id, target: Id, role: &str) -> Result<EdgeDecl, GraphError> {
    Ok(EdgeDecl { id, target, port: 0, weight: 1.0, body: Body::new(role, 1, &[])? })
}
