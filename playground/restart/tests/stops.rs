//! The shop that is stopped, corrected and robbed of its results says the same as
//! plain numbers and as a shop that never stopped.
use restart::{shop::{self, Value, BROKEN, FULL, TAKEN}, Till, ROOM};
use std::path::PathBuf;

struct Dir(PathBuf);
impl Dir {
    fn new(name: &str) -> Self {
        let dir = std::env::temp_dir().join(format!("knotrail-site-restart-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        Self(dir)
    }
    fn open(&self) -> Till {
        Till::open(&self.0, ROOM).unwrap()
    }
}
impl Drop for Dir {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}
/// Shelf and total on each evening, with corrections as day, broken and taken.
fn plain(days: u64, broken: Option<(u64, i64)>, taken: Option<(u64, i64)>) -> Vec<(i64, i64)> {
    let (mut shelf, mut total) = (0, 0);
    (0..days).map(|day| {
        let [_, sold, _, till] = shop::day(day).map(|(_, value)| match value { Value::Number(n) => n, _ => unreachable!() });
        if day % 7 == 0 {
            shelf = FULL;
        }
        shelf -= sold + broken.filter(|b| b.0 == day).map_or(0, |b| b.1);
        total += taken.filter(|t| t.0 == day).map_or(till, |t| t.1);
        (shelf, total)
    }).collect()
}
fn same(till: &mut Till, expected: &[(i64, i64)]) {
    for (day, expected) in (0..).zip(expected) {
        let (answer, _) = till.ask(day).unwrap();
        assert_eq!((answer.shelf, answer.total), *expected, "day {day}");
    }
}
fn run(till: &mut Till, days: u64) {
    while till.days() < days {
        till.next_day().unwrap();
    }
}
fn sum(ran: &[usize]) -> usize {
    ran.iter().sum()
}
#[test]
fn it_goes_on_where_it_was_saved_and_opening_runs_nothing() {
    let (whole, dir) = (Dir::new("whole"), Dir::new("stopped"));
    let mut never = whole.open();
    run(&mut never, 30);
    let next = never.next_day().unwrap();
    run(&mut never, 60);
    let mut till = dir.open();
    run(&mut till, 30);
    till.save().unwrap();
    // Five days that nobody saved are gone, and only they.
    run(&mut till, 35);
    drop(till);
    let mut till = dir.open();
    assert_eq!((till.days(), till.here()), (30, (240, 0)));
    let work = till.next_day().unwrap();
    assert_eq!((sum(&work.ran), work.restored), (sum(&next.ran), 0));
    run(&mut till, 60);
    same(&mut till, &plain(60, None, None));
    assert_eq!(till.ask(59).unwrap().0, never.ask(59).unwrap().0);
}
#[test]
fn a_correction_reaches_a_week_or_every_day_that_follows() {
    let dir = Dir::new("past");
    let mut till = dir.open();
    run(&mut till, 100);
    till.save().unwrap();
    drop(till);
    let mut till = dir.open();
    let touched = |ran: &[usize]| (0..ran.len()).filter(|day| ran[*day] > 0).collect::<Vec<_>>();
    // Day 19 counts from zero, so it is the twentieth.
    let broken = till.correct(19, BROKEN, 5).unwrap();
    assert_eq!(broken.restored, 0);
    // Until the shelf is filled on the next Monday, day 21. Arriving is looked at then.
    assert_eq!(touched(&broken.ran), [19, 20, 21]);
    same(&mut till, &plain(100, Some((19, 5)), None));
    let taken = till.correct(19, TAKEN, 10).unwrap();
    assert_eq!(touched(&taken.ran), (19..100).collect::<Vec<_>>());
    same(&mut till, &plain(100, Some((19, 5)), Some((19, 10))));
    till.restore(19, TAKEN).unwrap();
    till.restore(19, BROKEN).unwrap();
    same(&mut till, &plain(100, None, None));
}
#[test]
fn without_its_results_it_gives_the_same_answer_for_more_work() {
    let (whole, dir) = (Dir::new("kept"), Dir::new("robbed"));
    let (mut never, mut till) = (whole.open(), dir.open());
    run(&mut never, 100);
    run(&mut till, 100);
    till.save().unwrap();
    let left = till.forget().unwrap();
    assert_eq!(left.held, 0);
    drop(till);
    let mut till = dir.open();
    assert_eq!(till.here(), (0, 800));
    // Nothing is worked out until somebody asks.
    assert_eq!(till.answer(99), None);
    let (expected, free) = never.ask(99).unwrap();
    let (found, work) = till.ask(99).unwrap();
    assert_eq!((found, till.graph()), (expected, never.graph()));
    assert_eq!((sum(&free.ran), free.restored), (0, 0));
    // Since v0.10.0 results that were dropped on purpose are charged as ordinary work.
    assert!(sum(&work.ran) > 400 && work.restored == 0, "{} {work:?}", sum(&work.ran));
    same(&mut till, &plain(100, None, None));
}
#[test]
fn a_checkpoint_saves_the_days_before_it() {
    let dir = Dir::new("checkpoint");
    let mut till = dir.open();
    run(&mut till, 75);
    let made = till.checkpoint().unwrap();
    assert_eq!(made.day, 75);
    run(&mut till, 100);
    till.save().unwrap();
    till.forget().unwrap();
    drop(till);
    let mut till = dir.open();
    let (_, lost) = till.here();
    assert!(lost > 0 && lost < 800);
    let (_, work) = till.ask(99).unwrap();
    assert!((0..75).all(|day| work.ran[day] == 0), "{work:?}");
    same(&mut till, &plain(100, None, None));
}
