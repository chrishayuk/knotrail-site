import type { ReactNode } from "react";
import { Marked } from "marked";
import { Views } from "./Views";
import { anchor, DOCS, sourceLink, type Doc } from "@/data/docs";

/** Join a relative link to the folder of the guide that contains it. */
function resolve(from: string, to: string) {
	const parts = from.split("/").slice(0, -1);
	for (const p of to.split("/")) p === ".." ? parts.pop() : p !== "." && parts.push(p);
	return parts.join("/");
}
type Source = (path: string) => string;
/** Links between guides stay on this site. Links to code go to the pinned commit. */
export function target(d: Doc, href: string, source: Source = sourceLink) {
	if (/^(https?:|#|mailto:)/.test(href)) return href;
	const [path, hash] = href.split("#");
	const full = resolve(d.path, path);
	const guide = DOCS.find((x) => x.path === full);
	return (guide ? `/docs/${guide.slug}` : source(full)) + (hash ? `#${hash}` : "");
}
export function toHtml(d: Doc, markdown: string, source?: Source): string {
	const md = new Marked({ gfm: true });
	const plain = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
	md.use({ renderer: {
		heading({ tokens, depth }) { const html = this.parser.parseInline(tokens); return `<h${depth} id="${anchor(plain(html))}">${html}</h${depth}>\n`; },
		link({ href, tokens }) { return `<a href="${target(d, href, source).replace(/"/g, "&quot;")}">${this.parser.parseInline(tokens)}</a>`; },
	} });
	return (md.parse(markdown, { async: false }) as string).replaceAll("<table>", '<div class="scroll" tabindex="0" role="region" aria-label="Table"><table>').replaceAll("</table>", "</table></div>");
}

export function Guide({ doc, children }: { doc: Doc; children?: ReactNode }) {
	const parts = doc.markdown.split(/```mermaid[\s\S]*?```/);
	return <article className="guide voice-system col-span-12 lg:col-span-9 min-w-0">{children}{parts.map((p, i) => <div key={i} className="contents-part">{i > 0 && <Views />}<div dangerouslySetInnerHTML={{ __html: toHtml(doc, p) }} /></div>)}</article>;
}
