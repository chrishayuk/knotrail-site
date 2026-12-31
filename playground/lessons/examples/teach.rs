//! Teach two learners a rule of your own. Both know "amber and round". Only A may build on it.
//!
//! cargo run --example teach -- "amber and round or big" 40
use lessons::{cards::*, teach, Topic};

/// Words like "big and striped or blue", read from left to right.
fn cards(rule: &str) -> Result<Taken, String> {
    let named = |word: &str| {
        let i = QUALITIES.iter().position(|q| *q == word).ok_or(format!("I don't know \"{word}\". Use {}, with \"and\" or \"or\" between them.", QUALITIES.join(", ")))?;
        Ok::<Taken, String>((0..CARDS).filter(|&c| has(c, i)).fold(0, |all, c| all | 1 << c))
    };
    let words: Vec<_> = rule.split_whitespace().collect();
    let mut taken = named(words.first().ok_or("Say a rule, like \"big and striped\".")?)?;
    for pair in words[1..].chunks(2) {
        taken = match pair {
            ["and", word] => taken & named(word)?,
            ["or", word] => taken | named(word)?,
            _ => return Err("Put one \"and\" or \"or\" between two words.".into()),
        };
    }
    if taken == 0 || taken == Taken::MAX {
        return Err("That rule takes every card or none, so there is nothing to learn.".into());
    }
    Ok(taken)
}

fn main() -> Result<(), String> {
    let mut args = std::env::args().skip(1);
    let rule = args.next().unwrap_or("amber and round or big".into());
    let ideas = args.next().map_or(Ok(40), |n| n.parse::<u64>().map_err(|_| "The second number is how many ideas each may try."))?;
    let pair = teach(Topic::Own(cards(&rule)?), ideas).map_err(|e| e.to_string())?;
    println!("Both know: amber and round\nThe lesson: {rule}\n");
    for (name, trace) in [("A, may build on what it knows", &pair.control), ("B, may not", &pair.withheld)] {
        let result = &trace.steps[0].result;
        println!("{name:<30} {} {} ideas", if result["rule"].is_null() { "ran out after" } else { "learned it in" }, result["tried"]);
    }
    Ok(())
}
