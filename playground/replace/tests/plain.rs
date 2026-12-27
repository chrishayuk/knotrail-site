//! The page's story, checked against plain arithmetic.
use knotrail::substitution::Verdict;
use replace::{Sheet, MINUS, NEEDED, SHOWN, X};

fn plain(x: i64) -> i64 {
    (x + 2) * (x + 2) - x * x
}
#[test]
fn the_graph_is_the_sum_before_and_after_the_right_replacement() {
    let mut sheet = Sheet::new().unwrap();
    assert_eq!((sheet.shown(), sheet.steps().unwrap().len()), (Some(12), 6));
    for x in -50..50 {
        sheet.put_in(x).unwrap();
        assert_eq!(sheet.shown(), Some(plain(x)));
        // An input that was there before is remembered, and nothing runs.
        assert_eq!(sheet.ran.len(), if x == 2 { 0 } else { 6 });
    }
    let first = sheet.head();
    let tried = sheet.publish(0, &[2, 3, -1]).unwrap();
    assert_eq!((&tried.verdict, tried.differs), (&Verdict::Accepted, None));
    assert_eq!((tried.region.len(), &tried.candidate[..], tried.reads, tried.readers), (4, &[MINUS][..], 2, 1));
    assert_eq!(tried.before, tried.after);
    // Only the new step ran. What reads it got the same number, for a new reason.
    assert_eq!((sheet.steps().unwrap(), sheet.published()), (vec![X, MINUS, SHOWN], Some(0)));
    assert!(sheet.ran.contains(&MINUS) && !sheet.ran.contains(&X), "{:?}", sheet.ran);
    for x in 50..150 {
        sheet.put_in(x).unwrap();
        assert_eq!(sheet.shown(), Some(plain(x)));
        assert_eq!(sheet.ran.len(), 3);
    }
    sheet.take_back().unwrap();
    assert_eq!((sheet.steps().unwrap().len(), sheet.published(), sheet.shown()), (6, None, Some(plain(149))));
    // History only grows.
    assert_ne!(sheet.head(), first);
}
#[test]
fn agreement_on_one_input_is_not_enough_and_the_same_input_three_times_misleads() {
    let mut sheet = Sheet::new().unwrap();
    assert_eq!(NEEDED, 3);
    for which in [0, 1] {
        let (tried, _) = sheet.try_out(which, &[2]).unwrap();
        assert!(matches!(tried.verdict, Verdict::Insufficient(_)), "{:?}", tried.verdict);
        assert_eq!((tried.before, tried.after), (vec![Some(12)], vec![Some(12)]));
    }
    let (tried, _) = sheet.try_out(1, &[2, 3, -1]).unwrap();
    assert_eq!((tried.verdict, tried.differs), (Verdict::Rejected, Some(1)));
    assert_eq!((tried.before, tried.after), (vec![Some(12), Some(16), Some(0)], vec![Some(12), Some(18), Some(-6)]));
    assert_eq!(sheet.steps().unwrap().len(), 6);
    // Three times the same input counts as three. Whether inputs differ enough is for the one who asks.
    let tried = sheet.publish(1, &[2, 2, 2]).unwrap();
    assert_eq!((tried.verdict, sheet.published(), sheet.shown()), (Verdict::Accepted, Some(1), Some(12)));
    sheet.put_in(3).unwrap();
    assert_eq!((sheet.shown(), plain(3)), (Some(18), 16));
    // Asked again with another input, the recorded trial fails. What is in use stays until it is taken back.
    let again = sheet.ask_again(&[2, 2, 2, 3]).unwrap();
    assert_eq!((again.verdict, again.differs, sheet.published()), (Verdict::Rejected, Some(3), Some(1)));
    assert!(sheet.try_out(0, &[2, 3, -1]).is_err());
    sheet.take_back().unwrap();
    assert_eq!((sheet.shown(), sheet.steps().unwrap().len()), (Some(16), 6));
    let tried = sheet.publish(0, &[2, 3, -1]).unwrap();
    assert_eq!((tried.verdict, sheet.shown()), (Verdict::Accepted, Some(16)));
}
