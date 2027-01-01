import { chapters, sections } from "@/lib/qlm";
import type { MetadataRoute } from "next";
import { ANSWERS } from "@/data/answers";
import { CHAPTERS } from "@/data/chapters";
import { SITE } from "@/data/citation";
import { DOCS } from "@/data/docs";
import { OPERATIONS } from "@/data/operations";
import { OTHELLO_PAGES, ZERO_MORE, ZERO_PAGES } from "@/data/zero/pages";

export default function sitemap(): MetadataRoute.Sitemap {
	return ["", ...CHAPTERS.map((c) => c.slug), "/how-it-works", "/what-it-can-do", "/explorer", "/demos", "/tutorials", "/commands", "/file-format", "/live", "/vindex3", "/glimmer", "/sudoku", "/playground", "/carry-on", "/change-the-past", "/forget", "/evidence", "/recovery", "/memory", "/doubt", "/new", "/new-in-0-10", "/new-in-0-9", "/compare-0-9", "/from-0-9", "/from-0-8", "/long-run", "/remember", "/went-wrong", "/what-remains", "/learn", "/learn/representation", "/learns", "/replace", "/steps", "/what-if", "/inside", "/reads", "/rust", "/stories", "/get-started", "/workbench", "/ask", "/docs", "/cite", "/qlm", "/qlm/tokenisation/lab", ...[...sections, ...chapters.map(([slug])=>slug)].map(slug=>"/qlm/"+slug), "/zero", ...ZERO_PAGES.map((p) => p.href), ...ZERO_MORE, ...OTHELLO_PAGES.map((p) => p.href), ...OPERATIONS.map((o) => `/what-it-can-do/${o.slug}`), ...ANSWERS.map((a) => `/ask/${a.slug}`), ...DOCS.map((d) => `/docs/${d.slug}`)].map((p) => ({ url: SITE + p }));
}
