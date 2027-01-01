// Refuse to publish pages recorded from a version that people cannot install yet.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import runs from "../src/data/runs.json";
import docs from "../src/data/docs.json";
import { CORRECTED, LATER } from "../src/data/docs";
import operations from "../src/data/operations.json";
import recovery from "../src/data/recovery.json";
import wasm from "../src/data/wasm.json";
import { LEARN_ENGINE, VERSION } from "../src/data/version";

const faults: string[] = [];
const made: Record<string, { commit: string; tag: string | null; draft: boolean }> = { "The guides": docs, "The operations": operations, "The recordings": runs, "The recordings of damage": recovery, "The programs in the browser": wasm };
for (const { version } of [runs, recovery]) if (version !== `knotrail ${VERSION}`) faults.push(`Recordings come from "${version}", but the site says ${VERSION}.`);
// A draft was made from a commit that is no release. It may show what nobody can install.
for (const [what, { tag, draft }] of Object.entries(made)) if (draft || tag !== `v${VERSION}`) faults.push(`${what} are a draft: they come from ${tag ?? "a commit without a release tag"}, not from v${VERSION}.`);
if (new Set(Object.values(made).map((m) => m.commit)).size > 1) faults.push("The guides, operations, recordings and programs come from different commits.");
// Only the guides that CORRECTED names may be newer than the release, and only from its commit.
for (const { slug } of LATER.guides) if (!CORRECTED.guides.includes(slug)) faults.push(`The guide ${slug} is newer than the release, and nobody allowed that.`);
if (LATER.guides.length && (CORRECTED.version !== VERSION || LATER.commit !== CORRECTED.commit || LATER.commit === docs.commit || !/^\d{4}-\d\d-\d\d$/.test(LATER.date ?? ""))) faults.push("The corrected guides don't come from the commit that src/data/docs.ts names for this version.");
// A playground demo built from a commit runs an engine that nobody can install.
for (const demo of readdirSync("playground")) {
	if (!existsSync(`playground/${demo}/Cargo.toml`)) continue;
	// Learn can be a release behind, and says which one it needs.
	const wanted = demo === "lessons" ? LEARN_ENGINE : VERSION;
	const pin = readFileSync(`playground/${demo}/Cargo.toml`, "utf8").match(/^knotrail = .*$/m)?.[0] ?? "";
	if (/\b(git|path) = /.test(pin)) faults.push(`playground/${demo} is built from a commit of Knotrail, not from a release.`);
	else if (!pin.includes(`version = "=${wanted}"`)) faults.push(`playground/${demo} is pinned to another version than ${wanted}.`);
}
for (const name of readdirSync("public")) if (name.endsWith(".wasm") && (wasm.files as Record<string, string>)[name] !== createHash("sha256").update(readFileSync("public/" + name)).digest("hex")) faults.push(`public/${name} is not the file that scripts/wasm.mjs built.`);
if (faults.length) { console.error(faults.join("\n") + "\nSee \"For a new release\" in README.md."); process.exit(1); }
console.log(`Everything comes from ${VERSION}.`);
