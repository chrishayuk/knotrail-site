import type { ReactNode } from "react";
import { EvidenceTable } from "@chrishayuk/hause/components/EvidenceTable";
import { Excerpt } from "@chrishayuk/hause/components/forms/Excerpt";
import { section, table } from "@/data/docs";

/** The house measure for authored figures. */
export function Room({ kicker, headline, children, id }: { kicker?: string; headline?: string; children: ReactNode; id?: string }) {
	return (
		<section id={id} className="hause-grid py-16 sm:py-24 scroll-mt-24">
			<div className="col-span-12 md:col-start-2 md:col-span-10 lg:col-span-9 min-w-0">
				{kicker && <p className="voice-evidence text-xs tracking-[0.14em] uppercase mb-3 opacity-50">{kicker}</p>}
				{headline && <h2 className="voice-editorial text-2xl sm:text-4xl mb-10 max-w-2xl leading-tight">{headline}</h2>}
				{children}
			</div>
		</section>
	);
}

/** The clause itself, quoted from the guides and never retyped. */
export function Clause({ quotes }: { quotes: [doc: string, heading: string][] }) {
	return (
		<section className="hause-grid py-8">
			<div className="col-span-12 md:col-start-2 md:col-span-9 flex flex-col gap-10 min-w-0">
				{quotes.map(([d, h]) => {
					const q = section(d, h);
					return <Excerpt key={q.key} source={q.source} heading={q.heading} text={q.text} href={q.href} />;
				})}
			</div>
		</section>
	);
}

/** A published table, read from its guide. */
export function Measured({ doc, heading, nth, caption, note }: { doc: string; heading: string; nth?: number; caption: string; note?: string }) {
	return <Room><EvidenceTable {...table(doc, heading, nth)} caption={caption} note={note} source={{ label: "The guide this table is read from", href: section(doc, heading).href }} /></Room>;
}
