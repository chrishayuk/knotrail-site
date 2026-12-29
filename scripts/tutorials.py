"""Make the tutorial videos.

  python3 scripts/tutorials.py [slug ...]

Needs Pillow, fontTools, Brotli and FFmpeg. Captions come from src/data/tutorials.json.
The Mac screens in public/app were drawn by Workbench v0.10.0 itself, with
scripts/app-screens.sh. Nothing on screen is mocked up. Two videos of commands that went with v0.9 are no longer made:
the history of this file has their code, and their addresses still work.
"""
import io, json, subprocess, sys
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

FULL = (0, 0, 1, 1); LEFT = (0.165, 0.06, 0.805, 0.67); LOW = (0.165, 0.2, 0.805, 0.92); SIDE = (0.55, 0.2, 1, 0.66); GRID = (0.27, 0.14, 1, 0.72)
JOBS = {
    "move-a-wire": lambda: screens("move-a-wire", [("move-1", FULL, (0.765, 0.698)), ("move-2", LOW, None), ("move-3", SIDE, (0.933, 0.508)), ("move-4", (0, 0.06, 0.64, 0.67), None), ("move-5", LOW, None), ("move-6", LOW, None), ("move-7", (0, 0.2, 0.64, 0.92), None)], 4),
    "power-grid": lambda: screens("power-grid", [("tour-%02d" % (i + 1), FULL if i == 0 else GRID, None) for i in range(10)], 4),
    "waiting": lambda: screens("waiting", [("shop-%02d" % (i + 1), (0.27, 0.25, 1, 0.8), None) for i in range(8)], 4),
    "reason": lambda: screens("reason", [("reason-%02d" % (i + 1), (0.27, 0.32, 1, 0.74), None) for i in range(4)], 5),
    "try-a-change": lambda: screens("try-a-change", [("try-01", FULL, (0.803, 0.547)), ("try-02", FULL, None), ("try-02", (0.55, 0.38, 1, 0.8), (0.796, 0.755)), ("try-03", FULL, (0.851, 0.506)), ("try-04", (0, 0.3, 0.73, 1), None)], 5),
    "run-it": lambda: screens("run-it", [("live-01", FULL, (0.779, 0.417)), ("live-02", FULL, None), ("live-03", FULL, None), ("live-04", FULL, None), ("live-05", FULL, None), ("live-06", FULL, None)], 5),
}
POSTERS = {"move-a-wire": 60, "power-grid": 420, "waiting": 320, "reason": 220, "run-it": 400, "try-a-change": 400}
for slug in sys.argv[1:] or TUTORIALS: write(slug, JOBS[slug](), POSTERS[slug])
