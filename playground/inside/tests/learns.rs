//! The graph that learns while it reads, against the same learner as plain loops.
use inside::{
    learn::{
        plan::{Plan, Weights},
        reference::{self, Course},
        texts, Reader, BACK,
    },
    model::Model,
    weights,
};
use std::{fs, sync::Arc, time::Instant};

fn model() -> Arc<Model> {
    let config = fs::read("../../public/tinystories-1m/config.json").unwrap();
    let tensors = fs::read("../../public/tinystories-1m/model.safetensors").unwrap();
    Arc::new(Model::new(weights::read(&config, &tensors).unwrap(), &tensors))
}
fn bits(row: &[f32]) -> Vec<u32> {
    row.iter().map(|n| n.to_bits()).collect()
}
fn mean(losses: impl Iterator<Item = f32>) -> f64 {
    let all: Vec<f64> = losses.map(f64::from).collect();
    all.iter().sum::<f64>() / all.len() as f64
}
/// Every result of every tick, what was learned and both losses are those of the plain loops, bit for bit.
fn agrees(model: &Arc<Model>, tokens: &[usize]) -> (f64, f64, Option<u64>) {
    let plan = Plan { layers: model.shape().is_local.len(), back: BACK };
    let course = Course { tokens: tokens.to_vec(), base: Weights::trained(&plan), silenced: None };
    let plain = reference::run(model, &plan, &course).unwrap();
    let mut reader = Reader::new(model.clone()).unwrap();
    let (mut reads, mut started) = (vec![], None);
    for (tick, token) in tokens.iter().enumerate() {
        let (read, work) = reader.read(*token).unwrap();
        let expected = &plain.ticks[tick];
        assert_eq!(bits(&read.scales), bits(&expected.weights.scales), "scales at {tick}");
        assert_eq!(read.bonus.map(f32::to_bits), expected.weights.bonus.as_ref().map(|b| b[0].to_bits()), "bonus at {tick}");
        for (id, value) in &expected.values {
            assert_eq!(reader.value(tick as u64, *id).map(|row| bits(row)), Some(bits(value)), "{id} at {tick}");
        }
        let lesson = &expected.values[&plan.learner()];
        assert_eq!(read.loss.map(f32::to_bits), (tick > 0).then_some(lesson[0].to_bits()), "loss at {tick}");
        let frozen = (tick > 0).then(|| reference::loss(&plain.ticks[tick - 1].frozen, *token) as f32);
        assert_eq!(read.trained.map(f32::to_bits), frozen.map(f32::to_bits), "the loss as trained at {tick}");
        // Each tick brings a token and changes a weight, so nearly everything runs: once, and nothing of an earlier tick.
        assert!(work.ran <= 75 && work.ran >= 70, "{} ran at {tick}", work.ran);
        if read.starts {
            started = Some(read.tick);
        }
        reads.push(read);
    }
    let learning = mean(reads.iter().filter_map(|read| read.loss));
    let trained = mean(reads.iter().filter_map(|read| read.trained));
    (trained, learning, started)
}
#[test]
fn it_learns_what_plain_loops_learn_on_both_texts() {
    let model = model();
    let start = Instant::now();
    let (trained, learning, started) = agrees(&model, &texts::NOTES);
    println!("notes: as trained {trained:.3}, learning {learning:.3}, recalls from {started:?}, {:?}", start.elapsed());
    // On a text unlike what it was trained on, learning helps.
    assert!(learning < trained - 0.2, "{learning} {trained}");
    assert!(started.is_some());
    let (trained, learning, started) = agrees(&model, &texts::STORY);
    println!("story: as trained {trained:.3}, learning {learning:.3}, recalls from {started:?}");
    // On a story like those it was trained on, it does not.
    assert!((learning - trained).abs() < 0.2, "{learning} {trained}");
}
#[test]
fn another_past_is_tried_and_taken_back() {
    let model = model();
    let mut reader = Reader::new(model.clone()).unwrap();
    let tokens = &texts::NOTES[..60];
    let reads: Vec<_> = tokens.iter().map(|token| reader.read(*token).unwrap().0).collect();
    // Token 640 at tick 40, as Knotrail's own example hears it wrong.
    let (other, work) = reader.what_if(40, 640).unwrap();
    assert_eq!(other.len(), 20);
    assert_eq!(work.graphs, 20, "a graph learned at each tick from there on");
    assert!(work.ran > 20 * 60 && work.ran <= 20 * 75, "{}", work.ran);
    println!("another past: {} ran, {} kept, {:?} ms", work.ran, work.kept, work.micros / 1000);
    // It is what a reader gives that heard it so from the start.
    let mut wrong = Reader::new(model).unwrap();
    for (tick, token) in tokens.iter().enumerate() {
        let (mut read, _) = wrong.read(if tick == 40 { 640 } else { *token }).unwrap();
        read.trained = None;
        if tick >= 40 {
            assert_eq!(read, other[tick - 40], "tick {tick}");
        }
    }
    assert_ne!(other[1].loss, reads[41].loss);
    // And the first course is as it was.
    for (tick, read) in reads.iter().enumerate() {
        assert_eq!(&reader.at(tick as u64).unwrap(), read, "tick {tick}");
    }
}
