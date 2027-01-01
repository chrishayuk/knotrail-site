// Break the shop of /carry-on in every way that /recovery shows, and keep what Knotrail does.
// npm run record:recovery -- /path/to/clean/knotrail
// Every step is a process of its own. The kill comes at a random moment, so its numbers differ each time.
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { source } from "./source.mjs";
import { SCENARIOS } from "../src/data/scenarios.mjs";

const repo = resolve(process.argv[2] ?? "../../knotrail"), from = source(repo, { clean: true });
const target = process.env.CARGO_TARGET_DIR ?? join(repo, "target"), DAYS = 100;
const work = mkdtempSync(join(tmpdir(), "knotrail-recovery-"));
// The crate on the site names a released or a public engine. Here it is built against this checkout.
const crate = join(work, "crate");
cpSync("playground/restart", crate, { recursive: true, filter: (path) => !path.endsWith("/target") });
const manifest = join(crate, "Cargo.toml"), text = readFileSync(manifest, "utf8");
const local = text.replace(/^knotrail = \{ (?:git = "[^"]+", rev = "[^"]+"|version = "[^"]+"(?:, path = "[^"]+")?), /m, `knotrail = { path = ${JSON.stringify(repo)}, `);
if (local === text) throw new Error("The shop names Knotrail in another way now.");
writeFileSync(manifest, local);
const wanted = Object.keys(SCENARIOS), recovers = wanted.includes("order");
const env = { ...process.env, CARGO_TARGET_DIR: target };
execFileSync("cargo", ["build", "-q", "--manifest-path", manifest, "--example", "recovery", ...(recovers ? ["--features", "recover"] : [])], { stdio: "inherit", env });
execFileSync("cargo", ["build", "--locked", "-q", "-p", "knotrail-cli"], { cwd: repo, stdio: "inherit", env });
const shop = join(target, "debug/examples/recovery"), tool = join(target, "debug/knotrail");

const call = (program, args) => { const r = spawnSync(program, args, { cwd: work, encoding: "utf8" }); return { ok: r.status === 0, out: r.stdout.trim(), err: r.stderr.trim() }; };
const does = (...args) => { const r = call(shop, args); if (!r.ok) throw new Error(args.join(" ") + ": " + r.err); return JSON.parse(r.out.split("\n").at(-1)); };
const refuses = (program, ...args) => { const r = call(program, args); if (r.ok) throw new Error(args.join(" ") + " should be refused, and says " + r.out); return r.err; };
const cli = (...args) => { const r = call(tool, args); if (!r.ok) throw new Error(args.join(" ") + ": " + r.err); return JSON.parse(r.out); };
const room = (name) => { mkdirSync(join(work, name)); return name; };
const copy = (from, name) => { cpSync(join(work, from), join(work, name), { recursive: true }); return name; };
const sql = (dir, statement) => { const db = new DatabaseSync(join(work, dir, "shop.db")); const { changes } = db.prepare(statement).run(); db.close(); if (!changes) throw new Error("Nothing changed: " + statement); return Number(changes); };
const same = (answer, expected) => { for (const key of ["shelf", "total", "provenance"]) if (answer[key] !== expected[key]) throw new Error(`Another ${key}: ${answer[key]} and not ${expected[key]}`); return answer; };

const whole = room("whole");
does("days", whole, String(DAYS));
const right = does("ask", whole, String(DAYS - 1));
if (right.ran) throw new Error("A shop that was never stopped has its answer.");

const record = {
	/** Killed with SIGKILL while it saves one day after the other. */
	async killed() {
		const dir = room("killed"), child = spawn(shop, ["days", dir, String(DAYS)], { cwd: work });
		let said = "";
		const ended = new Promise((done) => child.on("close", (_, signal) => done(signal)));
		child.stdout.on("data", (text) => { said += text; if (said.split("\n").length === 41) setTimeout(() => child.kill("SIGKILL"), Math.random() * 20); });
		if ((await ended) !== "SIGKILL") throw new Error("It ended before it was killed.");
		// A line that was cut in the middle reports nothing.
		const reported = JSON.parse(said.slice(0, said.lastIndexOf("\n")).split("\n").at(-1)).saved, found = does("look", dir).days;
		if (found < reported) throw new Error(`It said that day ${reported} was saved, and only ${found} are there.`);
		does("days", dir, String(DAYS));
		return { reported, found, answer: same(does("ask", dir, String(DAYS - 1)), right) };
	},
	/** Every saved result is deleted from the database. */
	missing() {
		const dir = copy(whole, "missing");
		sql(dir, "DELETE FROM knotrail_placed");
		const deleted = sql(dir, "DELETE FROM knotrail_result"), found = does("look", dir);
		return { deleted, found, answer: same(does("ask", dir, String(DAYS - 1)), right) };
	},
	/** Every saved result has another value than it was saved with. */
	inconsistent() {
		const dir = copy(whole, "inconsistent"), changed = sql(dir, "UPDATE knotrail_result SET value = CAST(substr(value, 1, 8) || x'2a' || substr(value, 10) AS BLOB) WHERE substr(value, 9, 1) <> x'2a'");
		const found = does("look", dir), answer = same(does("ask", dir, String(DAYS - 1)), right);
		does("days", dir, String(DAYS + 1));
		cli("audit", join(dir, "shop.db"), "10");
		return { changed, found, answer, after: does("look", dir) };
	},
	/** One byte of what the shop was told, and one letter of a branch. */
	evidence() {
		const dir = copy(whole, "evidence"), name = copy(whole, "name");
		sql(dir, "UPDATE knotrail_log SET entry = CAST(substr(entry, 1, length(entry) - 1) || x'2a' AS BLOB) WHERE number = 20");
		sql(name, "UPDATE knotrail_head SET branch = 'mail' WHERE branch = 'main'");
		return { log: refuses(shop, "look", dir), branch: refuses(tool, "inspect", join(name, "shop.db")) };
	},
	/** Two rows of the list of segments change places on their page. Nothing in them changes. */
	order() {
		const dir = copy(whole, "order"), file = join(work, dir, "shop.db"), name = join(dir, "shop.db");
		for (const branch of ["idea", "other"]) cli("repoint", name, "main", "8", "0", branch === "idea" ? "7" : "5", branch);
		const db = new DatabaseSync(file);
		db.prepare("PRAGMA wal_checkpoint(TRUNCATE)").get();
		const root = Number(db.prepare("SELECT rootpage AS page FROM sqlite_schema WHERE name = 'knotrail_segment'").get().page), size = Number(db.prepare("PRAGMA page_size").get().page_size);
		db.close();
		const bytes = readFileSync(file), page = bytes.subarray((root - 1) * size, root * size), rows = page.readUInt16BE(3);
		if (page[0] !== 13 || rows < 2) throw new Error("The list of segments is not on one page.");
		const [first, second] = [page.readUInt16BE(8), page.readUInt16BE(10)];
		page.writeUInt16BE(second, 8); page.writeUInt16BE(first, 10);
		writeFileSync(file, bytes);
		const audit = refuses(tool, "audit", name, "10"), write = refuses(tool, "repoint", name, "main", "8", "1", "6", "main");
		if (!bytes.equals(readFileSync(file))) throw new Error("Something was written to a damaged file.");
		const to = room("recovered"), done = does("recover", dir, to), checked = cli("audit", join(to, "shop.db"), "10");
		return { audit, write, done, checked, found: does("look", to), answer: same(does("ask", to, String(DAYS - 1)), right) };
	},
};
const scenarios = {};
for (const name of wanted) scenarios[name] = await record[name]();
writeFileSync("src/data/recovery.json", JSON.stringify({ ...from, version: execFileSync(tool, ["--version"], { encoding: "utf8" }).trim(), recorded: new Date().toISOString().slice(0, 10), days: DAYS, right, scenarios }, null, "\t") + "\n");
console.log(wanted.length + " scenarios recorded at " + from.commit.slice(0, 7) + (from.draft ? ", as a draft" : ""));
