"""Press through the demos in Chromium, Firefox and WebKit, the engine of Safari, as a visitor would.

  python3 scripts/press.py https://knotrail.org
  python3 scripts/press.py http://localhost:3000 firefox webkit

Needs: pip install playwright, and playwright install chromium firefox webkit.
Each demo is run at the width of a desktop and of a phone. Exits with 1 if anything is wrong.
"""
import sys
from playwright.sync_api import sync_playwright

LONG = 60_000
WIDTHS = {"desktop": (1280, 900, "dark"), "phone": (390, 844, "light")}
# Per page: a button to press, or None, and the words that then have to be there.
DEMOS = {
    # Drawings. The engine must not be loaded for them.
    "/": [
        ("Let the old ones go", "Only the latest eight are in memory."), ("Hold 8", "only the last 5 are worked out again"),
        ("Check it", "Now it is in doubt"), ("Learn it again", "The wrong history is still there"),
    ],
    "/long-run": [("Run both", "The same answer, in less memory.")],
    "/remember": [
        (None, "Correct a mistake."), ("Correct it", "Everything it needed was there."),
        ("500", "Correct a mistake."), ("Correct it", "It had to start from the beginning."),
        ("All", "Correct a mistake."), ("Correct it", "fingerprint are the same as with the other limits"),
    ],
    "/went-wrong": [
        ("Weigh 12 baskets", "A coin weighs 10.24 g?"), ("Check what it learned", "It learned something wrong."),
        ("Weigh one more basket", "It takes nothing in."), ("Repair it, and open it again", "Still in doubt."),
        ("Let it learn again", "Learned again."), ("Close it and open it again", "Both histories are there."),
    ],
    "/what-remains": [
        ("Learn from 12 deliveries", "It has learned."), ("Let the old results go", "The results are gone."),
        ("What does a pear weigh?", "No step ran for that."), ("Show me delivery 4", "Delivery 4: 6 pears"),
        ("It was 5 pears, not 6", "Learned again, from there."), ("Compare the two", "one connection that differs"),
    ],
    "/forget": [
        ("Run both for 100 days", "So far they are the same."), ("Make the second one forget", "Everything is gone."),
        ("Ask both the same question", "The same answer. It cost more."),
    ],
    "/steps": [
        ("Swap the two numbers", "A lot of looking."), ("Stop where nothing changes", "From now on a change is followed only"),
        ("Swap the two numbers", "Still 3. So it stops."),
    ],
    # The command line tool itself.
    "/explorer": [
        ("Ask what it feeds", "One answer for each wire"), ("Move the second wire", "It now goes to Switch 5."),
        ("Ask again", "The second answer changed."), ("Ask the first version", "Every version stays in the file."),
        ("Compare the two", "Knotrail lists what is different"), ("Check for damage", "found nothing wrong"),
    ],
    "/learns": [
        ("Start learning", "is an edit to the graph, made by the graph"), ("Pause", "are kept in this browser. Close the page"),
        ("Close it and open it again", "ran nothing again. Go on from here."),
    ],
}

def visit(browser, base, page, steps, width):
    """What is wrong with one demo, in words."""
    w, h, mode = WIDTHS[width]
    context = browser.new_context(viewport={"width": w, "height": h})
    context.add_init_script(f"localStorage.setItem('hause-mode', '{mode}')")
    tab, wrong = context.new_page(), []
    tab.on("console", lambda m: wrong.append("console: " + m.text) if m.type == "error" else None)
    tab.on("pageerror", lambda e: wrong.append(f"error: {e}"))
    tab.on("response", lambda r: wrong.append(f"{r.status} {r.url}") if r.status >= 400 else None)
    if page == "/":
        tab.on("request", lambda r: wrong.append("loaded " + r.url) if r.url.endswith(".wasm") else None)
    try:
        tab.goto(base + page, wait_until="load", timeout=LONG)
        for button, words in steps:
            if button:
                tab.get_by_role("button", name=button, exact=True).first.click(timeout=LONG)
            tab.get_by_text(words).first.wait_for(timeout=LONG)
        if (over := tab.evaluate("document.documentElement.scrollWidth - innerWidth")) > 0:
            wrong.append(f"{over} pixels too wide")
    except Exception as e:
        wrong.append(str(e).splitlines()[0])
    context.close()
    return wrong

def main():
    base, names = sys.argv[1].rstrip("/"), sys.argv[2:] or ["chromium", "firefox", "webkit"]
    bad = 0
    with sync_playwright() as p:
        for name in names:
            try:
                browser = getattr(p, name).launch()
            except Exception as e:
                bad += 1
                print(name, "did not start:", str(e).splitlines()[0])
                continue
            print(name, browser.version)
            for page, steps in DEMOS.items():
                for width in WIDTHS:
                    wrong = visit(browser, base, page, steps, width)
                    bad += bool(wrong)
                    print(" ", page, width, "; ".join(wrong) or "ok", flush=True)
            browser.close()
    sys.exit(bool(bad))

if __name__ == "__main__":
    main()
