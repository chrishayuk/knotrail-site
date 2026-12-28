// Which engine a recording was made from. Only a release tag makes it final: check-release refuses a draft.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

/** The commit and release tag of a checkout. Without a tag that names its own version, it is a draft. */
export function source(repo, { clean = false, commit = "HEAD" } = {}) {
	const git = (...args) => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8" }).trim();
	if (clean && git("status", "--porcelain")) throw new Error("Record from a clean checkout.");
	const pin = git("rev-parse", commit + "^{commit}"), version = git("show", pin + ":Cargo.toml").match(/^version = "(.+)"$/m)[1];
	const tag = git("tag", "--points-at", pin).split("\n").find((name) => name === "v" + version) ?? null;
	return { commit: pin, tag, draft: !tag };
}
