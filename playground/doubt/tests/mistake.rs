//! What was learned from a wrong result stays in doubt over a restart, and ends when the
//! scales have learned again. Both histories are in the file afterwards.
use doubt::{coins::{basket, Build, GRAMS}, Learned, Scales};
use knotrail::compute::Trust;
use std::path::PathBuf;

const BASKETS: u64 = 12;

struct Dir(PathBuf);
impl Dir {
    fn new(name: &str) -> Self {
        let dir = std::env::temp_dir().join(format!("knotrail-site-doubt-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        Self(dir)
    }
    fn open(&self, build: Build) -> Scales {
        Scales::open(&self.0, build).unwrap()
    }
}
impl Drop for Dir {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}
fn weigh(scales: &mut Scales, count: u64) {
    for _ in 0..count {
        assert!(scales.weigh().unwrap());
    }
}
/// The same rule on plain numbers: what one coin weighs before and after each basket.
fn plain(short: f64) -> Vec<f64> {
    let mut grams = 0.0;
    let after = (0..BASKETS).map(|tick| {
        let (coins, shown) = basket(tick);
        grams += 0.5 * (shown - grams * (coins - short)) / coins;
        grams
    });
    [0.0].into_iter().chain(after).collect()
}
fn grams(all: &[Learned]) -> Vec<f64> {
    all.iter().map(|one| one.grams).collect()
}
#[test]
fn a_right_program_is_not_doubted() {
    let dir = Dir::new("right");
    let mut scales = dir.open(Build::Good);
    weigh(&mut scales, BASKETS);
    assert!(scales.check().unwrap());
    assert_eq!(scales.trust(), Trust::Unquestioned);
    let learned = grams(&scales.learned().unwrap());
    assert_eq!(learned, plain(0.0));
    assert!((learned[BASKETS as usize] - GRAMS).abs() < 0.01);
}
#[test]
fn a_mistake_is_found_stays_and_is_learned_again() {
    let dir = Dir::new("mistake");
    let mut scales = dir.open(Build::Bad);
    weigh(&mut scales, BASKETS);
    scales.save().unwrap();
    let wrong = scales.learned().unwrap();
    assert_eq!(grams(&wrong), plain(1.0));
    assert_eq!(scales.trust(), Trust::Unquestioned, "nobody can see it yet");
    assert!(!scales.check().unwrap());
    assert_eq!(scales.trust(), Trust::Doubtful);
    assert!(!scales.weigh().unwrap());
    drop(scales);
    // The repaired program does not end the doubt, and neither does a restart.
    for _ in 0..2 {
        let mut scales = dir.open(Build::Good);
        assert_eq!((scales.trust(), scales.baskets()), (Trust::Doubtful, BASKETS));
        assert!(!scales.weigh().unwrap());
        assert_eq!(scales.learned().unwrap(), wrong);
        scales.save().unwrap();
    }
    let mut scales = dir.open(Build::Good);
    assert!(scales.replaced().unwrap().is_empty());
    assert_eq!(scales.learn_again().unwrap(), BASKETS);
    assert_eq!(scales.trust(), Trust::Unquestioned);
    drop(scales);
    let mut scales = dir.open(Build::Good);
    assert_eq!(scales.trust(), Trust::Unquestioned);
    assert_eq!(grams(&scales.learned().unwrap()), plain(0.0));
    let old = scales.replaced().unwrap();
    assert_eq!((old.len(), &old[0].1), (1, &wrong));
    assert!(scales.weigh().unwrap());
    // And this time a second calculation agrees.
    assert!(scales.check().unwrap());
}
#[test]
fn a_program_that_is_still_wrong_learns_the_same_mistake() {
    let dir = Dir::new("still");
    let mut scales = dir.open(Build::Bad);
    weigh(&mut scales, BASKETS);
    let wrong = scales.learned().unwrap();
    assert!(!scales.check().unwrap());
    scales.learn_again().unwrap();
    assert_eq!(scales.learned().unwrap(), wrong);
    assert!(!scales.check().unwrap());
}
