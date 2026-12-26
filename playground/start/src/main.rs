use knotrail::{compute::*, ordered2::*, snapshot::pin, snapshot::Pin};
use std::fmt::Debug;

/// Your rules. Knotrail decides when to use them.
struct Shop;
impl Operations for Shop {
    type Value = i64;
    type Error = &'static str;

    /// Change this when the rules change.
    fn version(&self) -> Pin {
        pin(b"shop 1")
    }
    /// Two values are the same if this is the same.
    fn identity(&self, value: &i64) -> Pin {
        pin(&value.to_le_bytes())
    }
    fn run(&self, call: Call<'_, i64>) -> Result<i64, &'static str> {
        let step = call.node.record;
        println!("  working out {}", step.label);
        let read: Vec<i64> = call
            .inputs
            .iter()
            .filter_map(|i| i.value().copied())
            .collect();
        match (step.label, &read[..]) {
            ("Goods", [price, quantity]) => Ok(price * quantity),
            ("Total", [goods, delivery]) => Ok(goods + delivery),
            _ => match step.get("is") {
                Some(Value::Int(number)) => Ok(number),
                _ => Err("a number is missing"),
            },
        }
    }
}

/// Any error, as text.
struct Problem(String);
impl<E: Debug> From<E> for Problem {
    fn from(error: E) -> Self {
        Self(format!("{error:?}"))
    }
}

fn number(id: u64, name: &str, is: i64) -> Result<Edit, Problem> {
    Ok(Edit::PutNode(
        id,
        Body::new(name, 1, &[("is", Value::Int(is))])?,
    ))
}
fn step(id: u64, name: &str, reads: [u64; 2]) -> Result<[Edit; 2], Problem> {
    let mut row = vec![];
    for (i, target) in reads.into_iter().enumerate() {
        let body = Body::new("READS", 1, &[])?;
        row.push(EdgeDecl {
            id: id * 10 + i as u64,
            target,
            port: 0,
            weight: 1.0,
            body,
        });
    }
    Ok([
        Edit::PutNode(id, Body::new(name, 1, &[])?),
        Edit::SetRow(id, row),
    ])
}

fn run() -> Result<(), Problem> {
    // Three numbers, and two steps that read them.
    let mut edits = vec![
        number(1, "Price", 10)?,
        number(2, "Quantity", 3)?,
        number(3, "Delivery", 4)?,
    ];
    edits.extend(step(4, "Goods", [1, 2])?);
    edits.extend(step(5, "Total", [4, 3])?);

    let mut store = Store::new();
    let first = commit(&store, &[], &edits)?.admit(&mut store)?;
    let limits = Limits {
        operations: 1000,
        workers: 1,
        remembered: 1 << 20,
    };

    println!("First run");
    let mut shop = Session::new(Shop, &Graph::open(&store, first)?, limits)?;
    shop.observe(&Graph::open(&store, first)?, [])?;
    println!("  total {}", shop.value(0, 5).unwrap_or(&0));

    println!("Delivery now costs 5");
    let second = commit(&store, &[first], &[number(3, "Delivery", 5)?])?.admit(&mut store)?;
    shop.revise(&Graph::open(&store, second)?)?;
    println!("  total {}", shop.value(0, 5).unwrap_or(&0));

    println!("Back to the first version");
    shop.revise(&Graph::open(&store, first)?)?;
    println!("  total {}", shop.value(0, 5).unwrap_or(&0));
    Ok(())
}

fn main() {
    if let Err(Problem(why)) = run() {
        eprintln!("{why}");
    }
}
