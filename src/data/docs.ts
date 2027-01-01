import docsJson from "./docs.json";
import laterJson from "./later.json";
import type { EvidenceTableData } from "@chrishayuk/hause/evidence";

/** The guides, exactly as committed at one Knotrail revision. */
export type Doc = { slug: string; path: string; title: string; markdown: string };
export const DOCS: Doc[] = docsJson.docs;
export const PIN = docsJson.commit;
export const PIN_DATE = docsJson.date;
export const REPO = "https://github.com/chrishayuk/knotrail";
/** Guides that were corrected after the release. Their pages show the new text, and quotes are taken from it. */
export const LATER: { commit: string | null; date: string | null; guides: Doc[] } = laterJson;
/** The only guides that may be newer than the release, for which version, and the one commit they may come from. None now. `check:release` refuses any other. */
export const CORRECTED: { version: string; commit: string; guides: string[] } = { version: "", commit: "", guides: [] };
/** A guide as the site shows it, and the commit it comes from. */
export function shown(slug: string): { guide: Doc; commit: string; correctedOn: string | null } {
	const later = LATER.guides.find((x) => x.slug === slug);
	return later ? { guide: later, commit: LATER.commit!, correctedOn: LATER.date } : { guide: doc(slug), commit: PIN, correctedOn: null };
}

/** The reference shelf, in reading order. The label is what the shelf calls a guide. */
export const SHELVES: { label: string; docs: [slug: string, label: string][] }[] = [
	{ label: "USE IT", docs: [["overview", "Overview"], ["getting-started", "Getting started"], ["cli", "CLI and revisions"], ["workbench", "Workbench"]] },
	{ label: "THE CONTRACTS", docs: [["architecture", "Graph model"], ["adopting", "Use parts of Knotrail"], ["query-planning", "Queries"]] },
	{ label: "STORAGE", docs: [["ordered2", "Storage"], ["ordered2-format", "Every byte of a repository"], ["compact-storage", "Fewer bytes, an experiment"], ["dense-format", "Every byte of the compact form"], ["session-format", "Every byte of a saved session"], ["storage-format", "The old files, up to v0.8"]] },
	{ label: "COMPUTATION", docs: [["compute", "Incremental execution"], ["substitution", "Swap a part"], ["bindings", "Python and C"]] },
	{ label: "THE EVIDENCE", docs: [["performance", "Measurements"], ["conformance", "Conformance"], ["roadmap", "Roadmap"], ["changelog", "Changelog"]] },
];

export function doc(slug: string): Doc {
	const d = DOCS.find((x) => x.slug === slug);
	if (!d) throw new Error(`No guide called ${slug}`);
	return d;
}
export const sourceLink = (path: string, commit = PIN) => `${REPO}/blob/${commit}/${path}`;

/** GitHub's heading anchors. */
export const anchor = (heading: string) => heading.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").trim().replace(/\s/g, "-");

function body(slug: string, heading: string): string {
	const lines = shown(slug).guide.markdown.split("\n");
	let fenced = false;
	let level = 0;
	const out: string[] = [];
	for (const line of lines) {
		if (line.startsWith("```")) fenced = !fenced;
		const h = fenced ? null : line.match(/^(#+) (.+)$/);
		if (h && level && h[1].length <= level) break;
		if (h && !level && h[2] === heading) level = h[1].length;
		else if (level) out.push(line);
	}
	if (!level) throw new Error(`${slug} has no section "${heading}". Update the page that quotes it.`);
	return out.join("\n").trim();
}

export type Quote = { key: string; source: string; heading: string; text: string; href: string };

/** One section, for a page that quotes it. Link targets are dropped, words are not. */
export function section(slug: string, heading: string): Quote {
	const d = doc(slug);
	const text = body(slug, heading)
		.replace(/```mermaid[\s\S]*?```\n*/g, "")
		.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
		.replace(/^#+ (.+)$/gm, "**$1**");
	return { key: slug + heading, source: d.path, heading, text, href: `/docs/${slug}#${anchor(heading)}` };
}

/** A published table as evidence, so no figure is ever typed twice. */
export function table(slug: string, heading: string, nth = 0): EvidenceTableData & { rowLabel: string } {
	const blocks: string[][] = [];
	let open = false;
	for (const line of body(slug, heading).split("\n")) {
		if (!line.startsWith("|")) { open = false; continue; }
		if (!open) blocks.push([]);
		open = true;
		blocks.at(-1)!.push(line);
	}
	const block = blocks[nth];
	if (!block) throw new Error(`${slug} "${heading}" has no table ${nth}`);
	const cells = (line: string) => line.trim().slice(1, -1).split("|").map((c) => c.trim().replace(/\*\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/`/g, ""));
	const [head, , ...rest] = block.map(cells);
	const columns = head.slice(1).map((label, i) => ({ id: `c${i}`, label }));
	return {
		rowLabel: head[0] || "Measure",
		columns,
		rows: rest.map((r, i) => ({ id: `r${i}`, label: r[0], values: Object.fromEntries(columns.map((c, j) => [c.id, r[j + 1] || { missing: "not-measured" as const }])) })),
	};
}
