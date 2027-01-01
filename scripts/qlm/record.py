"""Record the QLM lexical examples shown on the site from a QLM checkout.

    python3 scripts/qlm/record.py PATH_TO_QLM_CHECKOUT

Run from the site root. The checkout is https://github.com/chrishayuk/qlm at
the commit named in README.md beside this file. Everything recorded here comes
from the ten-line synthetic lesson in that repository. Nothing else is read.
"""

import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

qlm = Path(sys.argv[1]).resolve()
src = Path("src/lib/qlm")
shutil.copy("scripts/qlm/shuffled.rs", qlm / "crates/qlm-api/examples/shuffled.rs")
try:
    subprocess.run(
        ["cargo", "build", "--release", "--locked", "-p", "qlm-cli"], cwd=qlm, check=True
    )
    subprocess.run(
        ["cargo", "build", "--release", "--locked", "-p", "qlm-api"]
        + ["--example", "tokenization", "--example", "shuffled"],
        cwd=qlm,
        check=True,
    )
finally:
    (qlm / "crates/qlm-api/examples/shuffled.rs").unlink()
meta = json.loads(
    subprocess.check_output(
        ["cargo", "metadata", "--locked", "--no-deps", "--format-version", "1"], cwd=qlm
    )
)
release = Path(meta["target_directory"]) / "release"
cli = release / "qlm"


def save(name, data):
    text = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    (src / (name + ".json")).write_text(text + "\n")


def demo(tmp, text="unhappiness", key="un", n=100, word="flibberwock"):
    """One fresh model for each call. JSON on stdin keeps Unicode exact."""
    with tempfile.TemporaryDirectory(dir=tmp) as d:
        request = json.dumps(dict(text=text, word=word, withdraw=key)).encode()
        command = [cli, "tokenization", "demo", d + "/lesson.db"]
        command += ["--stories", str(n), "--input", "-"]
        return json.loads(subprocess.check_output(command, input=request))


with tempfile.TemporaryDirectory() as tmp:
    # The four guided exercises keep their texts and take new results.
    old = json.loads((src / "guide.json").read_text())
    fields = dict(
        words=["words", "bytes"],
        next=["proposals"],
        spans=["spans", "intervention"],
        invent=["invention"],
    )
    guide = {}
    for arm, was in old.items():
        word = was["text"] if arm == "invent" else "flibberwock"
        t = demo(tmp, was["text"], word=word)["result"]
        r = {k: t[k] for k in ["text", "stories", "pin"] + fields[arm]}
        if arm == "spans":
            r["spans"] = [s for s in t["spans"] if s.get("evidence")]
        guide[arm] = r
    save("guide", guide)
    save("measured", demo(tmp))

    # Six stops of one growing model, 1 to 100,000 stories.
    ladder = subprocess.check_output(
        [release / "examples/tokenization", "snapshots", tmp + "/ladder.db"]
    )
    save("snapshots", json.loads(ladder))

    # Every contributing span of the lesson's ten lines, and what withdrawing it does.
    lesson = (qlm / "examples/data/vocabulary.txt").read_text().splitlines()
    spans = {}
    for line in lesson:
        r = demo(tmp, line)["result"]
        assert r["pin"] == guide["spans"]["pin"]
        for s in r["spans"]:
            e = s.get("evidence")
            if e and e["contributes"]:
                spans[s["form"]] = [e["train"], e["checks"], e["gain"]]
    save("vocabulary", dict(lesson=lesson, spans=spans))
    changes = {}
    for s in guide["spans"]["spans"]:
        if s["evidence"]["contributes"] and s["form"] not in changes:
            x = demo(tmp, key=s["form"])["result"]["intervention"]
            assert x["status"] == "restored" and len(x["before"]) == 257
            assert x["before"] == x["restored"]
            changes[s["form"]] = {k: x[k] for k in ("before", "withdrawn", "restored")}
    save("interventions", changes)
    one = demo(tmp, n=1)["result"]["spans"]
    assert not [s for s in one if s.get("evidence") and s["evidence"]["contributes"]]
    # Control words for the invented-word exercise: three the lesson knows, one it doesn't.
    controls = ["happy", "girl", "bird", "zog"]
    variants = {w: demo(tmp, w, word=w)["result"]["invention"] for w in controls}
    variants["next"] = demo(tmp, "In the garden the happy")["result"]["proposals"]
    save("variants", variants)

    # The five word and prompt sources, and the same prompt with each one switched off.
    prompt = guide["next"]["text"]
    kept = tmp + "/sources.db"

    def tool(*args):
        out = subprocess.check_output([cli, "tokenization"] + list(args))
        return json.loads(out)["result"]

    def read(pin):
        r = tool("inspect", kept, "--pin", pin, "--text", prompt, "--word", "flibberwock")
        keep = ("form", "probability", "sources")  # each entry also names its revision
        return dict(bits=r["score"]["bits"], proposals=[{k: p[k] for k in keep} for p in r["proposals"]])

    start = ["demo", kept, "--stories", "100", "--text", prompt, "--word", "flibberwock"]
    base = tool(*start)
    assert base["pin"] == guide["next"]["pin"]
    assert base["proposals"] == guide["next"]["proposals"]
    pin, original, word_sources = base["pin"], read(base["pin"]), []
    for s in base["sources"]:
        off = tool("sources", kept, "--pin", pin, "--withdraw", s["name"])
        states = {x["name"]: x["contributes"] for x in off["sources"]}
        assert states == {x["name"]: x["name"] != s["name"] for x in base["sources"]}
        withdrawn = read(off["pin"])
        pin = tool("sources", kept, "--pin", off["pin"], "--restore", s["name"])["pin"]
        assert read(pin) == original
        row = {k: s[k] for k in ("name", "preceding_words", "checks", "gain")}
        word_sources.append(dict(row, withdrawn=withdrawn))
    save("sources", dict(text=prompt, stories=100, original=original, sources=word_sources))

    # The default word model on its own lesson: each prompt followed for ten words.
    limits = ["--max-stories", "10000", "--max-tokens", "3000000"]
    limits += ["--max-steps", "32", "--max-evidence", "32"]
    db = tmp + "/words.db"
    fit = [cli, "fit", db, "--input", qlm / "examples/data/lesson.txt"] + limits
    subprocess.run(fit, check=True, stdout=subprocess.DEVNULL)

    def follow(text):
        ask = [cli, "run", db, "--prompt", text, "--steps", "10", "--limit", "4"]
        r = json.loads(subprocess.check_output(ask + limits))["result"]
        e = r["evidence"]
        return dict(
            continuation=r["continuation"],
            stop=r["stop"],
            pin=r["pin"],
            row=r["row_pin"],
            top=[[r["forms"][i], r["mass"][i]] for i in r["ranked"][:5]],
            stages=[
                [s["admitted"], r["forms"][s["top"]], s["probability"]]
                for s in e["stages"]
                if s["active"]
            ],
            items=[
                [i["target"]["story"], i["target"]["slot"], r["forms"][i["outcome"]]]
                for i in e["items"]
                if i["scope"] == "historical"
            ],
        )

    records = {}
    for text in ["Jo has a", "Ada has a", "Eve has a", "Ben has a", "Dax has a", "a"]:
        for step in range(11):
            if text in records:
                break
            records[text] = follow(text)
            if not records[text]["continuation"] or step == 10:
                break
            text += " " + records[text]["continuation"].split()[0]
    save("lesson", records)

    # The shuffle test: 64 shuffles of the lesson's bytes and the lesson itself.
    csv = subprocess.check_output([release / "examples/shuffled", tmp])
    Path("public/qlm/shuffled-lesson.csv").write_bytes(csv)
    rows = [list(map(int, r.split(","))) for r in csv.decode().splitlines()[1:]]
    shuffles = rows[1:]
    print(
        json.dumps(
            dict(
                contributing_spans=len(spans),
                lesson_prompts=len(records),
                interventions=len(changes),
                lesson_bytes=rows[0][1],
                lesson_recorded=rows[0][2],
                lesson_passed=rows[0][3],
                shuffles=len(shuffles),
                shuffles_with_a_pass=sum(r[3] > 0 for r in shuffles),
                shuffled_recorded=sum(r[2] for r in shuffles),
                shuffled_passed=sum(r[3] for r in shuffles),
                controls={w: variants[w]["generation"]["text"] for w in controls},
                sources={r["name"]: round(r["gain"], 1) for r in word_sources},
            ),
            indent=1,
        )
    )
