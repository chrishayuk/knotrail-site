//! The counts that the page shows, at a size that a test can afford.
use steps::{Cost, Row};

const STEPS: u64 = 5_000;
const ALL: usize = STEPS as usize + 1;
#[test]
fn a_swap_is_followed_to_the_end_or_stopped_at_the_total() {
    let mut row = Row::new(STEPS).unwrap();
    assert_eq!((row.total(), row.last(), row.knows()), (Some(3), Some(3), true));
    // Followed to the end: every step is looked at, and only the total runs.
    row.swap().unwrap();
    assert_eq!(row.cost, Cost { looked: ALL, ran: 1, kept: STEPS as usize });
    assert_eq!((row.total(), row.last(), row.knows()), (Some(3), Some(3), true));
    // Stopped early: one look.
    row.follow(true).unwrap();
    row.swap().unwrap();
    assert_eq!(row.cost, Cost { looked: 1, ran: 1, kept: 0 });
    assert_eq!((row.total(), row.last()), (Some(3), Some(3)));
    // The last step no longer knows how its number was made. It can be found, and is not kept.
    assert!(!row.knows());
    assert!(row.ask().unwrap());
    assert!(!row.knows());
    // A number that changes the total reaches every step, early or not.
    row.set_right(3).unwrap();
    assert_eq!(row.cost, Cost { looked: ALL + 1, ran: ALL + 1, kept: 0 });
    assert_eq!((row.total(), row.last()), (Some(4), Some(4)));
    row.swap().unwrap();
    assert_eq!(row.cost, Cost { looked: 1, ran: 1, kept: 0 });
    // Following to the end again brings every step up to date.
    row.follow(false).unwrap();
    assert!(row.knows());
    row.swap().unwrap();
    assert_eq!(row.cost, Cost { looked: ALL, ran: 1, kept: STEPS as usize });
    row.set_right(2).unwrap();
    assert_eq!((row.total(), row.last(), row.cost.looked), (Some(3), Some(3), ALL + 1));
}
