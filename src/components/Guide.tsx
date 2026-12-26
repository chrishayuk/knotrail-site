import type { ReactNode } from "react";
import { Marked, type Token } from "marked";
import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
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
function reader(d: Doc, source?: Source) {
	const md = new Marked({ gfm: true });
	const plain = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
	md.use({ renderer: {
		heading({ tokens, depth }) { const html = this.parser.parseInline(tokens); return `<h${depth} id="${anchor(plain(html))}">${html}</h${depth}>\n`; },
		link({ href, tokens }) { return `<a href="${target(d, href, source).replace(/"/g, "&quot;")}">${this.parser.parseInline(tokens)}</a>`; },
	} });
	return md;
}
const scrolling = (html: string) => html.replaceAll("<table>", '<div class="scroll" tabindex="0" role="region" aria-label="Table"><table>').replaceAll("</table>", "</table></div>");
export function toHtml(d: Doc, markdown: string, source?: Source): string {
	return scrolling(reader(d, source).parse(markdown, { async: false }) as string);
}
/** A guide with its code in the shared block. Code inside a list stays in the list. */
export function Words({ doc, markdown, source }: { doc: Doc; markdown: string; source?: Source }) {
	const md = reader(doc, source), tokens = md.lexer(markdown);
	const groups: Token[][] = [];
	for (const t of tokens) t.type === "code" || !groups.length || groups[groups.length - 1][0].type === "code" ? groups.push([t]) : groups[groups.length - 1].push(t);
	return groups.map((g, i) => (g[0].type === "code" ? <CodeBlock key={i} code={g[0].text} /> : <div key={i} dangerouslySetInnerHTML={{ __html: scrolling(md.parser(g)) }} />));
}

export function Guide({ doc, children }: { doc: Doc; children?: ReactNode }) {
	const parts = doc.markdown.split(/```mermaid[\s\S]*?```/);
	return <article className="guide voice-system col-span-12 lg:col-span-9 min-w-0">{children}{parts.map((p, i) => <div key={i} className="contents-part">{i > 0 && <Views />}<Words doc={doc} markdown={p} /></div>)}</article>;
}
