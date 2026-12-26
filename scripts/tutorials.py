"""Make the tutorial videos.

  python3 scripts/tutorials.py KNOTRAIL_BINARY [slug ...]

Needs Pillow, fontTools, Brotli and FFmpeg. Captions come from src/data/tutorials.json.
The Mac screens in public/app were drawn by Workbench v0.5.1 itself. The terminal
replies come from running the given binary now. Nothing on screen is mocked up.
"""
import io, json, subprocess, sys, tempfile
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
W, H, BAR, FPS = 1280, 800, 96, 30
INK, WHITE, MIST, ACCENT = (11, 11, 11), (250, 250, 247), (120, 120, 116), (217, 125, 48)
VIEW = H - BAR
TUTORIALS = {t["slug"]: t for t in json.loads((ROOT / "src/data/tutorials.json").read_text())}

def font(name, weight, size, cache={}):
    if (name, weight) not in cache:
        f = TTFont(ROOT / f"src/fonts/{name}.woff2")
        f.flavor = None
        out = io.BytesIO(); instantiateVariableFont(f, {"wght": weight}).save(out)
        cache[name, weight] = out.getvalue()
    return ImageFont.truetype(io.BytesIO(cache[name, weight]), size)

def ease(t): return t * t * (3 - 2 * t)

def bar(im, n, total, text):
    d = ImageDraw.Draw(im)
    d.rectangle((0, VIEW, W, H), fill=INK)
    d.line((0, VIEW, W, VIEW), fill=(60, 60, 58))
    d.rectangle((0, VIEW, W * n // total, VIEW + 3), fill=ACCENT)
    d.text((40, VIEW + 50), str(n), font=font("Fraunces", 480, 40), fill=ACCENT, anchor="lm")
    f = font("Inter", 500, 29)
    assert d.textlength(text, font=f) < W - 140, "Caption too long: " + text
    d.text((100, VIEW + 50), text, font=f, fill=WHITE, anchor="lm")

def camera(src, box):
    """Crop a region of a screen to the view, keeping its shape."""
    x0, y0, x1, y1 = box
    cw, ch = x1 - x0, y1 - y0
    if cw / ch < W / VIEW: grow = ch * W / VIEW - cw; x0 -= grow / 2; x1 += grow / 2
    else: grow = cw * VIEW / W - ch; y0 -= grow / 2; y1 += grow / 2
    return src.transform((W, VIEW), Image.Transform.EXTENT, (x0, y0, x1, y1), Image.Resampling.BICUBIC, fillcolor=INK), (x0, y0, W / (x1 - x0))

def write(slug, frames, poster):
    out = ROOT / f"public/tutorials/{slug}.mp4"; out.parent.mkdir(exist_ok=True)
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out)], stdin=subprocess.PIPE)
    n = 0
    for i, frame in enumerate(frames):
        # Captions go on top, because players put their controls along the bottom.
        im = Image.new("RGB", (W, H), INK); im.paste(frame.crop((0, VIEW, W, H)), (0, 0)); im.paste(frame.crop((0, 0, W, VIEW)), (0, BAR))
        p.stdin.write(im.tobytes()); n += 1
        if i == poster: im.save(out.with_suffix(".webp"), quality=86)
    p.stdin.close(); assert p.wait() == 0
    print(slug, round(n / FPS, 1), "s", out.stat().st_size // 1024, "KB")

def screens(slug, shots, hold):
    """shots: (file, camera box, where the next click lands), in fractions of the screen."""
    steps = TUTORIALS[slug]["steps"]; assert len(steps) == len(shots)
    prev = None; last = None
    for i, (file, box, click) in enumerate(shots):
        src = Image.open(ROOT / f"public/app/{file}.webp").convert("RGB"); w, h = src.size
        px = (box[0] * w, box[1] * h, box[2] * w, box[3] * h)
        total = int(hold * FPS); move = 18
        for t in range(total):
            k = ease(min(1, t / move)) if last else 1
            at = tuple(a + (b - a) * k for a, b in zip(last or px, px))
            view, (x0, y0, z) = camera(src, at)
            if prev is not None and t < 10: view = Image.blend(camera(prev, at)[0], view, (t + 1) / 10)
            if click and t > total - 32:
                q = (t - total + 32) / 32; r = 34 - 16 * min(1, q * 2)
                cx, cy = (click[0] * w - x0) * z, (click[1] * h - y0) * z
                over = view.copy(); d = ImageDraw.Draw(over)
                d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=ACCENT)
                view = Image.blend(view, over, 0.4)
                ImageDraw.Draw(view).ellipse((cx - r, cy - r, cx + r, cy + r), outline=ACCENT, width=4)
            im = Image.new("RGB", (W, H), INK); im.paste(view, (0, 0)); bar(im, i + 1, len(steps), steps[i])
            yield im
        prev, last = src, px

def wrap(text, n): return [text[i:i + n] for i in range(0, len(text), n)] or [""]

def shell(steps, cmds, picture):
    """cmds: (what is typed, what it printed). picture draws the right side at one moment."""
    mono = font("GeistMono", 450, 18); COLS, LINE, LEFT = 61, 27, 36
    lines = []
    def draw(i, extra, t):
        im = Image.new("RGB", (W, H), INK); d = ImageDraw.Draw(im)
        shown = (lines + extra)[-((VIEW - 60) // LINE):]
        for k, (text, tone) in enumerate(shown): d.text((LEFT, 34 + k * LINE), text, font=mono, fill={"cmd": ACCENT, "out": (200, 200, 196)}[tone])
        d.line((735, 0, 735, VIEW), fill=(60, 60, 58))
        picture(d, i, t)
        bar(im, i + 1, len(steps), steps[i]); return im
    assert len(steps) == len(cmds)
    for i, (line, out) in enumerate(cmds):
        for t in range(0, len(line) + 1, 2): yield draw(i, [(x, "cmd") for x in wrap("$ " + line[:t] + "_", COLS)], None)
        extra = [(x, "cmd") for x in wrap("$ " + line, COLS)] + [(x, "out") for part in out.split("\n") for x in wrap(part, COLS)] + [("", "out")]
        for t in range(int(3.4 * FPS)): yield draw(i, extra, t)
        lines += extra

def terminal(binary):
    ask = "MATCH (s {id:1})-[:FEEDS]->(t) RETURN t.id"
    with tempfile.TemporaryDirectory() as tmp:
        def run(*a): return subprocess.run([binary, *a], cwd=tmp, capture_output=True, text=True, check=True).stdout.strip()
        first = run("demo", "grid.ktr"); root = json.loads(first)["root"]
        cmds = [(["demo", "grid.ktr"], first)]
        for a in (["query", "grid.ktr", "4", ask], ["repoint", "grid.ktr", root, "1", "1", "5", "edited.ktr"], ["query", "edited.ktr", "4", ask], ["query", "grid.ktr", "4", ask]): cmds.append((a, run(*a)))
    goal = [0.0, 0.0, 1.0, 1.0, 0.0]
    answers = [", ".join(json.loads(out).get("result", [])) for _, out in cmds]
    def picture(d, i, t):
        if i == 0 and t is None: return
        start = goal[i - 1] if i else 0.0
        moved = start if t is None else start + (goal[i] - start) * ease(min(1, t / 24))
        def box(x, y, name, on):
            d.rectangle((x, y, x + 150, y + 78), fill=INK, outline=ACCENT if on else MIST, width=3 if on else 2)
            d.text((x + 75, y + 39), name, font=font("Fraunces", 480, 25), fill=WHITE, anchor="mm")
        def wire(y0, y1, colour, width):
            pts = []
            for s in range(41):
                p = s / 40; u = 1 - p
                pts.append((u**3 * 922 + 3 * u * u * p * 1000 + 3 * u * p * p * 1010 + p**3 * 1090, u**3 * y0 + 3 * u * u * p * y0 + 3 * u * p * p * y1 + p**3 * y1))
            d.line(pts, fill=colour, width=width, joint="curve")
        wire(290, 190, MIST, 2); wire(330, 430, MIST, 2); wire(310, 212 + (408 - 212) * moved, ACCENT, 5)
        box(772, 271, "Generator 1", True); box(1090, 151, "Switch 4", False); box(1090, 391, "Switch 5", False)
        if t is not None and answers[i]: d.text((1006, 580), answers[i], font=font("Fraunces", 480, 52), fill=WHITE, anchor="mm")
    typed = ["knotrail " + " ".join("'" + a + "'" if " " in a else a for a in args) for args, _ in cmds]
    return shell(TUTORIALS["first-graph"]["steps"], [(line, out) for line, (_, out) in zip(typed, cmds)], picture)

def history(binary):
    """200 versions of the example grid, one wire moved each time, carried over to the new format."""
    versions = 200
    with tempfile.TemporaryDirectory() as tmp:
        def run(*a): return subprocess.run([binary, *a], cwd=tmp, capture_output=True, text=True, check=True).stdout.strip()
        root = json.loads(run("demo", "v0.ktr"))["root"]; run("publish", "grid.db", "v0.ktr", "genesis")
        for n in range(1, versions):
            new = json.loads(run("repoint", f"v{n - 1}.ktr", root, "1", "1", "5" if n % 2 else "4", f"v{n}.ktr"))["root"]
            run("publish", "grid.db", f"v{n}.ktr", root); root = new
        old = (Path(tmp) / "grid.db").read_bytes()
        audit = ["audit", "grid.db", root, str(versions)]
        checked = run(*audit); assert json.loads(checked)["revisions"] == versions
        report = json.loads(run("migrate", "grid.db", root, "grid.commits")); assert len(report["revisions"]) == versions
        sizes = subprocess.run(["wc", "-c", "grid.db", "grid.commits"], cwd=tmp, capture_output=True, text=True, check=True).stdout.rstrip()
        again = run(*audit); assert again == checked and (Path(tmp) / "grid.db").read_bytes() == old
        before, after = len(old), (Path(tmp) / "grid.commits").stat().st_size
    print("history", before, after)
    cmds = [("knotrail " + " ".join(audit), checked), (f"knotrail migrate grid.db {root} grid.commits > report.json", ""), ("wc -c grid.db grid.commits", sizes), ("knotrail " + " ".join(audit), again)]
    def bar_of(d, y, name, size, colour, k):
        d.text((775, y), name, font=font("Inter", 500, 25), fill=WHITE, anchor="ls")
        d.rectangle((775, y + 16, 775 + max(2, 465 * size / before * k), y + 74), fill=colour)
        d.text((1240, y), f"{size / 1000:,.0f} KB", font=font("Fraunces", 480, 36), fill=WHITE, anchor="rs")
    def picture(d, i, t):
        if i == 0 and t is None: return
        k = 0 if t is None else ease(min(1, t / 30))
        if i == 0 or i == 1 and t is None:
            for n in range(int(versions * (k if i == 0 else 1))):
                x, y = 775 + n % 20 * 23.5, 200 + n // 20 * 30
                d.rectangle((x, y, x + 18, y + 24), fill=MIST)
            d.text((775, 160), "200 full copies", font=font("Fraunces", 480, 36), fill=WHITE, anchor="ls")
        elif i == 1 or i == 2 and t is None:
            shrink = k if i == 1 else 1
            for n in range(versions):
                x, y = 775 + n % 20 * 23.5, 200 + n // 20 * 30; h = 24 if n == 0 else 24 - 20 * shrink
                d.rectangle((x, y + 24 - h, x + 18, y + 24), fill=ACCENT)
            d.text((775, 160), "One copy, then only changes", font=font("Fraunces", 480, 33), fill=WHITE, anchor="ls")
        else:
            grow = k if i == 2 else 1
            bar_of(d, 240, "grid.db", before, MIST, grow); bar_of(d, 420, "grid.commits", after, ACCENT, grow)
    return shell(TUTORIALS["copy-a-history"]["steps"], cmds, picture)

FULL = (0, 0, 1, 1); LEFT = (0.165, 0.06, 0.805, 0.67); LOW = (0.165, 0.2, 0.805, 0.92); SIDE = (0.55, 0.2, 1, 0.66); GRID = (0.27, 0.14, 1, 0.72)
JOBS = {
    "move-a-wire": lambda: screens("move-a-wire", [("move-1", FULL, (0.765, 0.698)), ("move-2", LOW, None), ("move-3", SIDE, (0.933, 0.508)), ("move-4", (0, 0.06, 0.64, 0.67), None), ("move-5", LOW, None), ("move-6", LOW, None), ("move-7", (0, 0.2, 0.64, 0.92), None)], 4),
    "power-grid": lambda: screens("power-grid", [("tour-%02d" % (i + 1), FULL if i == 0 else GRID, None) for i in range(10)], 4),
    "waiting": lambda: screens("waiting", [("shop-%02d" % (i + 1), (0.27, 0.25, 1, 0.8), None) for i in range(8)], 4),
    "reason": lambda: screens("reason", [("reason-%02d" % (i + 1), (0.27, 0.32, 1, 0.74), None) for i in range(4)], 5),
    "try-a-change": lambda: screens("try-a-change", [("try-01", FULL, (0.803, 0.572)), ("try-02", FULL, None), ("try-02", (0.55, 0.4, 1, 0.84), (0.796, 0.790)), ("try-03", FULL, (0.851, 0.529)), ("try-04", (0, 0.3, 0.73, 1), None)], 5),
    "run-it": lambda: screens("run-it", [("live-01", FULL, (0.779, 0.436)), ("live-02", FULL, None), ("live-03", FULL, None), ("live-04", FULL, None), ("live-05", FULL, None), ("live-06", FULL, None)], 5),
}
LIVE = {"first-graph": terminal, "copy-a-history": history}
binary, *only = sys.argv[1:]
for slug in only or TUTORIALS:
    write(slug, LIVE[slug](str(Path(binary).resolve())) if slug in LIVE else JOBS[slug](), {"first-graph": 420, "move-a-wire": 60, "power-grid": 420, "waiting": 320, "reason": 220, "run-it": 400, "try-a-change": 400, "copy-a-history": 480}[slug])
