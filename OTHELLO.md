# Othello website integration

Local review candidate based on website commit `3d2ca0a`. Keep this branch local until both the research release and the site have been reviewed. A build copies everything in `public`, including the example records and model descriptions. Treat any preview as private. This work does not change the Connect Four runtime or its archived players.

## Visit the experiment

The site names the eleven players in `src/data/zero/othello-players.ts`. The engine package keeps its own names, such as VALUE and Direct 0.

Start at `/zero`. The two previews use prepared board states. The Othello worker loads on Play, Arena and Inside. In `/zero/othello`, choose a colour and opponent. Use the arrow keys to navigate the board and Enter or Space to choose a legal move. Enable the inspection panel to see supported evidence. Choose the graph player to intervene on an individual term. Play and Arena run the actual Rust player locally. An adjustable count sets simulations per decision. It does not impose a clock budget.

- `/zero/othello/arena` runs both sides. Pause to inspect a decision, step or replay.
- `/zero/othello/discovery` follows a real game, the heatmap, corner observations, repeated inference and a failed rule.
- `/zero/othello/inference` steps through the recorded rounds on larger boards.
- `/zero/othello/inside` opens on a live experiment. It takes one computation (term 1000) out of Zero V on two boards. On one, a won game is lost. On the other, a lost game is won. Across the 1,024 solved endgames 73 moves change: 6 worse, 9 better, 58 with the same result. The other tabs replay recorded substitutions, opposing consequences, the eight boards, game 6077 and the address intervention.
- `/zero/othello/leaderboard` and `/zero/othello/research` keep distinct pilots and the endgame assessment separate.

Append `/present` to discovery, inference or inside for filming. Left and right step manually, C reveals or conceals, R resets, H toggles controls and F toggles full screen. These presentations use recorded evidence. They never train a model.

VALUE is the competitive search-free reference. Graph experiments involve different historical revisions. The recorded node 305 substitution is specific to its archived programme and population. A disc mark is a learned prediction. The supplied rules of execution include iteration. The 32×32 example demonstrates execution beyond observed depth on that record. External opponents appear only in benchmark records. The site does not ship their software, weights or difficulty ratings.

## Reproduce locally

Use Node with the repository lockfile. The example below builds the standalone server and binds only to loopback.

```sh
npm ci
node scripts/othello-assets.mjs
node scripts/othello-frames.mjs
npm run typecheck
npm test
CIRCLE_NODE_TOTAL=1 RAYON_NUM_THREADS=1 npm run build
cp -R public .next/standalone/
cp -R .next/static .next/standalone/.next/
HOSTNAME=127.0.0.1 PORT=53823 node .next/standalone/server.js
```

For optional UI verification run these in another shell with Python Playwright and the corresponding browser installed. Specify `--executable` for an existing compatible browser. Write captures outside the checkout.

```sh
python3 scripts/othello-browser.py http://127.0.0.1:53823 --browser chromium
python3 scripts/othello-browser.py http://127.0.0.1:53823 --browser webkit
python3 scripts/othello-browser.py http://127.0.0.1:53823 --check-layout --out /tmp/othello-review
```

The asset script verifies SHA-256 hashes and rejects unexpected public files. Pass the handoff v1 directory as an argument to compare the runtime and evidence with their source. After reviewing a new release, copy only the allowlisted files and rerun the comparison with `--pin` as a second argument. Review notices, scientific wording, replays and browser parity before approving any update. Never copy a research tree or calibration archive wholesale. The handoff licence, notice and Rust notices remain alongside the runtime. The frames check reconstructs game 6077 and the persistence excerpts without an external service. Use `--write` only to regenerate them intentionally.

## Local verification record

The single-worker production build generated 164 pages. Type checking and all 72 automated tests passed. Chromium and WebKit each matched all 286 handoff decision checks and exercised play, Arena and the scientific pages. Firefox could not start on this host, so it remains unverified. Chromium layout checks covered 320, 390, 768 and 1440 pixel widths, plus all three presentations at 1440×900, 1920×1080 and 3840×2160. Existing Connect Four presentation checks remain in place.

The 33 pinned assets include a 200,285 byte WASM binary with embedded players, a 3,837 byte adapter and an 841 byte module worker. The full public Othello directory takes approximately 2.1 MiB on disk including documentation and notices. Browser requests confirmed that neither the Zero landing page nor Connect Four loads the Othello engine.

| Route | Desktop document resources, bytes | Mobile document resources, bytes |
| --- | ---: | ---: |
| /zero | 386,754 | 343,026 |
| /zero/connect-four | 461,521 | 405,724 |
| /zero/othello | 453,067 | 370,049 |
| /zero/othello/arena | 422,981 | 370,049 |

One local Chromium load per route and viewport in fresh contexts, measured with Resource Timing after network idle. Includes route prefetches in the window, excludes HTML and worker-owned transfers. The Othello play board appeared after 86 ms at 1440 pixels and 82 ms at 390 pixels from navigation start. These samples describe loopback with a desktop browser, with no mobile CPU or network emulation. Production caching, compression and devices will differ.
