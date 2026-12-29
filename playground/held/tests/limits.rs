//! However few results are held, the total and what it rests on are those of plain
//! numbers and of a run that lets nothing go.
use held::{meters::{reading, METERS, STEPS}, Run, Work};

const READINGS: u64 = 400;
const MORE: i64 = 100;
/// Steps that a correction of one meter reaches at its own reading: the meter, what was
/// used, the total and the report. Later it is the total and the report.
fn reached(back: u64) -> u64 {
    4 + 2 * (back - 1)
}
fn plain(readings: u64) -> i64 {
    (0..readings).flat_map(|tick| METERS.map(|meter| reading(tick, meter))).sum()
}
fn run(held: Option<u64>) -> Run {
    let mut run = Run::new(held).unwrap();
    assert_eq!(run.go_on(READINGS).unwrap(), Work { asked: READINGS * STEPS, restored: 0 });
    run
}
#[test]
fn a_limit_changes_the_work_and_no_answer() {
    let mut whole = run(None);
    let first = whole.answer().unwrap();
    assert_eq!((first.total, whole.held_from()), (plain(READINGS), 0));
    for held in [1, 10, 50, 200] {
        let mut some = run(Some(held));
        assert_eq!((some.answer().unwrap(), some.held_from()), (first, READINGS - held.max(2)), "the total reads one back, so two stay at least");
        for back in [1, 5, 10, 49, 100, 399, 400] {
            let free = whole.correct(back, MORE).unwrap();
            let work = some.correct(back, MORE).unwrap();
            assert_eq!(free, Work { asked: reached(back), restored: 0 });
            // What was asked for is the same. What had to be brought back is not.
            assert_eq!(work.asked, free.asked, "{held} {back}");
            assert_eq!(some.answer(), whole.answer());
            assert_eq!(some.answer().unwrap().total, first.total + MORE);
            if back < held {
                assert_eq!(work.restored, 0, "{held} {back}");
            }
            some.take_back().unwrap();
            whole.take_back().unwrap();
            assert_eq!((some.answer().unwrap(), whole.answer().unwrap()), (first, first));
        }
    }
}
#[test]
fn far_back_costs_the_whole_history() {
    let mut some = run(Some(50));
    // The total goes on from its own value, so the way back ends at the first reading.
    let near = some.correct(60, MORE).unwrap().restored;
    let far = some.correct(300, MORE).unwrap().restored;
    println!("60 back restores {near}, 300 back {far}, of {}", READINGS * STEPS);
    assert!(near > READINGS && far > READINGS / 2, "{near} {far}");
}
