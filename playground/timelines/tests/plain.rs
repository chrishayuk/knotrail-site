//! The café on plain numbers, with nothing of Knotrail in it, says what every
//! day of every timeline must be.
use timelines::{Change, Day, Timelines, CUP, FAIR, FAR, NEAR, TARGET, WEEK};

/// One timeline by hand: where orders went on each day, and what people wanted.
fn plain(far: &[bool], wanted: &[i64]) -> Vec<Day> {
    let (mut days, mut left, mut total): (Vec<Day>, i64, i64) = (vec![], TARGET, 0);
    for day in 0..far.len() {
        let order = |back: usize, from_far: bool| day.checked_sub(back).map(|d: usize| days[d]).filter(|d: &Day| d.ordered_far == from_far).map_or(0, |d| d.ordered);
        let arriving = order(1, false) + order(2, true);
        let on_hand = left + arriving;
        let served = wanted[day].min(on_hand);
        left = on_hand - served;
        let ordered = (TARGET - left - order(1, true)).max(0);
        let ordered_far = far[day] && ordered > 0;
        let profit = served * CUP - ordered * if ordered_far { FAR } else { NEAR };
        total += profit;
        days.push(Day { wanted: wanted[day], far: far[day], arriving, served, turned_away: wanted[day] - served, left, ordered, ordered_far, profit, total });
    }
    days
}
fn week(days: usize) -> Vec<i64> {
    (0..days).map(|d| WEEK[d % 7]).collect()
}
fn days(all: &Timelines, line: usize) -> Vec<Day> {
    (0..all.days).map(|d| all.lines[line].day(d)).collect()
}
#[test]
fn two_timelines_are_what_plain_numbers_give_and_go_on_apart() {
    let mut all = Timelines::new().unwrap();
    for _ in 0..5 {
        all.next_day().unwrap();
    }
    assert_eq!(days(&all, 0), plain(&[false; 5], &week(5)));
    // The near supplier always delivers in time.
    assert_eq!(days(&all, 0).iter().map(|d| d.turned_away).sum::<i64>(), 0);

    // From Tuesday on, orders go to the far supplier. A second timeline appears.
    let work = all.change(1, Change::Supplier).unwrap();
    let far = [false, true, true, true, true];
    assert_eq!(days(&all, 1), plain(&far, &week(5)));
    assert_eq!(days(&all, 0), plain(&[false; 5], &week(5)));
    // Monday was not looked at, and Tuesday's customers were served as before.
    assert_eq!((work.ran[0], work.kept[0]), (0, 0));
    assert!(work.ran[1] > 0 && work.ran[1] < 10, "{work:?}");
    assert!(work.copied > 0);
    // The far supplier is cheaper, and by Friday people are turned away.
    let (near, other) = (days(&all, 0), days(&all, 1));
    assert!(other.iter().map(|d| d.turned_away).sum::<i64>() > 0, "{other:?}");
    assert_ne!(near[4].total, other[4].total);

    // Both go on, each with its own supplier. The second one goes back to the near one.
    assert!(all.lines[1].far && !all.lines[0].far);
    all.order_from(1, false).unwrap();
    all.next_day().unwrap();
    all.next_day().unwrap();
    assert_eq!(days(&all, 0), plain(&[false; 7], &week(7)));
    assert_eq!(days(&all, 1), plain(&[false, true, true, true, true, false, false], &week(7)));

    // A street fair on Wednesday, in the second timeline only.
    let work = all.change(2, Change::Fair).unwrap();
    let mut wanted = week(7);
    wanted[2] += FAIR;
    assert_eq!(days(&all, 1), plain(&[false, true, true, true, true, false, false], &wanted));
    assert_eq!(days(&all, 0), plain(&[false; 7], &week(7)));
    assert_eq!((work.copied, work.ran[0] + work.ran[1]), (0, 0));
    // No fair after all.
    all.change(2, Change::Fair).unwrap();
    assert_eq!(days(&all, 1), plain(&[false, true, true, true, true, false, false], &week(7)));
}
#[test]
fn a_change_that_changes_no_number_is_not_followed() {
    let mut all = Timelines::new().unwrap();
    for _ in 0..7 {
        all.next_day().unwrap();
    }
    // On Sunday evening: the supplier of the last day. Only that order can differ.
    let work = all.change(6, Change::Supplier).unwrap();
    assert_eq!(work.ran[..6].iter().sum::<usize>(), 0);
    assert_eq!(days(&all, 1)[..6], days(&all, 0)[..6]);
    for line in 0..2 {
        println!("{:?}", days(&all, line).iter().map(|d| (d.left, d.ordered, d.turned_away, d.total)).collect::<Vec<_>>());
    }
}
