//! Could a span pass the screen by chance? Shuffle every byte of the 100-story
//! lesson, cut it back into the original story lengths, fit, and count the
//! candidates recorded in the first 80 stories and those that pass.
//! Row 0 is the lesson as written. Rows 1 to 64 use Fisher-Yates with
//! SplitMix64 seeds 1 to 64. record.py copies this file into the QLM
//! checkout as crates/qlm-api/examples/shuffled.rs and runs it.
use qlm_api::lexical::{Model, Result};
use std::{collections::BTreeMap, path::PathBuf};
fn main() -> Result<()> {
    let root = PathBuf::from(std::env::args().nth(1).unwrap());
    let lines = include_str!("../../../examples/data/vocabulary.txt")
        .lines()
        .cycle()
        .take(100)
        .collect::<Vec<_>>();
    let original = lines.concat().into_bytes();
    assert!(original.is_ascii());
    println!("seed_0_is_original,bytes,recorded,passed,recorded_multibyte,passed_multibyte");
    for seed in 0u64..=64 {
        let mut state = seed;
        let mut bytes = original.clone();
        if seed > 0 {
            for i in (1..bytes.len()).rev() {
                state = state.wrapping_add(0x9e3779b97f4a7c15);
                let mut x = state;
                x = (x ^ (x >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
                x = (x ^ (x >> 27)).wrapping_mul(0x94d049bb133111eb);
                let j = (x ^ (x >> 31)) % (i as u64 + 1);
                bytes.swap(i, j as usize);
            }
        }
        let mut cursor = 0;
        let docs: Vec<String> = lines
            .iter()
            .map(|line| {
                let start = cursor;
                cursor += line.len();
                String::from_utf8(bytes[start..cursor].to_vec()).unwrap()
            })
            .collect();
        assert_eq!(cursor, original.len());
        let path = root.join(format!("fit-{seed}.db"));
        let p1 = Model::fit(&path, &docs[..1], &|| false)?;
        let p10 = Model::append(&path, &p1, &docs[1..10], &|| false)?;
        let pin = Model::append(&path, &p10, &docs[10..], &|| false)?;
        let m = Model::open(&path, &pin, &|| false)?;
        assert_eq!(m.stories(), docs);
        let mut seen = BTreeMap::new();
        for (story, text) in docs.iter().take(80).enumerate() {
            for end in 1..=text.len() {
                for e in m.spans_at(story, end)? {
                    // Nothing is withdrawn here, so passing and contributing agree.
                    assert_eq!(e.contributes, e.passes_screen);
                    seen.insert(e.key, e.contributes);
                }
            }
        }
        println!(
            "{seed},{cursor},{},{},{},{}",
            seen.len(),
            seen.values().filter(|&&x| x).count(),
            seen.keys().filter(|s| s.len() > 1).count(),
            seen.iter().filter(|(s, b)| s.len() > 1 && **b).count()
        );
    }
    Ok(())
}
