//! Compare with the original code running the same rounded weights, recorded by
//! scripts/tinystories.py.
use std::sync::Arc;
use stories::{model::Model, Story, PARTS};

fn story(tokens: &[usize]) -> Story {
    let bytes = std::fs::read("../../public/tinystories.bin").expect("run scripts/tinystories.py first");
    Story::new(Arc::new(Model::read(&bytes).unwrap()), tokens).unwrap()
}
#[test]
fn it_says_what_the_original_says() {
    let cases: serde_json::Value = serde_json::from_str(include_str!("original.json")).unwrap();
    let (mut story, mut worst, mut other) = (story(&[0]), 0f64, 0);
    let numbers = |v: &serde_json::Value| v.as_array().unwrap().iter().map(|n| n.as_u64().unwrap() as usize).collect::<Vec<_>>();
    let cases = cases.as_array().unwrap();
    for case in cases {
        let mut off = [false; PARTS];
        numbers(&case["off"]).into_iter().for_each(|part| off[part - 1] = true);
        story.set(&numbers(&case["tokens"]), off).unwrap();
        let (ours, theirs) = (story.guesses(), case["top"].as_array().unwrap());
        worst = worst.max((f64::from(ours[0].1) - theirs[0][1].as_f64().unwrap()).abs());
        other += usize::from(ours[0].0 as u64 != theirs[0][0].as_u64().unwrap());
    }
    println!("{} cases, {other} with another first guess, largest difference {worst:.4}", cases.len());
    assert!(worst < 0.0005 && other == 0);
}
#[test]
fn only_what_comes_after_a_part_runs_again() {
    let start = [7454, 2402, 257, 640];
    let (mut story, mut off) = (story(&start), [false; PARTS]);
    let before = story.guesses();
    off[8] = true;
    story.set(&start, off).unwrap();
    assert_eq!(story.ran, (9..=17).collect::<Vec<_>>());
    assert_ne!(story.guesses(), before);
    story.set(&start, [false; PARTS]).unwrap();
    assert!(story.ran.is_empty());
    assert_eq!(story.guesses(), before);
}
