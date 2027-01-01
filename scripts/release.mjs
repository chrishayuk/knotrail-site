// Move the whole site to a release of Knotrail in one go.
//
//   node scripts/release.mjs /path/to/knotrail     a clean checkout at the release tag
//   node scripts/release.mjs /path --trial          any clean checkout, in a copy of this site
//
// It refuses before it changes anything, unless both crates are on crates.io and the tag is there.
// A trial builds against the checkout instead, and check:release refuses what it makes.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { source } from "./source.mjs";

const repo = resolve(process.argv[2] ?? ""), trial = process.argv.includes("--trial");
if (!process.argv[2] || !existsSync(repo + "/Cargo.toml")) { console.error("Name a checkout of Knotrail."); process.exit(1); }
const from = source(repo, { clean: true });
const version = readFileSync(repo + "/Cargo.toml", "utf8").match(/^version = "(.+)"$/m)[1];
const notes = JSON.parse(readFileSync("scripts/release-notes.json", "utf8"));
const run = (program, ...args) => { console.log("\n" + [program, ...args].join(" ")); execFileSync(program, args, { stdio: "inherit" }); };
const stop = (why) => { console.error(why); process.exit(1); };
const change = (path, edit) => { const old = readFileSync(path, "utf8"), text = edit(old); if (text !== old) writeFileSync(path, text); return text !== old; };

let app = null, sha = null;
if (!trial) {
	if (from.draft) stop(`The checkout is not at the tag v${version}.`);
	if (notes.version !== version) stop(`scripts/release-notes.json is about ${notes.version}. Write it for ${version}.`);
	for (const crate of ["knotrail", "knotrail-cli"]) {
		const index = await fetch(`https://index.crates.io/kn/ot/${crate}`);
		if (!index.ok || !(await index.text()).split("\n").some((line) => line && JSON.parse(line).vers === version && !JSON.parse(line).yanked)) stop(`${crate} ${version} is not on crates.io.`);
	}
	const zip = `https://github.com/chrishayuk/knotrail/releases/download/v${version}/Knotrail-Workbench-${version}-macos.zip`;
	const packed = await fetch(zip);
	if (packed.ok) {
		app = version;
		sha = createHash("sha256").update(Buffer.from(await packed.arrayBuffer())).digest("hex");
	} else console.log("This release has no Mac app. APP_VERSION stays as it is.");
}

change("src/data/version.ts", (t) => {
	t = t.replace(/(export const VERSION = )"[^"]+"/, `$1"${version}"`);
	return app ? t.replace(/(export const APP_VERSION = )"[^"]+"/, `$1"${app}"`).replace(/(export const APP_SHA256 = )"[^"]+"/, `$1"${sha}"`) : t;
});
for (const demo of readdirSync("playground")) {
	const manifest = `playground/${demo}/Cargo.toml`;
	// The lessons follow Knotrail Learn, see LEARN_ENGINE in src/data/version.ts.
	if (!existsSync(manifest) || demo === "lessons") continue;
	const pin = trial ? `version = "=${version}", path = ${JSON.stringify(repo)}` : `version = "=${version}"`;
	change(manifest, (t) => {
		const made = t.replace(/^knotrail = \{ (?:git = "[^"]+", rev = "[^"]+"|version = "[^"]+"(?:, path = "[^"]+")?)/m, () => "knotrail = { " + pin);
		if (!made.includes(pin)) stop(manifest + " names Knotrail in another way now.");
		return made;
	});
	// This changes the lock file only where the new pin needs it.
	execFileSync("cargo", ["metadata", "--format-version", "1", "--manifest-path", manifest], { stdio: ["ignore", "ignore", "inherit"], maxBuffer: 1 << 28 });
}
if (!trial) change("src/data/citation.ts", (t) => {
	if (t.includes(`text: "v${version}. `)) return t;
	const start = "export const HISTORY: ProvenanceEvent[] = [\n";
	if (!t.includes(start)) stop("HISTORY has moved.");
	return t.replace(start, () => `${start}\t{ date: "${new Date().toISOString().slice(0, 10)}", text: ${JSON.stringify(notes.text)} },\n`);
});
run("npm", "run", "sync:docs", "--", repo);
run("npm", "run", "sync:operations", "--", repo);
run("npm", "run", "record", "--", repo);
run("npm", "run", "record:recovery", "--", repo);
run("node", "scripts/first-program.mjs");
run("node", "scripts/wasm.mjs", repo);
run("npm", "run", "typecheck");
run("npm", "test");
run("npm", "run", "build");
if (trial) console.log("\nThe trial worked. Throw this copy away.");
else { run("npm", "run", "check:release"); console.log("\nRead the changes with git diff, look at the pages, then commit and deploy."); }
