# QLM recordings

The QLM pages show recorded results. `record.py` makes every one of them from a checkout of [QLM](https://github.com/chrishayuk/qlm) at `9057712e` (lexical-native-v6, Knotrail 0.11.0). From the site root:

    git clone https://github.com/chrishayuk/qlm ../qlm-recording
    git -C ../qlm-recording checkout 9057712e247950272f9bd5aed080f377e042847d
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
| `src/lib/qlm/variants.json` | The control words `happy`, `girl`, `bird` and `zog` for the invented-word exercise, and the second next-word prompt |
| `src/lib/qlm/sources.json` | The five word and prompt sources, and the next-word prompt with each one switched off |
| `src/lib/qlm/lesson.json` | The default word model followed for ten words from six prompts |
| `public/qlm/shuffled-lesson.csv` | The shuffle test, from `shuffled.rs` |

All of it comes from two synthetic files in that repository, `examples/data/vocabulary.txt` and `examples/data/lesson.txt`. The script copies `shuffled.rs` into the checkout to build it and removes it again. It prints the counts that the prose quotes. `tests/qlm.test.ts` holds the same counts.

`src/lib/qlm/pieces.json` is not made here and does not depend on QLM. It records two subword tokenizers on two sentences, and GPT-4o's published tokenizer (`o200k_base`) on those and on ` unhappiness` with a space in front. `python3 scripts/qlm/pieces_gpt.py` remakes the GPT-4o entries and needs `pip install tiktoken`.

The small tokenizer on the tokenisation page is computed in the browser by `src/lib/qlm/bpe.ts` from the same ten lines. Nothing is recorded for it.

## What changed on 1 January 2027

The recordings moved from the Foundation 2 preview build `c865be85` to QLM `a176b399`.

- A span's gain is now measured against the shorter suffixes that passed, as the predictor uses them. Gains of many spans changed. In the lesson, 361 spans pass where 355 did.
- Shuffle test: 1,290 of 25,312 recorded candidates pass (5.10%), where 1,221 did (4.82%). All 64 shuffles still have a passing piece.
- The fourteen spans at the six stops have the same decisions. The withdrawals, the next-word rankings, the invented word and the word model's lesson give the same numbers. Every graph revision has a new identity.
- The tool reports `contributes` where it reported `enabled`, and `contributing` and `recorded` where it reported `retained` and `rejected`.

## What was added later on 1 January 2027

- Control words: `girl`, `bird` and `zog` join `happy`. QLM continues the story with "happy bird." for all four, and writes the given word first only for `happy`.
- Word sources: each of `history-0` to `history-3` and `prompt` is withdrawn in turn with `qlm tokenization sources`, the prompt is read again with `qlm tokenization inspect`, and the source is restored. The script checks that every number comes back.
- The study figures quoted on the tokenisation page (random letters, and 235 to 165 on ordinary stories) are copied from `docs/lexical-qualification.md` in the QLM checkout. They are not recorded here.

## What changed later on 1 January 2027, for lexical v5

The recordings moved from QLM `a176b399` to `ba8e3db8`.

- Every number, decision, ranking and generated text is the same. Only the identities of the graph revisions changed: 37 pins in `guide.json`, `measured.json`, `snapshots.json` and `variants.json`.
- `measured.json` now carries the word behind each of the ten checks, which the tool has reported since `beef1e5d`.
- In v5 a span states one byte and a link to its shorter parent, and whether it contributes follows from its stored evidence under the stored rule.

## What changed on the evening of 1 January 2027, for lexical v6

The recordings moved from QLM `ba8e3db8` to `9057712e`.

- Every number, decision, ranking and generated text is the same. Only the identities of the graph revisions changed: 46 pins in `guide.json`, `measured.json`, `snapshots.json` and `variants.json`.
- In v6 each word context seen at least twice is stored in the graph, and contexts seen once no longer vote. The lesson repeats its lines, so nothing recorded here depends on a context seen once.

