/**
 * Bring the Knotrail guides in at one pinned commit.
 *
 *   npm run sync:docs -- /path/to/knotrail [commit]
 *   npm run check:docs -- /path/to/knotrail
 *
 * Pages quote these sections. Nothing in docs.json is edited by hand.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { source } from "./source.mjs";

const OUT = "src/data/docs.json";
const args = process.argv.slice(2).filter((a) => a !== "--check");
const check = process.argv.includes("--check");
const repo = resolve(args[0] ?? "../../knotrail");
const pinned = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")).commit : undefined;
const git = (...a: string[]) => execFileSync("git", ["-C", repo, ...a], { encoding: "utf8" });
const commit = check ? pinned : git("rev-parse", `${args[1] ?? "HEAD"}^{commit}`).trim();

const DOCS: [slug: string, path: string][] = [
	["overview", "docs/README.md"], ["getting-started", "docs/getting-started.md"], ["cli", "docs/cli.md"], ["workbench", "workbench/README.md"],
	["architecture", "docs/architecture.md"], ["adopting", "docs/adopting.md"], ["query-planning", "docs/query-planning.md"],
	["storage-format", "docs/storage-format.md"], ["session-format", "docs/session-format.md"], ["bindings", "docs/bindings.md"],
	["ordered2", "docs/ordered2.md"], ["ordered2-format", "docs/ordered2-format.md"], ["compact-storage", "docs/compact-storage.md"], ["dense-format", "docs/dense-format.md"], ["compute", "docs/compute.md"], ["substitution", "docs/substitution.md"],
	["performance", "docs/performance.md"], ["conformance", "docs/conformance.md"], ["roadmap", "roadmap.md"], ["changelog", "CHANGELOG.md"],
];
const docs = DOCS.map(([slug, path]) => {
	const markdown = git("show", `${commit}:${path}`);
	const title = markdown.match(/^# (.+)$/m)?.[1];
	if (!title) throw new Error(`${path} has no title`);
	return { slug, path, title, markdown };
});
const next = JSON.stringify({ commit, ...(({ tag, draft }) => ({ tag, draft }))(source(repo, { commit })), date: git("show", "-s", "--format=%cs", commit).trim(), docs }, null, "\t") + "\n";
if (check) {
	if (next !== readFileSync(OUT, "utf8")) throw new Error("docs.json differs from its pinned source.");
	console.log(`${docs.length} guides match ${commit.slice(0, 7)}`);
} else {
	writeFileSync(OUT, next);
	// Guides from between two releases have had their day.
	if (commit !== pinned) writeFileSync("src/data/later.json", JSON.stringify({ commit: null, date: null, guides: [] }, null, "\t") + "\n");
	console.log(`${docs.length} guides at ${commit.slice(0, 7)}`);
}
