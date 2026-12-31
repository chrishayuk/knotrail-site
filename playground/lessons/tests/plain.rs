use lessons::{cards::*, search, teach, Topic, TARGET};
use std::collections::HashSet;

fn tried(trace: &knotrail_learn::Trace) -> (u64, bool) {
    let step = &trace.steps[0].result;
    (step["tried"].as_u64().unwrap(), !step["rule"].is_null())
}

#[test]
fn both_know_the_same_until_the_lesson() {
    for topic in [Topic::Related, Topic::Unrelated] {
        for budget in [1, 40, 52, 100] {
            let pair = teach(topic, budget).unwrap();
            let (a, b) = (&pair.control, &pair.withheld);
            assert_eq!(a.initial, b.initial);
            assert_eq!((&a.ready.output, &a.ready.pin, &a.ready.measures), (&b.ready.output, &b.ready.pin, &b.ready.measures));
            assert!(a.ready.eligible && !b.ready.eligible);
            // The known rule still sorts all sixteen cards in both, before and after.
            for seen in [&a.ready, &b.ready, &a.end, &b.end] {
                assert!(seen.measures[..CARDS].iter().all(|m| m.1 == Some(1)));
            }
            assert!(a.steps[0].used.offers(TARGET) && !b.steps[0].used.offers(TARGET));
            assert_eq!(a.steps[0].used.evidence, b.steps[0].used.evidence);
            assert!(pair.control_replay_exact && pair.withheld_replay_exact);
        }
    }
}

#[test]
fn building_on_the_rule_helps_with_one_lesson_and_costs_in_the_other() {
    let at = |topic, budget| { let p = teach(topic, budget).unwrap(); (tried(&p.control), tried(&p.withheld), p.withheld_minus_control) };
    let (a, b, change) = at(Topic::Related, 40);
    assert_eq!((a, b), ((16, true), (40, false)));
    assert_eq!((change.equal, change.lost_coverage, change.degraded), (16, 16, 0));
    let (a, b, change) = at(Topic::Unrelated, 52);
    assert_eq!((a, b), ((52, false), (49, true)));
    assert_eq!((change.equal, change.gained_coverage), (16, 16));
    // With enough ideas both learn both, and then nothing that is measured differs.
    for (topic, ideas) in [(Topic::Related, (16, 61)), (Topic::Unrelated, (57, 49))] {
        let (a, b, change) = at(topic, 100);
        assert_eq!(((a.0, b.0), a.1 && b.1, change.equal), (ideas, true, 32));
    }
}

/// The same search, written another way: list every idea first, then look where the goal is.
#[test]
fn the_count_of_ideas_agrees_with_a_plain_list() {
    let table = |i: usize| (0..CARDS).filter(|&c| has(c, i)).fold(0u16, |all, c| all | 1 << c);
    let own: Vec<_> = (0..8).map(|i| (quality(i), table(i))).collect();
    let mut with = vec![(KNOWN, table(0) & table(2))];
    with.extend(&own);
    for parts in [own, with] {
        let mut list: Vec<u16> = vec![];
        let mut seen: HashSet<u16> = [0, u16::MAX].into();
        list.extend(parts.iter().map(|p| p.1).filter(|t| seen.insert(*t)));
        let mut from = 0;
        for _ in 0..2 {
            let to = list.len();
            for i in from..to {
                for both in [true, false] {
                    for p in &parts {
                        let t = if both { list[i] & p.1 } else { list[i] | p.1 };
                        if seen.insert(t) { list.push(t); }
                    }
                }
            }
            from = to;
        }
        for (i, goal) in list.iter().enumerate() {
            let n = i as u64 + 1;
            assert_eq!(search(&parts, *goal, 1_000).0, n);
            assert!(search(&parts, *goal, n).1.is_some());
            if n > 1 { assert!(search(&parts, *goal, n - 1).1.is_none()); }
        }
    }
}

#[test]
fn a_lesson_of_your_own_is_taught_like_the_others() {
    for (topic, budget) in [(Topic::Related, 40), (Topic::Unrelated, 52)] {
        let cards = (0..CARDS).filter(|&c| topic.yes(c)).fold(0, |all, c| all | 1 << c);
        let (own, same) = (teach(Topic::Own(cards), budget).unwrap(), teach(topic, budget).unwrap());
        assert_eq!((tried(&own.control), tried(&own.withheld)), (tried(&same.control), tried(&same.withheld)));
        assert_eq!(own.withheld_minus_control, same.withheld_minus_control);
    }
}

/// /learn shows what the example says about "amber and round and small".
#[test]
fn the_page_quotes_the_example() {
    let cards = (0..CARDS).filter(|&c| has(c, 0) && has(c, 2) && has(c, 5)).fold(0, |all, c| all | 1 << c);
    let pair = teach(Topic::Own(cards), 40).unwrap();
    assert_eq!((tried(&pair.control), tried(&pair.withheld)), ((11, true), (40, false)));
}
