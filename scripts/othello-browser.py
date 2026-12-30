"""Run with a local production preview. Takes screenshots outside the checkout."""

import argparse
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("origin")
parser.add_argument("--out", type=Path)
parser.add_argument(
    "--browser", default="chromium", choices=["chromium", "firefox", "webkit"]
)
parser.add_argument("--check-layout", action="store_true")
parser.add_argument("--executable")
args = parser.parse_args()
base = args.origin.rstrip("/") + "/zero"
if args.out:
    args.out.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory() as profile, sync_playwright() as p:
    opts = {"timeout": 20000}
    if args.browser == "chromium":
        opts["args"] = ["--disable-gpu"]
    if args.executable:
        opts["executable_path"] = args.executable
    if args.browser == "firefox":
        b = p.firefox.launch_persistent_context(profile, headless=True, **opts)
    else:
        b = getattr(p, args.browser).launch(**opts)
    page = b.new_page()
    page.set_viewport_size(dict(width=1440, height=900))
    page.set_default_timeout(5000)
    failures = []
    assets = []
    page.on("pageerror", lambda e: failures.append(str(e)))
    page.on(
        "response",
        lambda r: failures.append([r.status, r.url]) if r.status >= 400 else None,
    )
    page.on("request", lambda r: assets.append(r.url))

    def shot(label):
        if args.out:
            page.screenshot(path=args.out / ("after-" + label + ".png"))

    def fit(label):
        diff = page.evaluate("document.documentElement.scrollWidth - innerWidth")
        if diff > 1:
            failures.append((label, page.viewport_size, diff))

    def visit(addr):
        r = page.goto(base + addr, wait_until="load")
        assert r.ok, (addr, r.status)
        page.evaluate("document.fonts.ready")
        if addr in ["/othello", "/othello/arena"]:
            page.wait_for_selector(".ot-table")
        page.wait_for_timeout(130)
        fit(addr)

    def button(name):
        return page.get_by_role("button", name=name, exact=True)

    if args.check_layout:
        for uri in (
            "/championship/present",
            "/championship/i/present",
            "/championship/ii/present",
            "/discovery/present",
        ):
            visit(uri)
            assert "/othello/" not in page.url
        import json

        for relative in json.loads(
            Path("src/data/zero/othello-files.json").read_text()
        ):
            assert page.request.head(
                args.origin + "/" + relative.removeprefix("public/")
            ).ok, relative
        for width in [1440, 390, 768, 320]:
            page.set_viewport_size({"width": width, "height": 900})
            for addr in [
                "",
                "/connect-four",
                "/discovery",
                "/inside",
                "/arena",
                "/championship",
                "/championship/i",
                "/leaderboard",
                "/research",
                "/doubts",
                "/othello",
                "/othello/arena",
                "/othello/discovery",
                "/othello/inside",
                "/othello/inference",
                "/othello/leaderboard",
                "/othello/research",
            ]:
                assets.clear()
                visit(addr)
                if not addr.startswith("/othello"):
                    assert not any("/othello/" in u for u in assets), assets
                if addr in ("", "/connect-four") or addr.startswith("/othello"):
                    if width >= 390:
                        shot(("zero" + addr).replace("/", "-") + "-" + str(width))
                print(
                    "checked",
                    width,
                    addr,
                    page.evaluate(
                        "performance.getEntriesByType('resource').reduce((a,r)=>a+r.transferSize,0)"
                    ),
                    flush=True,
                )
        for width, height in [(1440, 900), (1920, 1080), (3840, 2160)]:
            page.set_viewport_size(dict(width=width, height=height))
            for name in ["discovery", "inside", "inference"]:
                visit("/othello/" + name + "/present")
                expect(page.locator(".z-words p")).to_have_count(0)
                page.keyboard.press("f")
                page.wait_for_timeout(230)
                page.keyboard.press("h")
                expect(page.locator(".z-keys")).to_have_count(0)
                page.keyboard.press("c")
                expect(page.locator(".z-words p")).to_have_count(1)
                page.keyboard.press("r")
                page.keyboard.press("ArrowRight")
                page.keyboard.press("ArrowRight")
                page.keyboard.press("c")
                if not page.evaluate("!!document.fullscreenElement"):
                    failures.append(["fullscreen", name, width])
                if page.evaluate(
                    "document.querySelector('.z-theatre').scrollHeight>innerHeight+1"
                ):
                    failures.append(["height", name, width])
                shot("film-" + name + "-" + str(width))
                page.keyboard.press("h")
                page.keyboard.press("r")
                expect(page.locator(".z-words p")).to_have_count(0)
                page.keyboard.press("f")
                page.wait_for_timeout(200)
        print("layout", failures, flush=True)
        assert not failures
    if not args.check_layout:
        visit("/connect-four")
        assert not any("/othello/" in u for u in assets)
        visit("/discovery/present")
        page.keyboard.press("ArrowRight")
        expect(page.locator(".z-words .z-lede")).to_contain_text("The next move")
        page.keyboard.press("ArrowRight")
        expect(page.locator(".z-words h1")).to_contain_text("missing")
        visit("/othello")
        parity = page.evaluate("""async () => {
            const {createEngine,players} = await import('/othello/v1/othello.js');
            const {verify,edges}=await import('/othello/v1/verify.js');
            const engine=await createEngine(), checks=await (await fetch('/othello/v1/data/checks.json')).json();
            return [verify(engine,checks),checks.length * players.length, edges(engine)];
        }""")
        assert parity[0] == parity[1] and parity[2] == 11
        print("native decision checks", parity[0], flush=True)
        page.locator('.ot-grid button[aria-label^="D3"]').focus()
        page.keyboard.press("Enter")
        expect(page.locator(".ot-update").first).to_contain_text("Turn 2")
        button("Undo").click()
        expect(page.locator(".ot-update").first).to_contain_text("Turn 0")
        button("White").click()
        expect(page.locator(".ot-update").first).to_contain_text("Turn 1")
        page.locator(".ot-config select").first.select_option("graph")
        page.get_by_label("Show what Zero knows").check()
        expect(page.locator(".ot-eye")).to_contain_text("Zero V")
        page.get_by_label("Compare without persistence").check()
        expect(page.locator(".ot-eye")).to_contain_text("No persistence")
        page.locator("nav.z-nav").get_by_text("Arena", exact=True).click()
        page.wait_for_selector(".ot-speed select")
        button("Swap colours").click()
        button("Step").click()
        expect(page.locator(".ot-update").first).to_contain_text("Turn 1")
        button("Play").click()
        button("Pause").click()
        page.locator(".ot-speed select").select_option("75")
        button("Play").click()
        expect(page.locator(".ot-table")).to_contain_text("final count", timeout=25000)
        button("Review moves").click()
        page.locator(".ot-log button").first.click()
        expect(page.locator(".ot-update").first).to_contain_text("Review 1 /")
        button("Exit review").click()
        expect(page.locator(".ot-table")).to_contain_text("final count")
        button("Restart").click()
        expect(page.locator(".ot-update").first).to_contain_text("Turn 0")
        print("play and arena passed", flush=True)
        visit("/othello/discovery")
        button("2 · Corners").click()
        button("Next").click()
        button("3 · Build").click()
        button("Next").click()
        expect(page.locator(".ot-halo")).to_have_count(6)
        button("4 · Challenge").click()
        for _ in range(13):
            button("Next").click()
        expect(page.locator(".z-lost")).to_contain_text("G7 flips")
        button("5 · Scale").click()
        expect(page.locator(".ot-scale div")).to_have_count(1024)
        visit("/othello/inside")
        button("Replace node 305").click()
        expect(page.locator(".ot-read")).to_contain_text("10 false")
        button("Undo substitution").click()
        expect(page.locator(".ot-read")).to_contain_text("1,024")
        button("Remove 1044").click()
        button("Without 1044").click()
        expect(page.locator(".z-record")).to_contain_text("beats")
        button("Board 397").click()
        expect(page.locator(".z-record")).to_contain_text("force a win")
        button("Three choices").click()
        button("E1").click()
        expect(page.locator(".z-record")).to_contain_text("0.000000")
        button("Game 6077").click()
        page.get_by_label("Mute 22").check()
        page.get_by_label("Mute 23").check()
        expect(page.locator(".ot-read")).to_contain_text("B8 leads")
        button("B8 · alternative").click()
        button("Next").click()
        expect(page.locator(".ot-table")).to_contain_text("must pass")
        button("Addresses").click()
        button("Fixed address").click()
        expect(page.locator(".z-panel")).to_contain_text("loses")
        visit("/othello/inference")
        page.locator("input[type=range]").press("End")
        expect(page.locator(".ot-scale [data-marked]")).to_have_count(813)
        visit("/othello/leaderboard")
        page.locator("main select").select_option("8")
        expect(page.locator(".z-panel")).to_contain_text("Edax level 1")
        page.locator("nav.z-nav").get_by_text("Connect Four").click()
        page.wait_for_url(base + "/leaderboard")
        print("discovery and research passed", flush=True)
        assert not failures, failures
    b.close()
