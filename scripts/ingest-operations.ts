/**
 * Bring the operation guides in at one pinned commit.
 *
 *   npm run sync:operations -- /path/to/knotrail [commit]
 *   npm run check:operations -- /path/to/knotrail
 *
 * They have their own pin, because they can be released before the crates are.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { source } from "./source.mjs";

const OUT = "src/data/operations.json";
const args = process.argv.slice(2).filter((a) => a !== "--check");
const check = process.argv.includes("--check");
const repo = resolve(args[0] ?? "../../knotrail");
const pinned = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")).commit : undefined;
const git = (...a: string[]) => execFileSync("git", ["-C", repo, ...a], { encoding: "utf8" });
const commit = check ? pinned : git("rev-parse", (args[1] ?? "HEAD") + "^{commit}").trim();
const show = (path: string) => git("show", `${commit}:${path}`);

const operations: Record<string, string>[] = [];
let group = "";
for (const line of show("docs/operations/README.md").split("## Find an operation")[1].split("\n")) {
	group = line.match(/^### (.+)$/)?.[1] ?? group;
	const link = line.match(/^- \[(.+)\]\((.+)\.md\) — (.+)$/);
	if (!link) continue;
	const [, name, slug, summary] = link;
	const path = `docs/operations/${slug}.md`;
	const page = show(path).match(/^# .+\n\n\[Operations\]\(README\.md\) · [^·\n]+ · (.+)\n\n.+\n\n\| Before \| After \|\n\|---\|---\|\n\| (.+) \| (.+) \|\n\n([\s\S]+?)\n\n\[Return to the grid\]/);
	if (!page) throw new Error(`${path} has a new shape. Update this script.`);
	operations.push({ slug, name, group, summary, status: page[1], before: page[2], after: page[3], path, markdown: page[4] });
}
const files = git("ls-tree", "--name-only", commit, "docs/operations/").split("\n").filter((f) => f.endsWith(".md") && !f.endsWith("README.md"));
if (files.length !== operations.length) throw new Error(`${files.length} guides, but the index lists ${operations.length}.`);
const next = JSON.stringify({ commit, ...(({ tag, draft }) => ({ tag, draft }))(source(repo, { commit })), operations }, null, "\t") + "\n";
if (check && next !== readFileSync(OUT, "utf8")) throw new Error("operations.json differs from its pinned source.");
if (!check) writeFileSync(OUT, next);
console.log(`${operations.length} operations at ${commit.slice(0, 7)}`);
