// Build the 1969 machine for the browser and bring the records of ACQUIRE-Q.
// node scripts/qsystems.mjs /path/to/q-systems /path/to/organise /path/to/q-lm
// Reads commits by name and changes neither repository. Needs: rustup target add wasm32-wasip1
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";

const MACHINE = "627d421f6790d3f6b544766378fa091a70061adc", RESEARCH = "ab411f8cdd4fc827c039b604f8fe6120372848f4", OPEN = "27f5a5e2b3d49e7589725483c7a15425a38cfad3", HIDDEN = "e7a357fababc48e0e2e62f2a0fbd7b6afe67054e";
const [machine, research, corpus] = process.argv.slice(2, 5).map((p) => p && resolve(p));
if (!corpus) throw new Error("usage: node scripts/qsystems.mjs Q-SYSTEMS ORGANISE Q-LM");
const git = (repo, ...args) => execFileSync("git", ["-C", repo, ...args], { maxBuffer: 1 << 28 });
const record = (name) => git(research, "show", `${RESEARCH}:qualify/results/acquire-q/${name}`).toString();
const open = (name) => git(research, "show", `${OPEN}:qualify/results/open-q/${name}`).toString();
const hidden = (name) => JSON.parse(git(research, "show", `${HIDDEN}:qualify/results/hidden-q/${name}.json`).toString());
const out = "public/qsystems", files = {};
const keep = (name, bytes) => { writeFileSync(join(out, name), bytes); files[name] = createHash("sha256").update(bytes).digest("hex"); };
mkdirSync(out, { recursive: true });

const work = mkdtempSync(join(tmpdir(), "qsys-"));
try {
	execFileSync("tar", ["-xf", "-", "-C", work], { input: git(machine, "archive", MACHINE, "Cargo.toml", "Cargo.lock", "src") });
	const flags = [[homedir(), "home"], [work, "q-systems"], ["/private" + work, "q-systems"]].map(([a, b]) => `--remap-path-prefix=${a}=${b}`);
	execFileSync("cargo", ["build", "--release", "--locked", "--bin", "qsys", "--target", "wasm32-wasip1"], { cwd: work, stdio: "inherit", env: { ...process.env, CARGO_TARGET_DIR: join(work, "target"), CARGO_ENCODED_RUSTFLAGS: flags.join("\x1f"), CARGO_PROFILE_RELEASE_STRIP: "true" } });
	keep("qsys.wasm", readFileSync(join(work, "target/wasm32-wasip1/release/qsys.wasm")));
} finally { rmSync(work, { recursive: true, force: true }); }
keep("paraphrase.q", git(machine, "show", `${MACHINE}:examples/paraphrase.q`));
for (const name of ["seed.tsv", "queries.tsv"]) keep(name, record(name));
const cases = JSON.parse(record("cases.json"));
keep("cases.json", JSON.stringify(cases));

// The 1,400 sentences of the first mixed run of ACQUIRE-Q 011 to 030, in the order that the learner met them (tools/open_q/mixed.py).
const train = readFileSync(join(corpus, "data/base/train.txt"));
if (!record("corpus.sha256").includes(createHash("sha256").update(train).digest("hex"))) throw new Error("This is not the corpus of the experiment.");
const pool = [...train.toString().trim().split("\n").slice(0, 1000), ...open("stream0.txt").trim().split("\n").slice(0, 400)];
keep("sentences.txt", execFileSync("python3", ["-c", "import random,sys\np=sys.stdin.read().splitlines()\nrandom.Random(612090).shuffle(p)\nprint('\\n'.join(p))"], { input: pool.join("\n") }));
keep("meanings.json", JSON.stringify(JSON.parse(open("order.json")).map(([tree, , n]) => [tree, n])));
const panel = JSON.parse(open("panel.json")), mixed = JSON.parse(open("mixed.json")), controls = JSON.parse(open("controls.json")), sum = (o) => Object.values(o).reduce((a, b) => a + b, 0), positives = ({ challenge, negative, ...rest }) => sum(rest);

// Sentences that have two meanings once LE FAIT QUE is gone: the sentence, the meaning in the experiment, how many the learner found, and how often it had to ask.
const clarify = hidden("clarify"), without = hidden("french").implicit, triples = hidden("triples").histogram;
keep("ambiguous.json", JSON.stringify(hidden("collisions").map(([i, words, tree]) => [words, tree, clarify[i].initial, clarify[i].log.length])));

// The records that the pages quote, counted here and nowhere by hand.
const scores = JSON.parse(record("scores.json")), sample = JSON.parse(record("sample.json")), transfer = JSON.parse(record("transfer.json"));
const total = (model, what) => Object.values(scores[model]).reduce((n, v) => n + (v[what] ?? 0), 0), ones = (model, what) => Object.entries(scores[model]).filter(([k]) => k !== "challenge" && k !== "seconds").reduce((n, [, v]) => n + [...(v[what] ?? "")].filter((x) => x === "1").length, 0);
const model = (name, rules) => ({ rules, exact: ones(name, "exact"), extra: total(name, "extra"), missed: total(name, "missed"), read: ones(name, "analysis") });
const execution = record("execution.jsonl").trim().split("\n").map((l) => JSON.parse(l)), graph = record("graph.jsonl").trim().split("\n").map((l) => JSON.parse(l));
writeFileSync("src/data/qsystems/results.json", JSON.stringify({
	machine: MACHINE, research: RESEARCH, open: {
		commit: OPEN, questions: mixed.map((m) => m.labels.length), exact: mixed.map((m) => m.exact), sentences: mixed[0].common, extra: mixed.map((m) => m.extra), accepts: positives(mixed[0].accept), wrong: mixed[0].accept.negative + mixed[0].accept.challenge, reads: sum(mixed[0].interpret), labels: mixed[0].labels,
		staged: Object.fromEntries(["first-3", "first-8", "first-16", "first-24", "active", "pairs-only"].map((k) => [k, panel[k].sets])),
		renamed: positives(controls.all_tokens), unmarked: sum(controls.unmarked),
	},
	hidden: {
		commit: HIDDEN, choices: sum(triples), enough: triples[9], sets: hidden("tape").chosen.map((c) => c.sets), firstSets: hidden("tape").first.map((c) => [c.n, c.sets]),
		guarded: without.guard, relaxed: without.relaxed, recognised: without.responses.filter(([n]) => n).length, meant: without.responses.filter((r) => r[2]).length, one: without.responses.filter((r) => r[1] === 1).length,
		ambiguous: hidden("collisions").length, asked: clarify.reduce((n, c) => n + c.log.length, 0), settled: clarify.filter((c) => c.exact).length, labels: without.labels,
	},
	trees: Object.fromEntries(Object.entries(cases).map(([k, v]) => [k, v.length])), sentences: Object.values(cases).flat().reduce((n, c) => n + c[1], 0),
	models: { place: model("slot", 36), order: model("order", 48), full: model("active", 60) },
	bought: JSON.parse(record("selection.json")).candidates.map((c) => c.extra),
	balanced: ones("balanced", "exact"), random: Array.from({ length: 16 }, (_, i) => ones(`random-${i}`, "exact")).sort((a, b) => a - b),
	transfer: transfer.scores.map((s) => ({ verb: s.anchor[1][1], lessons: s.receipts + 8, inferred: s.inferred, exact: [...s.exact].filter((x) => x === "1").length, of: s.exact.length })),
	sample: ["cycle", "weak"].map((policy) => ({ policy, at: [75, 150, 300, 600, 1200].map((requests) => { const r = sample.filter((s) => s.policy === policy && s.requests === requests); return { requests, right: r.filter((s) => !s.missing && !s.extra).length, of: r.length }; }) })),
	execution, corrections: JSON.parse(record("revision.json")).corrections.length, withdrawals: graph.filter((g) => !g.restored).length, harmless: graph.filter((g) => !g.restored && !g.withheld.length).length,
	files,
}, null, "\t") + "\n");
console.log("Q-systems at", MACHINE.slice(0, 7) + ", ACQUIRE-Q at", RESEARCH.slice(0, 7));
