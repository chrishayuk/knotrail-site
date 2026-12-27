# knotrail.org

The Knotrail website, built with HAUSE on the same stack as vindex3.org.

## Who each page is for

- **Home and Get started** are for someone who has never heard of Knotrail. One idea, one picture, one thing to press. If it needs a paragraph, it belongs on another page.
- **The problem** (computational graphs: what does a change affect?) is on the home page and at the top of How it works, from `src/components/Problem.tsx`.
- **The main sections** are in the top bar and drawn on the home page. The menu lists every page except the individual answers and guides.
- **The eleven chapters** explain one idea each, in three acts: the graph, the change, the evidence. They live in `src/data/chapters.ts`.
- **Questions** give one short answer each, with the passage it rests on.
- **Demos** puts every picture you can press on one page. New demos go there first. It says which ones are recorded and which are drawings.
- **Graphs that wait** replays the recorded `knotrail live` session. The words are in `src/data/live.ts`, the values in `runs.json`.
- **From VINDEX3** describes the importer in `importers/vindex3`, which is only in the source. Its sizes were recorded with the `inspect` example on real containers in `src/data/vindex3.json`. Update the page when the crate is published.
- **File format** draws the real example file and explains its parts. The layout comes from `src/lib/snapshot.ts`, not from the page.
- **Try it, Tutorials and Commands** show the same small change three ways: press a button, watch it, type it.
- **Docs** are the project's own guides, unedited, each with a plain introduction from `src/data/plain.ts`.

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
| `src/data/operations.json` | The 46 operation guides, at their own commit | `npm run sync:operations -- ../../knotrail` |
| `src/data/runs.json` | Output of the released CLI and examples | `npm run record -- ../../knotrail` |
| `src/fonts` | Fraunces, Inter and Geist Mono, Latin only, with their licence | Copied from the first Knotrail site |
| `public/app` | Workbench v0.5.1, drawing its own windows | Replace by hand when the app changes |
| `public/tutorials` | The app screens and live CLI replies, captioned from `src/data/tutorials.json` | `python3 scripts/tutorials.py path/to/knotrail` |
| `src/data/glimmer.json` | The steps of Glimmer and one recorded change, without weights | `python3 scripts/glimmer.py`, with the four files it names |
| `public/sudoku.wasm` | `cd playground/sudoku && cargo test --release && cargo build --release --lib --target wasm32-wasip1`, then copy `target/wasm32-wasip1/release/sudoku.wasm`. It pins the released crate, so change its version with `VERSION` |
| `public/games.wasm` | The same in `playground/games`, for the adder and the maze |
| `public/stories.wasm` | The same in `playground/stories`, for the small AI |
| `public/steps.wasm` | The same in `playground/steps`, for the steps that are left alone. It names a commit too. The page runs 100,000 steps and quotes the million from `runs.json` |
| `public/inside.wasm` | The same in `playground/inside`, for the language model as a graph. It names a commit too. Its arithmetic is a copy of LARQL's reference backend, written out in `src/model.rs` |
| `public/tinystories-1m/` | What `/inside` fetches: `config.json` and `merges.txt` of TinyStories 1M as published, and `model.safetensors` with the numbers unchanged and the tensors that the graph does not read left out. `node scripts/trim-tinystories.mjs IN.safetensors OUT.safetensors` makes it from the model's safetensors file. The licence is in `public/tinystories-licence.txt` |
| `public/timelines.wasm` | The same in `playground/timelines`, for the two timelines. It names a commit too |
| `public/replace.wasm` | The same in `playground/replace`, for the part that is replaced. It names a commit too |
| `src/lib/files.ts` | The files that `learner.wasm` asks its host for, held in memory. Knotrail's repository and archive are SQLite, so building the learner for the browser needs a C compiler for WASI. With zig installed: `CC_wasm32_wasip1=$PWD/playground/cc/zig-cc AR_wasm32_wasip1=$PWD/playground/cc/zig-ar cargo build --release --lib --target wasm32-wasip1` in `playground/learner` |
| `public/learner.wasm` | The same in `playground/learner`, for the graph that learns. **It names a commit of Knotrail until v0.8.0 is released.** Then pin `version = "=0.8.0"`, build it again, and the release check passes |
| `public/tinystories.bin`, `src/data/tinystories.json` | `scripts/tinystories.py`, from TinyStories 1M on Hugging Face. MIT, see `public/tinystories-licence.txt` |
| `src/data/program.json` | `node scripts/first-program.mjs`, from `playground/start` |
| `hause.lock.json` | HAUSE at one commit | See HAUSE's SYNC.md |

### For a new release

The Docker build runs `npm run check:release`, so a site recorded from an unreleased version cannot be deployed. Once both crates are on crates.io:

1. Check out the release tag in a clean folder and run the three refresh commands with it.
2. Set `VERSION` in `src/data/version.ts`, and add the release with its date to `HISTORY` in `src/data/citation.ts`.
3. Read the changelog again. Pages that say "new in" should name the right version.
4. Run `npm run check:release`, the tests and the build. Then deploy.

The app screens are from v0.5.1, and the app has not changed up to v0.7.7. Take new ones if the app changes.

The Mac page links to `Knotrail-Workbench-VERSION-macos.zip` on a GitHub release. Not every release has it, so set `APP_VERSION` in `src/data/version.ts` to the newest one that does.

Benchmark tables and quoted passages are read from `docs.json`. If a guide's heading changes, the build fails until the page that quotes it is updated.

The browser examples use a small reader in `src/lib`. Tests replay every recorded CLI command through it and compare the text exactly. It covers the demo grid only.

## Deploy

Fly.io, app `knotrail-org`, from the Dockerfile. Deploy from this folder with `fly deploy --remote-only --build-arg GIT_COMMIT=$(git rev-parse HEAD) --build-arg BUILD_DATE=$(date -u +%Y-%m-%d)`. The workflow does the same when started by hand, once the repository is on GitHub with a `FLY_API_TOKEN` secret.

The site before this one is kept at the git tag `first-site`.
