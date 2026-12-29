/**
 * Show the roadmap from a commit after the release. Every other guide stays at the tag.
 *
 *   npm run sync:roadmap -- /path/to/knotrail COMMIT
 *
 * The commit has to be on Knotrail's main and after the release, so that everybody can look
 * it up. The next `npm run sync:docs` for a release takes it away again.
 */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import docs from "../src/data/docs.json";

const [path, named] = process.argv.slice(2);
if (!path || !named) throw new Error("Which repository, and which commit?");
const git = (...a: string[]) => execFileSync("git", ["-C", resolve(path), ...a], { encoding: "utf8" });
const commit = git("rev-parse", `${named}^{commit}`).trim();
const isBefore = (a: string, b: string) => { try { git("merge-base", "--is-ancestor", a, b); return true; } catch { return false; } };
if (commit === docs.commit || !isBefore(docs.commit, commit)) throw new Error(`${named} is not after ${docs.tag}.`);
if (!isBefore(commit, "origin/main")) throw new Error(`${named} is not on Knotrail's main. Fetch it, or wait until it is merged.`);
const from = docs.docs.find((d) => d.slug === "roadmap")!;
const markdown = git("show", `${commit}:${from.path}`), title = markdown.match(/^# (.+)$/m)?.[1];
if (!title) throw new Error("The roadmap has no title.");
if (markdown === from.markdown) throw new Error("The roadmap is the same as at the release.");
const guide = { slug: from.slug, path: from.path, title, markdown, commit, date: git("show", "-s", "--format=%cs", commit).trim() };
writeFileSync("src/data/later.json", JSON.stringify({ guide }, null, "\t") + "\n");
console.log(`The roadmap is from ${commit.slice(0, 7)}, of ${guide.date}.`);
