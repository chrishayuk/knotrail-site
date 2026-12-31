"""Recompute the public aggregates. Only reads the pinned Zero tree and website records."""

import csv
import gzip
import hashlib
import json
import math
import subprocess
import sys
from pathlib import Path

pin = "02f6ff400e9a1b6f4b6e5f7b5e235a5cc8c84561"


def read(name):
    return subprocess.check_output(["git", "-C", sys.argv[1], "show", pin + ":" + name])


def outcome(path):
    board = {}
    height = [0] * 7
    for i, move in enumerate(path):
        x = int(move)
        assert 0 <= x < 7 and height[x] < 6
        y = height[x]
        height[x] += 1
        who = 1 if i % 2 == 0 else -1
        board[x, y] = who
        for dx, dy in [(1, 0), (0, 1), (1, 1), (-1, 1)]:
            n = 1
            for sign in [-1, 1]:
                j = sign
                while board.get((x + j * dx, y + j * dy)) == who:
                    n += 1
                    j += sign
            if n >= 4:
                assert i == len(path) - 1
                return who
    assert len(path) == 42
    return 0


def interval(values):
    n = len(values)
    assert n == 512
    avg = sum(values) / n
    radius = 1.96 * math.sqrt(sum((x - avg) ** 2 for x in values) / (n * (n - 1)))
    return [avg, avg - radius, avg + radius]


def check(a, b, tol=1e-8):
    assert len(a) == len(b)
    for x, y in zip(a, b):
        assert abs(x - y) < tol, (x, y)


def pair(scores):
    return [50 + 25 * (x + y) for x, y in zip(scores[::2], scores[1::2], strict=True)]


base = "foundation/native-clock/"
data = json.loads(gzip.decompress(read(base + "records.gz")))
ref = json.loads(read(base + "results.json"))
manifest = read(base + "inputs.sha256")
assert (
    hashlib.sha256(data["roots"].encode()).hexdigest() == manifest.decode().split()[0]
)
roots = data["roots"].splitlines()
assert len(set(roots)) == len(roots) == 512
assert all(len(root) == 6 for root in roots)
rows = {
    (t, role, i): games
    for stamp, i, t, role, games in data["rows"]
    if stamp == hashlib.sha256(manifest).hexdigest()
}
assert len(rows) == len(data["rows"]) == 4096
old = Path("public/zero/iii")
old_roots = (old / "openings.txt").read_text().splitlines()
assert len(old_roots) == 512 and set(roots).isdisjoint(old_roots)
timings = {
    int(d["ms"]): d
    for d in csv.DictReader((old / "timing.csv").read_text().splitlines())
}
historical = {
    int(d["budget"]): d
    for d in csv.DictReader((old / "scores.csv").read_text().splitlines())
    if d["budget"].isdigit()
}
out = []
for t in [100, 250, 500, 1000]:
    result = ref[str(t)]
    means = {}
    scores = {}
    for role in ["guided", "uct"]:
        signed = []
        work = [[], []]
        for i, root in enumerate(roots):
            games = rows[t, role, i]
            assert len(games) == 2
            for seat, (path, value, log) in enumerate(games):
                assert path.startswith(root) and len(log) == len(path) - 6
                score = outcome(path) * (-1) ** seat
                assert score == value
                signed.append(score)
                for j, (sims, cpu) in enumerate(log):
                    assert sims >= 1 and math.isfinite(cpu) and cpu > 0
                    work[(j + seat) % 2].append((sims, cpu))
        stats = result[role]
        scores[role] = pair(signed)
        assert [signed.count(v) for v in (1, 0, -1)] == stats["wdl"]
        check(interval(scores[role]), stats["score_95"])
        for samples, expected in zip(work, stats["mean_sims_us"], strict=True):
            check([math.fsum(col) / len(samples) for col in zip(*samples)], expected)
        means[role] = dict(
            score=stats["score_95"],
            wdl=stats["wdl"],
            cpu=[v[1] / 1000 for v in stats["mean_sims_us"]],
        )
    diff = [a - b for a, b in zip(scores["guided"], scores["uct"])]
    check(interval(diff), result["guided_minus_uct_95"])
    # Championship II uses a different seat convention, ARENA first in even games.
    matches = {}
    old_work = [[], []]
    for line in (old / f"games-{t}.txt").read_text().splitlines():
        ms, idx, path, against, *log = line.split()
        ix = int(idx)
        assert (
            int(ms) == t and ix not in matches and path.startswith(old_roots[ix // 2])
        )
        matches[ix] = outcome(path) * (1 if ix % 2 else -1)
        assert matches[ix] == 1 - int(against)
        for j, event in enumerate(log):
            old_work[(j + ix + 1) % 2].append(float(event.split("/")[1]))
    python_scores = interval(pair([matches[i] for i in range(1024)]))
    check(
        python_scores,
        [float(historical[t][k]) for k in ("pct", "low", "high")],
        0.000006,
    )
    cpu = [math.fsum(a) / len(a) / 1000 for a in old_work]
    check(cpu, [float(timings[t][k]) for k in ("guided_ms", "arena_ms")], 0.000001)
    out.append(
        dict(
            ms=t,
            **means,
            difference=interval(diff),
            python=dict(score=python_scores, cpu=cpu),
        )
    )
    print(t, means["guided"], means["uct"], interval(diff))
checks = []
for path in [
    "search-study/iii/records/native/check.json",
    "foundation/cup/results/parity.json",
]:
    d = json.loads(read(path))
    assert d["positions"] == d["same_direct"] == 6705
    assert all(d[k]["same"] == d[k]["n"] == 96 for k in ["16", "100"])
    m = d["100"]
    checks.append(
        [m["python_us"] / 1000, m["native_us"] / 1000, m["python_us"] / m["native_us"]]
    )
target = Path("src/data/zero/rematch.json")
payload = json.dumps(dict(clocks=out, checks=checks), indent=2) + "\n"
if "--write" in sys.argv:
    target.write_text(payload)
assert target.read_text() == payload
print(
    "Verified 8,192 native games, 4,096 historical games, timing, intervals and two speed checks.",
    checks,
)
