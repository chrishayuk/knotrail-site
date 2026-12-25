import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Answer } from "@chrishayuk/hause/components/forms/Answer";
import { Citation } from "@chrishayuk/hause/components/forms/Citation";
import { Hero } from "@chrishayuk/hause/components/forms/Hero";
import { Observation } from "@chrishayuk/hause/components/forms/Observation";
import { Provenance } from "@chrishayuk/hause/components/forms/Provenance";
import { JsonLd } from "@chrishayuk/hause/components/JsonLd";
import { breadcrumbLd, techArticleLd } from "@chrishayuk/hause/seo";
import { chapter } from "@/data/chapters";
import { citeMeta, record, SITE } from "@/data/citation";

export function chapterMeta(slug: string): Metadata {
	const c = chapter(slug);
	return { title: c.metaTitle, description: c.description, alternates: { canonical: slug }, other: citeMeta(slug) };
}

/** What every chapter shares: its opening, its plain answer, its reference and its sources. */
export function Chapter({ slug, children }: { slug: string; children: ReactNode }) {
	const c = chapter(slug);
	const cite = record(slug);
	return (
		<main>
			<JsonLd data={techArticleLd({ headline: c.name, description: c.description, url: SITE + slug, siteUrl: SITE, siteName: "Knotrail", datePublished: cite.published, author: "Chris Hay" })} />
			<JsonLd data={breadcrumbLd([{ name: "Knotrail", url: SITE }, { name: c.name, url: SITE + slug }])} />
			<Hero kicker={c.kicker} title={c.title} dek={c.dek} />
			<Observation label="IN PLAIN WORDS" text={c.plain} />
			<Answer id="answer" question={c.question} answer={c.answer} />
			{children}
			<Provenance record={cite} citeHref="#cite" />
			<Citation record={cite} note="One chapter of the Knotrail exhibition. To cite the software itself, use the reference at /cite." />
			<Sources items={c.sources} />
		</main>
	);
}

export function Sources({ items }: { items: string[] }) {
	return (
		<section className="hause-grid pb-32 pt-8 border-t" style={{ borderColor: "var(--color-mist)" }}>
			<div className="col-span-12">
				<p className="voice-evidence text-xs tracking-[0.14em] uppercase opacity-50 mb-4">SOURCES</p>
				<ul className="voice-evidence text-sm opacity-60 flex flex-col gap-1">{items.map((s) => <li key={s}>{s}</li>)}</ul>
			</div>
		</section>
	);
}
