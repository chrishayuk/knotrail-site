# knotrail.org

The Knotrail website, built with HAUSE on the same stack as vindex3.org.

## Who each page is for

- **Home and Get started** are for someone who has never heard of Knotrail. One idea, one picture, one thing to press. If it needs a paragraph, it belongs on another page.
- **The problem** (computational graphs: what does a change affect?) is on the home page and at the top of How it works, from `src/components/Problem.tsx`.
- **The main sections** are in the top bar and drawn on the home page. The menu lists every page except the individual answers and guides.
- **The eleven chapters** explain one idea each, in three acts: the graph, the change, the evidence. They live in `src/data/chapters.ts`.
- **Questions** give one short answer each, with the passage it rests on.
- **Demos** puts every picture you can press on one page. New demos go there first. It says which ones are recorded and which are drawings.
- **Stop and carry on, Change the past, Forget everything and What Knotrail remembers** run one small shop from `playground/restart` in the browser. What they do is Knotrail's own `Repository` and `Sessions`, and every count of steps comes from the engine. `src/lib/restart.ts` is the way in.
- **When something goes wrong** replays recordings in `src/data/recovery.json`. Each scenario is one line in `src/data/scenarios.mjs`. Take the line out, record again, and the scenario is gone from the page.
- **What is new** is about the newest release. For the next one, move it to an address with its version, as `/new-in-0-9`, and write a new one. **Move from v0.9** and **Move from v0.8** stay.
- **Hold less in memory** explains the three limits on memory for someone who doesn't know Knotrail, and **Learned from a mistake** what doubt is. Both quote the guides, so check their figures against `docs/performance.md` and `docs/compute.md` at each release.
- **v0.10 against v0.9** gives both sides of the measurements at the same size. `src/data/compare.ts` picks the rows and reads every figure from the guide.
- **What can be used** is one table, `src/data/status.ts`. The record and the conformance page show it, and the exact words about the stability of the format are there too.
- **Graphs that wait** replays the recorded `knotrail live` session. The words are in `src/data/live.ts`, the values in `runs.json`.
- **From VINDEX3** describes the importer in `importers/vindex3`, which is only in the source. Its sizes were recorded with the `inspect` example on real containers in `src/data/vindex3.json`. Update the page when the crate is published.
- **File format and Inside the file** draw what a real repository holds, read from its tables by the recorder. The guide to the files of v0.8 and before is drawn from a real one through `src/lib/old-snapshot.ts`.
- **A hundred thousand steps** runs `playground/held` twice in the browser, with and without a limit on results in memory. The figures for 100,000 steps are recorded and come from the guide through `src/data/compare.ts`. `src/lib/held.ts` is the way in.
- **How much should I remember?** corrects one mistake in the same `playground/held`. The visitor chooses the limit and how far back it was, and every count comes from the engine.
- **When learning goes wrong** runs `playground/doubt`: two builds of one program with the same version, one of them wrong. Doubt, refusal and learning again are Knotrail's own. `src/lib/doubt.ts` is the way in.
- **What happens when you forget?** runs `playground/remains` twice: scales that learn, let their results go, are corrected and keep both histories, and second ones that let nothing go. The page shows how many steps ran only because their results were gone. `src/lib/remains.ts` is the way in.
- **Try it, Tutorials and Commands** show the same small change three ways: press a button, watch it, type it. Try it runs the real `knotrail` command line tool, built for the browser as `public/knotrail.wasm`.
- **Docs** are the project's own guides, unedited, each with a plain introduction from `src/data/plain.ts`.

- **Knotrail Learn** (`/learn`) runs `playground/lessons` in the browser: two learners that know the same rule, one of which may not build on it. The comparison is `compare` of the published `knotrail-learn` crate. The four studies below it come from the project's own reports, and each says that it is one chosen case. `src/lib/lessons.ts` is the way in. `cargo run --example teach -- "big and striped" 52` in `playground/lessons` teaches them any rule, and the page tells readers to try it. The first program on the page is `examples/first.rs` there, copied with its output into `src/data/learn-program.json`. The kinds of learning on the page come from `src/data/learn-worlds.json`, an unchanged copy of the engine's `experiments/learn/reports/native.json`. `/learns` is another page: one graph that learns.
- **Knotrail Zero** (`/zero`) is a place of its own, dark in both modes. Its pages play the frozen players of the experiments in the browser. Anything played there is live and is never added to a recorded result. Recorded results say how many games they rest on, and that the players were chosen. The first championship stays as it was at `/zero/championship/i`. `/zero/discovery/present` and `/zero/championship/present` are for filming, and give no result away before it is asked for.

## Run it

```sh
npm ci
npm run dev
npm test
npm run build
```

## Where the facts come from

| File | Source | Refresh |
|---|---|---|
| `src/data/docs.json` | The guides at one Knotrail commit | `npm run sync:docs -- ../../knotrail` |
| `src/data/later.json` | Guides that were corrected on Knotrail's main after the release. Their pages show the new text, and say so above it. Quotes are taken from it too. `CORRECTED` in `src/data/docs.ts` names the guides and the one commit, and `check:release` refuses any other | `npm run sync:later -- ../../knotrail COMMIT compute cli session-format changelog`. The guides of the next release take them away |
| `src/data/operations.json` | The 46 operation guides, at their own commit | `npm run sync:operations -- ../../knotrail` |
| `src/data/runs.json` | Output of the released CLI and examples | `npm run record -- ../../knotrail` |
| `src/data/recovery.json` | A saved shop that is killed, robbed and damaged, and what Knotrail does | `npm run record:recovery -- ../../knotrail` |
| `src/data/million.json` | The memory of the process from the release measurement, and Knotrail's example `memory` with 100000, built against each released crate | By hand, for `/compare-0-9` |
| `public/*.wasm`, `src/data/wasm.json` | Every program in `playground`, and the command line tool. Runs their tests first | `node scripts/wasm.mjs ../../knotrail`, with zig and `rustup target add wasm32-wasip1` |
| `src/fonts` | Fraunces, Inter and Geist Mono, Latin only, with their licence | Copied from the first Knotrail site |
| `public/app` | Workbench v0.10.0, drawing its own windows | `scripts/app-screens.sh /path/to/knotrail`, then `python3 scripts/tutorials.py` for the videos |
| `public/tutorials` | The app screens, captioned from `src/data/tutorials.json` | `python3 scripts/tutorials.py` |
| `src/data/glimmer.json` | The steps of Glimmer and one recorded change, without weights | `python3 scripts/glimmer.py`, with the four files it names |
| `public/sudoku.wasm` | `cd playground/sudoku && cargo test --release && cargo build --release --lib --target wasm32-wasip1`, then copy `target/wasm32-wasip1/release/sudoku.wasm`. It pins the released crate, so change its version with `VERSION` |
| `public/games.wasm` | The same in `playground/games`, for the adder and the maze |
| `public/stories.wasm` | The same in `playground/stories`, for the small AI |
| `public/steps.wasm` | The same in `playground/steps`, for the steps that are left alone. The page runs 100,000 steps and quotes the million from `runs.json` |
| `public/inside.wasm` | The same in `playground/inside`, for the language model as a graph, and in `src/learn` for the same model learning while it reads (`/reads`), which is Knotrail's example `trained_learner`. Its arithmetic is a copy of LARQL's reference backend, written out in `src/model.rs` |
| `public/tinystories-1m/` | What `/inside` fetches: `config.json` and `merges.txt` of TinyStories 1M as published, and `model.safetensors` with the numbers unchanged and the tensors that the graph does not read left out. `node scripts/trim-tinystories.mjs IN.safetensors OUT.safetensors` makes it from the model's safetensors file. The licence is in `public/tinystories-licence.txt` |
| `public/held.wasm` | The same in `playground/held`, for the meters with a limit on memory. It counts the bytes that it asks for |
| `public/doubt.wasm` | The same in `playground/doubt`, for the scales that learn something wrong. It has a repository, so it is built like `learner.wasm` |
| `public/lessons.wasm` | The same in `playground/lessons`, for the two learners of `/learn`. Each release of `knotrail-learn` names one release of Knotrail, so a new `VERSION` needs a new one of both |
| `public/remains.wasm` | The same in `playground/remains`, for the scales that forget. It has a repository, so it is built like `learner.wasm` |
| `public/timelines.wasm` | The same in `playground/timelines`, for the two timelines |
| `public/replace.wasm` | The same in `playground/replace`, for the part that is replaced |
| `src/lib/files.ts` | The files that `learner.wasm` asks its host for, held in memory. Knotrail's repository is SQLite, so building the learner for the browser needs a C compiler for WASI. With zig installed: `CC_wasm32_wasip1=$PWD/playground/cc/zig-cc AR_wasm32_wasip1=$PWD/playground/cc/zig-ar cargo build --release --lib --target wasm32-wasip1` in `playground/learner`. `scripts/wasm.mjs` does this |
| `public/learner.wasm`, `public/restart.wasm` | The same in `playground/learner`, for the graph that learns, and in `playground/restart`, for the shop that is stopped |
| `public/knotrail.wasm` | The `knotrail` command line tool itself, built the same way from the engine's checkout |
| `public/tinystories.bin`, `src/data/tinystories.json` | `scripts/tinystories.py`, from TinyStories 1M on Hugging Face. MIT, see `public/tinystories-licence.txt` |
| `src/data/program.json` | `node scripts/first-program.mjs`, from `playground/start` |
| `public/zero`, `src/data/zero/*.json` | Zero's engine, players, history and recorded results, from the Zero repository: `web/build.sh SITE HISTORY_DIR`. It runs the engine's tests first. The championship's games are copied as they were recorded, and the site's test plays all of them again. Zero is built on Knotrail v0.8.0, the version of its experiments, so `check:release` leaves it alone and `tests/zero.test.ts` checks it instead. `LICENSE.txt` and `NOTICE.txt` are kept by hand |
| `public/zero/iii`, and `championship2.json`, `board2.json`, `discovery.json` in `src/data/zero` | Zero III and its records, from the Zero repository at `61b2781`. The program only names a column, so no page shows visits or values for it. `tests/discovery.test.ts` compares it with the native program's moves in `tests/fixtures/zero-iii.json` and replays its games. The search in `src/lib/zero/miner.ts` and the rule in `rule.ts` are written again for the page and tested against the records |
| `public/zero/championship-iv`, `src/data/zero/championship4.json` | `results/general/official` and `results/general/field` of the Zero repository. `tests/championship4.test.ts` plays every game again and recounts the score |
| `hause.lock.json` | HAUSE at one commit | See HAUSE's SYNC.md |

### For a new release

The Docker build runs `npm run check:release`. It refuses a site whose guides, recordings or programs come from anything but the tag of `VERSION`. Recordings made from another commit say `"draft": true` in their data.

Write what is new for `HISTORY` in `scripts/release-notes.json` before the release. Once both crates are on crates.io and the Mac app is attached to the release:

```sh
git clone --branch vX.Y.Z https://github.com/chrishayuk/knotrail /tmp/knotrail-release
export CARGO_TARGET_DIR=/tmp/knotrail-release-target
npm ci
npm run release -- /tmp/knotrail-release
```

This sets `VERSION`, and `APP_VERSION` with the SHA-256 of its download if the release has the app, pins every program in `playground` to the release, adds the entry to `HISTORY`, refreshes the guides, operations and recordings, builds every program for the browser, and runs the tests, the build and `check:release`. It changes nothing if the crates or the tag are missing. It needs zig and `rustup target add wasm32-wasip1`.

Then read `git diff` and the changelog. Pages that say "new in" should name the right version. Before a release of the site, and again on the live site after it:

- Look at every changed page at the width of a desktop and of a phone, dark and light.
- Press through the demos in Chromium, Firefox and WebKit, which is the engine of Safari: `python3 scripts/press.py http://localhost:3000`, then with `https://knotrail.org`. It needs `pip install playwright` and `playwright install chromium firefox webkit`. A browser that does not start counts as a fault, so open the site there by hand.
- Follow the links to other sites. The tests only know our own.

Then commit and deploy.

A panic message in a program names its source file. `scripts/wasm.mjs` leaves out where that file was on your computer, and a test looks for such places in every file of `public`. So build with the script, also a single program.

To rehearse before a release, do the same with a copy of this folder and any clean checkout, and add `--trial`. What a trial makes is refused by `check:release`.

The app screens are from v0.10.0. If the app changes, run `scripts/app-screens.sh` with a clean checkout, then `python3 scripts/tutorials.py`, and set `SCREENS` in `src/components/Video.tsx`. No window appears on the screen. It needs Xcode, `cwebp` and FFmpeg.

The Mac page links to `Knotrail-Workbench-VERSION-macos.zip` on a GitHub release. Not every release has it, so set `APP_VERSION` in `src/data/version.ts` to the newest one that does.

Benchmark tables and quoted passages are read from `docs.json`. If a guide's heading changes, the build fails until the page that quotes it is updated.

A test gives every recorded CLI command to the tool in `public/knotrail.wasm` and compares the text exactly.

## Deploy

Fly.io, app `knotrail-org`, from the Dockerfile. Deploy from this folder with `fly deploy --remote-only --build-arg GIT_COMMIT=$(git rev-parse HEAD) --build-arg BUILD_DATE=$(date -u +%Y-%m-%d)`. The workflow does the same when started by hand, once the repository is on GitHub with a `FLY_API_TOKEN` secret.

The site before this one is kept at the git tag `first-site`.
