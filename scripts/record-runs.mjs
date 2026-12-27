// Run the released CLI and the incremental example, and keep what they print.
// node scripts/record-runs.mjs [/path/to/clean/knotrail]
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const repo = resolve(process.argv[2] ?? "../../knotrail");
const git = (...args) => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8" }).trim();
if (git("status", "--porcelain")) throw new Error("Record from a clean checkout.");
const commit = git("rev-parse", "HEAD");
const target = process.env.CARGO_TARGET_DIR ?? join(repo, "target");
const cargo = (...args) => execFileSync("cargo", args, { cwd: repo, encoding: "utf8", env: { ...process.env, CARGO_TARGET_DIR: target } });

cargo("build", "--locked", "-q", "-p", "knotrail-cli");
const tool = join(target, "debug/knotrail");
const work = mkdtempSync(join(tmpdir(), "knotrail-site-"));
const BASE = "7a39d372347530a61260636f63fe9b30c648cd2ba425171c66274313d4657a77";
const CHILD = "96d91f2c397c56d1b40909d0fb4a28172ae4304de14ae735dd75e1a9fd2e92c6";
const q = (budget, text, f = "grid.ktr") => ["query", f, String(budget), text];
const one = "MATCH (s {id:1})-[:FEEDS]->(t) RETURN t.id";
const session = [
	["demo", "grid.ktr"], ["demo", "grid.ktr"], ["inspect", "grid.ktr"], ["inspect", "absent.ktr"],
	["verify", "grid.ktr", BASE], ["verify", "grid.ktr", CHILD], ["verify", "grid.ktr", "abc"],
	q(4, one), q(3, one), q(0, one), q("x", one), q(100001, one),
	q(4, "MATCH (s {id:4})<-[:FEEDS]-(t) RETURN t.id"),
	q(10, "MATCH (s {id:1})-[:FEEDS*2..2]->(t) RETURN t.id"),
	q(100, "MATCH (s {id:1})-[:FEEDS*1..4]->(t) RETURN count(t)"),
	q(100, "match (s:Generator)-[:FEEDS]->(t:Switch) where t.id = 5 return t"),
	q(100, "MATCH (s:Battery)-[:FEEDS]->(t) RETURN t"),
	q(100, "MATCH (s)-[:FEEDS]->(t) RETURN count(t)"),
	q(100, "MATCH (s {id:99})-[:FEEDS]->(t) RETURN t.id"),
	q(100, "MATCH (s {id:1})-[:OTHER]->(t) RETURN t.id"),
	q(100, "MATCH (m:Meter)<-[:FEEDS*1..3]-(s:Generator) RETURN s.id"),
	q(100, "MATCH (s {id:1})-[:FEEDS*1..17]->(t) RETURN t.id"),
	q(100, "MATCH (s {id:1})-[:FEEDS]->(t) DELETE t"),
	q(100, "MATCH (s)-[:FEEDS]-(t) RETURN t"),
	["publish", "grid.db", "grid.ktr", "genesis"],
	["publish", "grid.db", "grid.ktr", "genesis"],
	["repoint", "grid.ktr", BASE, "1", "1", "5", "edited.ktr"],
	["repoint", "grid.ktr", BASE, "1", "1", "4", "same.ktr"],
	["repoint", "grid.ktr", BASE, "1", "7", "5", "slot.ktr"],
	["repoint", "grid.ktr", BASE, "1", "1", "50", "target.ktr"],
	["repoint", "grid.ktr", CHILD, "1", "1", "5", "root.ktr"],
	q(4, one, "edited.ktr"),
	["publish", "grid.db", "edited.ktr", "genesis"],
	["publish", "grid.db", "edited.ktr", BASE],
	["publish", "grid.db", "edited.ktr", BASE],
	["audit", "grid.db", CHILD, "2"], ["audit", "grid.db", CHILD, "1"], ["audit", "grid.db", BASE, "2"], ["audit", "absent.db", BASE, "2"],
	["restore", "grid.db", BASE, "original.ktr"], ["restore", "grid.db", BASE, "original.ktr"],
	["restore", "grid.db", "ab".repeat(32), "lost.ktr"],
	["inspect", "original.ktr"],
];
const cli = session.map((args) => {
	const run = spawnSync(tool, args, { cwd: work, encoding: "utf8" });
	return { args, code: run.status, out: (run.stdout + run.stderr).trimEnd() };
});
// The experimental live graph, one process per step, from the CLI guide's walkthrough.
const live = ["demo shop", "observe shop ada=1 delivery=10 backup=4", "observe shop price=2.5", "observe shop grace=1", "withdraw shop 2 grace", "observe shop edsger=1", "observe shop delivery=3", "observe shop", "correct shop 4 delivery 12"].map((line) => {
	const run = spawnSync(tool, ["live", ...line.split(" ")], { cwd: work, encoding: "utf8" });
	if (run.status) throw new Error(line + ": " + run.stderr);
	return { command: "knotrail live " + line, ...JSON.parse(run.stdout) };
});
// One change under two limits: refused, then accepted. The refusal must change nothing.
const ask = (line) => spawnSync(tool, ["live", ...line.split(" ")], { cwd: work, encoding: "utf8" });
const must = (line) => { const run = ask(line); if (run.status) throw new Error(line + ": " + run.stderr); return JSON.parse(run.stdout); };
must("demo order");
must("observe order ada=1 grace=1");
const change = "observe order price=2.5", before = JSON.stringify(must("status order"));
const no = ask("--most 5 " + change);
if (!no.status || JSON.stringify(must("status order")) !== before) throw new Error("The limit of 5 should refuse and change nothing.");
const yes = must("--most 20 " + change);
const paid = (state) => state.operations.find((o) => o.name === "payment").value ?? null;
const limit = { change: "knotrail live " + change, refused: { most: 5, says: no.stderr.trim(), payment: paid(JSON.parse(before)) }, allowed: { most: 20, needs: yes.spent.logical.operations, ran: yes.ran.length, payment: paid(yes) } };
// Change how a total is worked out, and not the total. Only the audit should notice.
const plan = (name) => join(repo, "cli/plans", name);
must("start sales " + plan("audit.json"));
const reason = ["observe sales left=3 right=4", "try sales audit-swapped.json", "revise sales audit-swapped.json", "revise sales audit.json"].map((line) => {
	const before = line.startsWith("try") ? must("status sales") : null;
	const reply = must(line.replace(/audit\S*\.json/, plan));
	if (before && JSON.stringify(must("status sales")) !== JSON.stringify(before)) throw new Error("Trying a plan should change nothing.");
	const { operations, ran, kept_with_new_provenance: kept } = before ? { ...before, ran: [] } : reply;
	return { noticed: before ? reply.noticed : undefined, command: "knotrail live " + line.replace("sales audit", "sales cli/plans/audit"), operations, ran, kept };
});
// A million steps behind a total that stays the same. Keep the counts, and leave out the times.
const early = cargo("run", "--release", "--locked", "-q", "-p", "knotrail", "--example", "propagation", "--features", "compute", "--", "1000000")
	.split("\n").filter((line) => line.startsWith("Chain Value")).map((line) => line.replace(/ best_ms=.*$/, "")).join("\n");
const round = cargo("run", "--locked", "-q", "-p", "knotrail", "--example", "round").trimEnd();
const clinics = cargo("run", "--locked", "-q", "-p", "knotrail", "--example", "clinics", "--features", "compute").trimEnd();
const vote = cargo("run", "--locked", "-q", "-p", "knotrail", "--example", "vote", "--features", "compute").trimEnd();
const swap = cargo("run", "--locked", "-q", "-p", "knotrail", "--example", "substitute", "--all-features").trimEnd();
const incremental = cargo("run", "--locked", "-q", "-p", "knotrail", "--example", "incremental", "--all-features").trimEnd();
// Timings of a debug build are noise. Keep only what the example establishes.
const branches = cargo("run", "--locked", "-q", "-p", "knotrail", "--example", "branches", "--all-features", "--", "1000")
	.split("\n").filter((line) => line && !/_ms=/.test(line)).join("\n");
const grid = readFileSync(join(work, "grid.ktr"));
if (!grid.equals(readFileSync(join(work, "original.ktr")))) throw new Error("Restore did not return the original bytes.");
const record = { commit, version: execFileSync(tool, ["--version"], { encoding: "utf8" }).trim(), recorded: new Date().toISOString().slice(0, 10), base: BASE, child: CHILD, grid: grid.toString("base64"), incremental, branches, live, limit, reason, early, round, clinics, vote, swap, cli };
writeFileSync("src/data/runs.json", JSON.stringify(record, null, "\t") + "\n");
console.log(cli.length + " commands and 2 examples recorded at " + commit.slice(0, 7));
