use language::{Language, Node, Plan};

fn node(kind: &str, data: &str, reads: &[u64]) -> Node {
    Node(kind.into(), data.into(), reads.iter().map(|&r| r as _).collect())
}
#[test]
fn an_answer_waits_for_its_rule_and_comes_back() {
    // Two ways to say one thing, and a second question that needs only one of them.
    let plan = Plan {
        nodes: vec![
            node("Frame", r#"[0,"VOIT",1]"#, &[]),
            node("Frame", r#"[1,"EST","VU","PAR",0]"#, &[]),
            node("Word", "ALICE", &[]),
            node("Word", "BOB", &[]),
            node("Bind", "", &[1, 3, 4]),
            node("Bind", "", &[2, 3, 4]),
            node("All", "", &[5, 6]),
            node("All", "", &[5]),
        ],
        roots: vec![7, 8],
    };
    let mut l = Language::open(plan).unwrap();
    assert_eq!(l.answer(l.roots()[0]).unwrap(), &["ALICE VOIT BOB", "BOB EST VU PAR ALICE"]);
    assert_eq!(l.without([2].into()).unwrap().answers, [None, Some(1)]);
    assert!(l.check().unwrap());
    let back = l.without([].into()).unwrap();
    assert_eq!(back.answers, [Some(2), Some(1)]);
    assert!(back.looked > 0 && l.check().unwrap());
    assert!(l.without([3].into()).is_err(), "a word is no rule");
}
