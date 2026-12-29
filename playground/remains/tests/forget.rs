//! What was learned is in the graph, so it stays when results go. And what a correction changes.
use knotrail::Id;
use remains::{fruit::{delivery, learn, step, Step, KINDS, STEPS, TOTAL, WRONG}, Scales, CORRECTED, MOST, TOLD};
use std::path::PathBuf;

struct Dir(PathBuf);
impl Dir {
    fn new(name: &str) -> Self {
        let dir = std::env::temp_dir().join(format!("knotrail-site-remains-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        Self(dir)
    }
    fn taught(&self) -> Scales {
        let mut scales = Scales::new(&self.0).unwrap();
        for tick in 0..MOST {
            let work = scales.learn().unwrap();
            assert_eq!(work.graphs, 1);
            // A count that was told before is not looked at a second time.
            assert!((STEPS - KINDS..=STEPS).contains(&work.ran.len()), "{tick}: {:?}", work.ran);
        }
        scales
    }
}
impl Drop for Dir {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}
/// The same rule on plain numbers, with or without the right count.
fn plain(is_right: bool) -> Vec<[f64; KINDS]> {
    let mut all = vec![[0.0; KINDS]];
    for tick in 0..MOST {
        let mut grams = *all.last().unwrap();
        for (kind, (count, shown)) in delivery(tick).into_iter().enumerate() {
            let is_wrong = (tick, kind) == (WRONG.0, WRONG.1);
            grams[kind] = learn(grams[kind], shown, if is_wrong && is_right { WRONG.2 } else { count });
        }
        all.push(grams);
    }
    all
}
fn grams(scales: &Scales, branch: &str) -> Vec<[f64; KINDS]> {
    scales.history(branch).unwrap().iter().map(|one| one.grams).collect()
}
#[test]
fn what_was_learned_stays_when_results_go() {
    let dir = Dir::new("stays");
    let mut scales = dir.taught();
    let (before, here) = (scales.knows().unwrap(), scales.here());
    assert_eq!(here, [STEPS; MOST as usize]);
    scales.forget().unwrap();
    let mut left = [0; MOST as usize];
    left[MOST as usize - 1] = STEPS;
    assert_eq!(scales.here(), left);
    assert_eq!(scales.knows().unwrap(), before);
    assert_eq!(before.grams, plain(false)[MOST as usize]);
}
#[test]
fn a_delivery_is_worked_out_again_from_what_was_told() {
    let (dir, other) = (Dir::new("again"), Dir::new("never"));
    let (mut scales, mut never) = (dir.taught(), other.taught());
    scales.forget().unwrap();
    let (again, kept) = (scales.recall(WRONG.0).unwrap(), never.recall(WRONG.0).unwrap());
    assert_eq!((again.told, again.guessed, again.total), (kept.told, kept.guessed, kept.total));
    assert_eq!(again.told, delivery(WRONG.0));
    assert!(kept.work.ran.is_empty());
    assert!(again.work.ran.iter().all(|(tick, _)| *tick == WRONG.0));
}
#[test]
fn a_correction_reaches_the_pears_and_leaves_the_first_history() {
    let (dir, other) = (Dir::new("corrected"), Dir::new("held"));
    let (mut scales, mut never) = (dir.taught(), other.taught());
    let told = scales.history(TOLD).unwrap();
    scales.forget().unwrap();
    scales.recall(WRONG.0).unwrap();
    let (work, least) = (scales.correct(WRONG.0, WRONG.1, WRONG.2).unwrap(), never.correct(WRONG.0, WRONG.1, WRONG.2).unwrap());
    assert_eq!(work.graphs, least.graphs);
    // The first history is where it was, and what was told is still what was told.
    assert_eq!(scales.history(TOLD).unwrap(), told);
    assert_eq!(scales.recall(WRONG.0).unwrap().told, delivery(WRONG.0));
    // Both are what plain numbers give.
    let now = scales.history(CORRECTED).unwrap();
    assert_eq!((grams(&scales, TOLD), grams(&scales, CORRECTED)), (plain(false), plain(true)));
    assert_eq!(now, never.history(CORRECTED).unwrap());
    // Every graph from the correction on is another one, and only the pears differ in it.
    for (tick, (old, new)) in told.iter().zip(&now).enumerate() {
        assert_eq!(old.graph != new.graph, tick as u64 > WRONG.0);
        assert_eq!((old.grams[0], old.grams[2]), (new.grams[0], new.grams[2]));
        assert_eq!(old.grams[1] != new.grams[1], tick as u64 > WRONG.0);
    }
    assert_eq!(scales.compare().unwrap(), [remains::fruit::weighs(WRONG.1)]);
    // With everything held, no step of another fruit runs. After forgetting they do, because
    // the total reads them and they are gone. That they come out the same was compared above.
    let of_pears: Vec<Id> = [Step::Guess, Step::Learner].map(|at| step(WRONG.1, at)).into();
    assert!(work.ran.iter().any(|(_, id)| *id == step(0, Step::Guess)) && least.ran.iter().all(|one| work.ran.contains(one)));
    assert_eq!(least.ran.len() as u64, 3 * (MOST - WRONG.0));
    assert!(least.ran.iter().all(|(_, id)| *id == TOTAL || of_pears.contains(id)), "{:?}", least.ran);
}
