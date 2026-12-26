# knotrail.org

The Knotrail website, built with HAUSE on the same stack as vindex3.org.

## Who each page is for

- **Home and Get started** are for someone who has never heard of Knotrail. One idea, one picture, one thing to press. If it needs a paragraph, it belongs on another page.
- **The problem** (computational graphs: what does a change affect?) is on the home page and at the top of How it works, from `src/components/Problem.tsx`.
- **The main sections** are in the top bar and drawn on the home page. The menu lists every page except the individual answers and guides.
- **The eleven chapters** explain one idea each, in three acts: the graph, the change, the evidence. They live in `src/data/chapters.ts`.
- **Questions** give one short answer each, with the passage it rests on.
- **Graphs that wait** replays the recorded `knotrail live` session. The words are in `src/data/live.ts`, the values in `runs.json`.
- **From VINDEX3** describes the unreleased `v3k` adapter. Its sizes were recorded on real containers in `src/data/vindex3.json`. Update the page when the adapter ships.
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
| `src/data/operations.json` | The 45 operation guides, at their own commit | `npm run sync:operations -- ../../knotrail v0.3.1` |
| `src/data/runs.json` | Output of the released CLI and examples | `npm run record -- ../../knotrail` |
| `src/fonts` | Fraunces, Inter and Geist Mono, Latin only, with their licence | Copied from the first Knotrail site |
| `public/app` | Workbench v0.3.0, drawing its own windows | Replace by hand when the app changes |
| `public/tutorials` | The app screens and live CLI replies, captioned from `src/data/tutorials.json` | `python3 scripts/tutorials.py path/to/knotrail` |
| `hause.lock.json` | HAUSE at one commit | See HAUSE's SYNC.md |

Everything describes v0.3.1. The app screens are from v0.3.0, and the app did not change. For a new release, run the three refresh commands from a clean checkout of its tag, then search `src` for the old version number. Wait until the crates are on crates.io, because the install guide names the version a reader will get.

Benchmark tables and quoted passages are read from `docs.json`. If a guide's heading changes, the build fails until the page that quotes it is updated.

The browser examples use a small reader in `src/lib`. Tests replay every recorded CLI command through it and compare the text exactly. It covers the demo grid only.

## Deploy

Fly.io, app `knotrail-org`, from the Dockerfile. Deploy from this folder with `fly deploy --remote-only --build-arg GIT_COMMIT=$(git rev-parse HEAD) --build-arg BUILD_DATE=$(date -u +%Y-%m-%d)`. The workflow does the same when started by hand, once the repository is on GitHub with a `FLY_API_TOKEN` secret.

The site before this one is kept at the git tag `first-site`.
