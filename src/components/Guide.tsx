import { Fragment, type ReactNode } from "react";
import type { Token } from "marked";
import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { FIGURES, Views } from "./GuideFigures";
import { anchor, type Doc } from "@/data/docs";
import { reader, scrolling, type Source } from "@/lib/guide";

/** A guide with its code in the shared block. Code inside a list stays in the list. */
export function Words({ doc, markdown, source }: { doc: Doc; markdown: string; source?: Source }) {
	const md = reader(doc, source), tokens = md.lexer(markdown);
	const figure = (t: Token) => (t.type === "heading" ? FIGURES[doc.slug]?.[anchor(t.text.replaceAll("`", ""))] : undefined);
	const groups: Token[][] = [];
	let open = false;
	for (const t of tokens) {
		if (open && t.type !== "code") groups[groups.length - 1].push(t);
		else groups.push([t]);
		open = t.type !== "code" && !figure(t);
	}
	return groups.map((g, i) => (g[0].type === "code" ? <CodeBlock key={i} code={g[0].text} /> : <Fragment key={i}><div dangerouslySetInnerHTML={{ __html: scrolling(md.parser(g)) }} />{figure(g[g.length - 1])}</Fragment>));
}

export function Guide({ doc, source, children }: { doc: Doc; source?: Source; children?: ReactNode }) {
	const parts = doc.markdown.split(/```mermaid[\s\S]*?```/);
	return <article className="guide voice-system col-span-12 lg:col-span-9 min-w-0">{children}{parts.map((p, i) => <div key={i} className="contents-part">{i > 0 && <Views />}<Words doc={doc} markdown={p} source={source} /></div>)}</article>;
}
