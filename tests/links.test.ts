import assert from "node:assert/strict";
import test from "node:test";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../src/app/sitemap";
import { ANSWERS } from "../src/data/answers";
import { CHAPTERS } from "../src/data/chapters";
import { SITE } from "../src/data/citation";
import { anchor, DOCS, shown } from "../src/data/docs";
import { OPERATIONS } from "../src/data/operations";
import config from "../next.config";

const files = (dir: string): string[] => readdirSync(dir).flatMap((name) => { const at = join(dir, name); return statSync(at).isDirectory() ? files(at) : /\.tsx?$/.test(name) ? [at] : []; });
const pages = files("src/app").filter((f) => f.endsWith("/page.tsx")).map((f) => f.slice("src/app".length, -"/page.tsx".length) || "/").filter((p) => !p.includes("["));
const routes = new Set([...pages, ...DOCS.map((d) => "/docs/" + d.slug), ...ANSWERS.map((a) => "/ask/" + a.slug), ...OPERATIONS.map((o) => "/what-it-can-do/" + o.slug)]);
/** What a page is made of, as far as one step of imports: enough to find the element with an id. */
function source(route: string): string {
	const page = readFileSync(join("src/app", route, "page.tsx"), "utf8");
	return page + [...page.matchAll(/from "@\/components\/(\w+)"/g)].map((m) => readFileSync(`src/components/${m[1]}.tsx`, "utf8")).join("");
}

test("no page links to a page or a place that is not there", () => {
	const faults: string[] = [];
	for (const file of files("src")) if (!file.startsWith("src/lib/")) for (const [, link] of readFileSync(file, "utf8").matchAll(/"(\/[a-z0-9-]*(?:\/[a-z0-9-]+)*(?:#[^"\s]+)?)"/g)) {
		const [route, place] = link.split("#");
		if (existsSync("public" + route) && route !== "/") continue;
		if (!routes.has(route)) { faults.push(`${file}: ${link}`); continue; }
		if (!place) continue;
		const there = route.startsWith("/docs/")
			? [...shown(route.slice(6)).guide.markdown.matchAll(/^#+ (.+)$/gm)].some((h) => anchor(h[1].replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")) === place)
			: source(route).includes(`id="${place}"`) || source(route).includes(`id: "${place}"`) || CHAPTERS.some((c) => c.slug === route && JSON.stringify(c).includes(place));
		if (!there) faults.push(`${file}: ${link}`);
	}
	assert.deepEqual(faults, []);
});

test("the sitemap has every page, and every redirect ends at one", async () => {
	const listed = new Set(sitemap().map((s) => s.url.slice(SITE.length) || "/"));
	// A page that asks not to be indexed stays out.
	const quiet = (r: string) => pages.includes(r) && readFileSync(join("src/app", r, "page.tsx"), "utf8").includes("robots: { index: false }");
	assert.deepEqual([...routes].filter((r) => listed.has(r) === quiet(r)), []);
	assert.deepEqual([...listed].filter((r) => !routes.has(r)), []);
	for (const r of await config.redirects!()) if (r.destination.startsWith("/") && !r.destination.includes(":")) assert.ok(routes.has(r.destination), r.destination);
});
