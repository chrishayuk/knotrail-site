import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import sitemap from "../src/app/sitemap";
import { ZERO_MORE, ZERO_PAGES } from "../src/data/zero/pages";
import { SOURCE } from "../src/data/zero/source";
import { CHAPTERS, PARTS, STUDIES } from "../src/data/zero/studies";

const read = (path: string) => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("every public page of Zero is on the map", () => {
	const urls = sitemap().map((p) => new URL(p.url).pathname);
	for (const href of [...ZERO_PAGES.map((p) => p.href), ...ZERO_MORE]) {
		assert.ok(urls.includes(href), href);
		assert.ok(existsSync(new URL(`../src/app${href}/page.tsx`, import.meta.url)), href);
	}
});
test("the three chapters of the research hold every experiment once", () => {
	assert.deepEqual(PARTS.flatMap((p) => p.studies ?? []).sort(), STUDIES.map((_, i) => i));
	assert.equal(PARTS.filter((p) => !p.studies).length, 1);
	assert.ok(CHAPTERS.length > 0);
});
test("the 61 positions are not all called defeats: the earlier player drew 16 of them", () => {
	const page = read("src/app/zero/discovery/page.tsx");
	assert.match(page, /Earlier player lost, .*<td>45<\/td>/);
	assert.match(page, /Earlier player drew, .*<td>16<\/td>/);
	assert.doesNotMatch(page + read("src/app/zero/page.tsx"), /defeatable|could be beaten/);
});
test("the live game is never offered as the championship", () => assert.match(read("src/components/zero/Hero.tsx"), /Live demonstration[\s\S]*Not the championship opponent/));
test("each section of the research holds what its title says", () => {
	const page = read("src/app/zero/research/page.tsx"), under = (title: string) => page.split(`title="${title}"`)[1].split("</More>")[0];
	assert.match(under("How Zero works"), /A pattern is a few cells/);
	assert.match(under("How it was measured, and the limits of that"), /A guarantee is a proof/);
	assert.match(under("Download a player"), /Each player is a text file/);
	assert.doesNotMatch(page, />undefined</);
});
test("the source is linked only at a real address", () => assert.ok(SOURCE === null || /^https:\/\/github\.com\//.test(SOURCE)));
test("the discovery explains its last step and shows the diagonal both ways", () => {
	const finder = read("src/components/zero/Finder.tsx");
	assert.match(finder, /They should have turned up, and never did/);
	assert.match(finder, /and its mirror image/);
	assert.ok(ZERO_PAGES.some((p) => p.href === "/zero/doubts"));
});
test("the plain search result is given with its size, and not as a tie", () => {
	const doubts = read("src/app/zero/doubts/page.tsx");
	assert.match(doubts, /\["Zero III", 58\.33\], \["Ordinary search", 55\.3\]/);
	assert.match(doubts, /66 games each, far too few/);
	assert.match(doubts, /does not show that they are equal either/);
	assert.doesNotMatch(doubts, /It is being run/);
});
