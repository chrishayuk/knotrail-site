// Run the released CLI and examples, and keep what they print.
// npm run record -- /path/to/clean/knotrail
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { source } from "./source.mjs";

const repo = resolve(process.argv[2] ?? "../../knotrail");
const from = source(repo, { clean: true });
const target = process.env.CARGO_TARGET_DIR ?? join(repo, "target");
const cargo = (...args) => execFileSync("cargo", args, { cwd: repo, encoding: "utf8", env: { ...process.env, CARGO_TARGET_DIR: target } });

cargo("build", "--locked", "-q", "-p", "knotrail-cli");
cargo("build", "--locked", "-q", "--manifest-path", "convert/Cargo.toml");
const tool = join(target, "debug/knotrail"), converter = join(target, "debug/knotrail-convert");
const work = mkdtempSync(join(tmpdir(), "knotrail-site-"));
const run = (program, args) => { const r = spawnSync(program, args, { cwd: work, encoding: "utf8" }); return { args, code: r.status, out: (r.stdout + r.stderr).trimEnd() }; };
const id = (reply) => { if (reply.code) throw new Error(reply.args.join(" ") + ": " + reply.out); return JSON.parse(reply.out).commit; };

/** Every object that a repository keeps in its database, from the format guide: kind, map and bytes. */
function objects(file) {
	const db = new DatabaseSync(join(work, file), { readOnly: true }), found = [];
	for (const s of db.prepare("SELECT part, length FROM knotrail_segment ORDER BY sequence").all()) {
		const parts = db.prepare("SELECT data FROM knotrail_part WHERE part >= ? ORDER BY part LIMIT ?").all(s.part, Math.ceil(s.length / 4032));
		const bytes = Buffer.concat(parts.map((p) => p.data));
		if (bytes.length !== s.length || bytes.toString("latin1", 0, 8) !== "KTSEG003") throw new Error("The segment format has changed.");
		for (let i = 0; i < Number(bytes.readBigUInt64LE(8)); i++) {
			const at = 32 + 48 * i, start = Number(bytes.readBigUInt64LE(at + 32)), length = Number(bytes.readBigUInt64LE(at + 40));
			if (bytes.toString("latin1", start, start + 4) !== "KTR2") throw new Error("The object format has changed.");
			const kind = String.fromCharCode(bytes[start + 4]), map = kind === "T" ? String.fromCharCode(bytes[start + 5]) : undefined;
			found.push({ pin: bytes.toString("hex", at, at + 32), kind, map, bytes: length, entries: map && bytes.readUInt32LE(start + 8), hex: map === "N" ? bytes.toString("hex", start, start + length) : undefined });
		}
	}
	db.close();
	return { file: statSync(join(work, file)).size, objects: found.sort((a, b) => ("CSXIT".indexOf(a.kind) - "CSXIT".indexOf(b.kind)) || "NFRE".indexOf(a.map) - "NFRE".indexOf(b.map)) };
}

// The two commits come first, because the refusals name them.
const base = id(run(tool, ["demo", "first.db"])), child = id(run(tool, ["repoint", "first.db", "main", "1", "1", "5", "main"]));
const one = "MATCH (s {id:1})-[:FEEDS]->(t) RETURN t.id";
const q = (visits, text, at = "main") => ["query", "grid.db", at, String(visits), text];
const move = (at, slot, to, branch) => ["repoint", "grid.db", at, "1", String(slot), String(to), branch];
const stored = {};
const session = [
	["demo", "grid.db"], ["demo", "grid.db"], ["inspect", "grid.db"], ["inspect", "absent.db"], ["inspect", "grid.db", "main"],
	["verify", "grid.db", base], ["verify", "grid.db", child], ["verify", "grid.db", "main"], ["verify", "grid.db", "abc"],
	q(4, one), q(1, one), q(2, one), q(3, one), q(5, one), q(0, one), q("x", one), q(100001, one),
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
	move("main", 1, 4, "main"), move("main", 7, 5, "main"), move("main", 1, 50, "main"),
	move("main", 1, 5, "main"), move(base, 1, 5, "main"),
	q(4, one), q(4, one, base),
	["diff", "grid.db", base, "main"], ["log", "grid.db", "main"],
	move(base, 0, 5, "idea"), move(base, 1, 6, "six"), move(base, 1, 7, "seven"),
	q(4, one, "idea"), q(4, one, "six"), q(4, one, "seven"),
	["inspect", "grid.db"], ["show", "grid.db", "main", "1"], ["reach", "grid.db", "main", "1"], ["why", "grid.db", "main", "12", "1"], ["why", "grid.db", "main", "1", "12"],
	["audit", "grid.db", "5"], ["audit", "grid.db", "4"], ["audit", "grid.db", "main", "2"], ["audit", "grid.db", "main", "1"], ["audit", "absent.db", "5"],
	["view", "grid.db", "main", "grid.html"], ["view", "grid.db", "main", "grid.html"],
];
const cli = session.map((args) => {
	const reply = run(tool, args), after = args.join(" ");
	if (after === "demo grid.db" && !reply.code) stored.first = objects("grid.db");
	if (after === move("main", 1, 5, "main").join(" ")) stored.second = objects("grid.db");
	return reply;
});
if (id(cli[0]) !== base) throw new Error("The demo makes another graph each time.");

// What earlier versions wrote, and what became of it.
for (const [path, name] of [["workbench/Fixtures/grid.ktr", "grid.ktr"], ["convert/tests/data/journal-0.8.0.db", "history.db"], ["tests/data/saved-0.7.7.db", "sessions.db"]]) copyFileSync(join(repo, path), join(work, name));
const older = {
	grid: readFileSync(join(work, "grid.ktr")).toString("base64"),
	refused: ["grid.ktr", "history.db", "sessions.db"].map((name) => run(tool, ["inspect", name])),
	convert: [["grid.ktr", "from-snapshot.db"], ["history.db", "from-history.db"], ["sessions.db", "from-sessions.db"]].map((args) => run(converter, args)),
};

// The live graph, one process per step, from the CLI guide's walkthrough.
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
const example = (name, features, ...rest) => cargo("run", "--locked", "-q", "-p", "knotrail", "--example", name, ...(features ? ["--features", features] : []), ...rest).trimEnd();
const round = example("round"), clinics = example("clinics", "compute"), vote = example("vote", "compute");
const swap = example("substitute", "compute,sqlite,query"), incremental = example("incremental", "compute,sqlite,query");
// Timings of a debug build are noise. Keep only what the example establishes.
const branches = example("branches", "compute,sqlite,query", "--", "1000").split("\n").filter((line) => line && !/_ms=/.test(line)).join("\n");
const record = { ...from, version: execFileSync(tool, ["--version"], { encoding: "utf8" }).trim(), recorded: new Date().toISOString().slice(0, 10), base, child, stored, incremental, branches, live, limit, reason, early, round, clinics, vote, swap, older, cli };
writeFileSync("src/data/runs.json", JSON.stringify(record, null, "\t") + "\n");
console.log(cli.length + " commands recorded at " + from.commit.slice(0, 7) + (from.draft ? ", as a draft" : ""));
