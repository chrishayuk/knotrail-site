# knotrail.org

Standalone static site for the Knotrail embedded graph engine. Open [public/index.html](public/index.html) directly or run `python3 -m http.server 8080 --directory public` from this directory.

## Design

The site uses the [HAUSE](../hause-design/hause) grid, editorial, system and evidence voices, exhibition labels, route transitions and stored light/dark preference. The mode button adapts the HAUSE ModeToggle markup to plain HTML. The orange accent and layered graph belong to Knotrail. [hause.lock.json](hause.lock.json) records the VINDEX3 revision and content hashes. Font licences live in public/fonts.

Run `node scripts/sync-hause.mjs` under Node 24+ to refresh the local styles, pre-paint mode script and Latin WOFF2 files from the adjacent HAUSE checkout and VINDEX3 build. Review changed fingerprints before changing the font mapping. Deployment needs neither sibling project.

## Check the demos

With Node 24+ install the test-only dependency using `npm install --no-save --package-lock=false jsdom@27.3.0`. Run `node scripts/test.cjs`. Check light and dark modes, media playback, narrow screens and keyboard interaction in a browser as well.

The browser illustrations need no engine or server. The grid follows the [CLI exercise](https://github.com/chrishayuk/knotrail/blob/main/docs/cli.md) and the [native Workbench guide](https://github.com/chrishayuk/knotrail/tree/main/workbench). The spreadsheet mirrors the experimental substitution example at local revision 99aeb5f. It compares two formulas on a finite panel. It is separate from Workbench and has no Excel file handling.

The films are silent animated diagrams with adjacent text descriptions. Regenerate them with `python3 scripts/films.py` using Pillow, fontTools, Brotli and FFmpeg with libx264. The MP4s and posters are included in public.

## Fly.io

Serve only public/ with nginx. The app name in fly.toml is proposed. Check availability and account ownership with `fly apps list` and create `knotrail-org` in the intended organisation if needed. Never deploy over an unrelated app.

```sh
fly config validate
fly deploy --remote-only
fly status
curl -fI https://knotrail-org.fly.dev/
fly certs add knotrail.org
fly certs add www.knotrail.org
```

Apply the DNS records supplied by Fly for each hostname, check them with `fly certs check knotrail.org` and `fly certs check www.knotrail.org`, then verify HTTPS and video range requests. The container listens on 8080 in London and can scale to zero. The optional manual workflow requires an app-scoped FLY_API_TOKEN repository secret.

## On-site documentation

The 56 pages in public/docs and the sitemap are generated and ship with the site. To refresh, update the source pin in scripts/docs.py and run `python3 scripts/docs.py` with Python-Markdown 3.6 and the sibling Knotrail Git checkout. Rebuild after changing the homepage header or footer. Run `node scripts/test.cjs` to check the rendered links, then run `python3 scripts/check-docs.py` in the matching Knotrail checkout to exercise the examples.

The grid tutorial uses the same Git pin as every guide. Override the repository path with `KNOTRAIL_REPO`. Run `scripts/check.sh` there before regenerating. To change the source recording, build the CLI there and review the outputs of `python3 scripts/grid-tour.py --write` and `python3 scripts/operations.py --write`. Commit the fixtures with the examples. The site generator copies the checked recordings, six query receipts and snapshot into public. The browser replays the results offline. The Workbench query lab executes them through the Rust bridge.

The documentation generator uses scripts/plates.py for static HTML equivalents of HAUSE VisualPlate, SequencePlayer and ByteMap. The pinned exhibition-media.css supplies the shared composition rules. Local adjustments live in public/manual.css and public/manual.js. The benchmark figure reads the pinned table. Check the snapshot byte map against workbench/Fixtures/grid.ktr when changing the format or fixture. The diagrams explain the examples without running a graph engine in the browser.
