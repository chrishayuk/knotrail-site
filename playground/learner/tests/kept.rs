//! A learner that is saved, dropped and opened again goes on as if it had never stopped.
use learner::{world::World, Learner};
use std::path::PathBuf;

struct Dir(PathBuf);
impl Dir {
    fn new(name: &str) -> Self {
        let dir = std::env::temp_dir().join(format!("knotrail-site-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        Self(dir)
    }
}
impl Drop for Dir {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}
fn world(tick: u64) -> World {
    World { changed: tick >= 60, noisy: (30..40).contains(&tick), off: [false, tick >= 90, false] }
}
#[test]
fn what_was_saved_is_resumed_and_nothing_runs_again() {
    // The course of a learner that never stops.
    let mut whole = Learner::new().unwrap();
    let expected: Vec<_> = (0..120).map(|tick| whole.step(world(tick)).unwrap().0).collect();

    let dir = Dir::new("kept");
    let opened = Learner::open(&dir.0).unwrap();
    assert!(opened.resumed.is_none());
    let mut learner = opened.learner;
    for tick in 0..70 {
        assert_eq!(learner.step(world(tick)).unwrap().0, expected[tick as usize]);
    }
    learner.save().unwrap();
    // Ten more ticks that are never saved. They are lost, and only they.
    for tick in 70..80 {
        learner.step(world(tick)).unwrap();
    }
    drop(learner);

    let opened = Learner::open(&dir.0).unwrap();
    let did = opened.resumed.expect("something was saved");
    assert_eq!(did.ran, 0, "{did:?}");
    let mut learner = opened.learner;
    assert_eq!(learner.ticks().unwrap(), expected[..70]);
    assert_eq!(learner.worlds(), (0..70).map(world).collect::<Vec<_>>());
    // It goes on, bit for bit, and another past can still be asked about.
    for tick in 70..120 {
        assert_eq!(learner.step(world(tick)).unwrap().0, expected[tick as usize]);
    }
    assert_eq!(learner.what_if(60, 0).unwrap().0, whole.what_if(60, 0).unwrap().0);
    learner.save().unwrap();
    drop(learner);
    let opened = Learner::open(&dir.0).unwrap();
    assert_eq!((opened.resumed.map(|did| did.ran), opened.learner.ticks().unwrap().len()), (Some(0), 120));
}
#[test]
fn without_its_results_it_shows_the_same_again_with_a_checkpoint_or_without() {
    let dir = Dir::new("forgotten");
    let mut learner = Learner::open(&dir.0).unwrap().learner;
    for tick in 0..100 {
        learner.step(world(tick)).unwrap();
    }
    learner.save().unwrap();
    let (expected, tip) = (learner.ticks().unwrap(), learner.tip());
    learner.forget().unwrap();
    drop(learner);
    let opened = Learner::open(&dir.0).unwrap();
    let all = opened.resumed.unwrap().ran;
    assert!(all > 0);
    let mut learner = opened.learner;
    assert_eq!((learner.ticks().unwrap(), learner.tip()), (expected.clone(), tip));
    // A checkpoint is worked out again from the beginning before it counts.
    let made = learner.checkpoint().unwrap();
    assert_eq!(made.ticks, 100);
    assert!(made.results > 0);
    drop(learner);
    let mut opened = Learner::open(&dir.0).unwrap();
    assert_eq!(opened.resumed.unwrap().ran, 0);
    opened.learner.forget().unwrap();
    drop(opened);
    let opened = Learner::open(&dir.0).unwrap();
    assert!(opened.resumed.unwrap().ran > 0);
    assert_eq!(opened.learner.ticks().unwrap(), expected);
}
