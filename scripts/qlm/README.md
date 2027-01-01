# QLM recordings

The QLM pages show recorded results. `record.py` makes every one of them from a checkout of [QLM](https://github.com/chrishayuk/qlm) at `a176b399` (lexical-native-v4, Knotrail 0.11.0). From the site root:

    git clone https://github.com/chrishayuk/qlm ../qlm-recording
    git -C ../qlm-recording checkout a176b399ea39382be320ca7dc558947ff4987139
    python3 scripts/qlm/record.py ../qlm-recording
    npm test

It builds the QLM command line tool and two example programs with `cargo build --release --locked`, then writes:

| File | What it holds |
|---|---|
| `src/lib/qlm/guide.json` | The four guided exercises on the 100-story lesson |
| `src/lib/qlm/measured.json` | One full report for `unhappiness` |
| `src/lib/qlm/snapshots.json` | Fourteen spans at six stops, 1 to 100,000 stories |
| `src/lib/qlm/vocabulary.json` | Every contributing span met in the lesson's ten lines |
| `src/lib/qlm/interventions.json` | The next-byte distribution before and after each span is withdrawn, and restored |
| `src/lib/qlm/variants.json` | The `happy` control and the second next-word prompt |
| `src/lib/qlm/lesson.json` | The default word model followed for ten words from six prompts |
| `public/qlm/shuffled-lesson.csv` | The shuffle test, from `shuffled.rs` |

All of it comes from two synthetic files in that repository, `examples/data/vocabulary.txt` and `examples/data/lesson.txt`. The script copies `shuffled.rs` into the checkout to build it and removes it again. It prints the counts that the prose quotes. `tests/qlm.test.ts` holds the same counts.

`src/lib/qlm/pieces.json` is not made here. It records two subword tokenizers on two sentences and does not depend on QLM.

## What changed on 1 January 2027

The recordings moved from the Foundation 2 preview build `c865be85` to QLM `a176b399`.

- A span's gain is now measured against the shorter suffixes that passed, as the predictor uses them. Gains of many spans changed. In the lesson, 361 spans pass where 355 did.
- Shuffle test: 1,290 of 25,312 recorded candidates pass (5.10%), where 1,221 did (4.82%). All 64 shuffles still have a passing piece.
- The fourteen spans at the six stops have the same decisions. The withdrawals, the next-word rankings, the invented word and the word model's lesson give the same numbers. Every graph revision has a new identity.
- The tool reports `contributes` where it reported `enabled`, and `contributing` and `recorded` where it reported `retained` and `rejected`.
