"""Write src/data/glimmer.json: the steps of Glimmer, what each one reads, and one recorded change.

  python3 scripts/glimmer.py ORIGINAL.json COMPACT_MANIFEST.json COLOUR_QUERY.json PIECES.json

ORIGINAL and COMPACT hold the same program before and after 104 steps were simplified.
The other two are receipts of a run with the real weights. No weights are read or copied.
"""
import hashlib, json, sys
from pathlib import Path

files = [Path(p).read_bytes() for p in sys.argv[1:5]]
original, compact, run, pieces = map(json.loads, files)
nodes = lambda m: {n["id"]: n for n in m["config"]["tensor_rows"]["program"]["nodes"]}
before, after = nodes(original), nodes(compact)
assert set(before) == set(after) and all(before[i]["inputs"] == after[i]["inputs"] for i in before)
steps, layer = [], 0
for i in sorted(before):
    op = before[i]["op"]; key = op.get("key", "")
    if key.startswith("blk."): layer = int(key.split(".")[1]) + 1
    if key.startswith("output"): layer = 53
    name = key.split(".")[2] if key.startswith("blk.") else key.split(".")[0]
    steps.append([layer, op["op"], before[i]["inputs"], name] + ([1] if before[i] != after[i] else []))
top = lambda part: [[pieces[str(t)], round(p * 100, 1)] for t, p in run[part]["1334"]["top"]]
ran, _, again, _, undo, *_ = run["metrics"]
assert run["before"] == run["rollback"]
out = {
    "sources": {n: hashlib.sha256(f).hexdigest() for n, f in zip(("original", "compact", "run", "pieces"), files)},
    "steps": steps,
    "run": {"at": 1320, "ran": ran, "again": again, "undo": undo, "before": top("before"), "after": top("change")},
}
text = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
Path("src/data/glimmer.json").write_text(text + "\n")
print(len(steps), "steps,", sum(len(s[2]) for s in steps), "wires,", sum(len(s) > 4 for s in steps), "simplified,", len(text), "bytes")
