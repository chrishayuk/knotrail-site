/**
 * Show guides from a commit after the release, because they were corrected. Every other guide
 * stays at the tag.
 *
 *   npm run sync:later -- /path/to/knotrail COMMIT compute cli
 *
 * The commit has to be on Knotrail's main and after the release, so that everybody can look
 * it up, and `CORRECTED` in src/data/docs.ts has to name it and the guides. The next
 * `npm run sync:docs` for a release takes them away again.
 */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import docs from "../src/data/docs.json";

const [path, named, ...slugs] = process.argv.slice(2);
if (!path || !named || !slugs.length) throw new Error("Which repository, which commit, and which guides?");
const git = (...a: string[]) => execFileSync("git", ["-C", resolve(path), ...a], { encoding: "utf8" });
const commit = git("rev-parse", `${named}^{commit}`).trim();
const isBefore = (a: string, b: string) => { try { git("merge-base", "--is-ancestor", a, b); return true; } catch { return false; } };
if (commit === docs.commit || !isBefore(docs.commit, commit)) throw new Error(`${named} is not after ${docs.tag}.`);
if (!isBefore(commit, "origin/main")) throw new Error(`${named} is not on Knotrail's main. Fetch it, or wait until it is merged.`);
const date = git("show", "-s", "--format=%cs", commit).trim();
const guides = slugs.map((slug) => {
	const from = docs.docs.find((d) => d.slug === slug);
	if (!from) throw new Error(`No guide called ${slug}.`);
	const markdown = git("show", `${commit}:${from.path}`), title = markdown.match(/^# (.+)$/m)?.[1];
	if (!title) throw new Error(`${from.path} has no title.`);
	if (markdown === from.markdown) throw new Error(`${from.path} is the same as at the release.`);
	return { slug, path: from.path, title, markdown };
});
writeFileSync("src/data/later.json", JSON.stringify({ commit, date, guides }, null, "\t") + "\n");
console.log(`${slugs.join(", ")}: from ${commit.slice(0, 7)}, of ${date}.`);
