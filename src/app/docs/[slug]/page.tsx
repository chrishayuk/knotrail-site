import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@chrishayuk/hause/components/JsonLd";
import { breadcrumbLd } from "@chrishayuk/hause/seo";
import { Guide } from "@/components/Guide";
import { PLAIN } from "@/data/plain";
import { SITE } from "@/data/citation";
import { VERSION } from "@/data/version";
import { doc, DOCS, PIN, SHELVES, sourceLink } from "@/data/docs";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => DOCS.map(({ slug }) => ({ slug }));
const ORDER = SHELVES.flatMap((s) => s.docs);
export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const d = doc((await params).slug);
	return { title: `${d.title} (guide)`, description: `${PLAIN[d.slug].text} The full Knotrail guide, for programmers.`, alternates: { canonical: `/docs/${d.slug}` } };
}
export default async function Page({ params }: Props) {
	const d = doc((await params).slug);
	const plain = PLAIN[d.slug];
	const next = ORDER[ORDER.findIndex(([s]) => s === d.slug) + 1];
	return (
		<main className="hause-grid pt-12 pb-24 items-start">
			<JsonLd data={breadcrumbLd([{ name: "Knotrail", url: SITE }, { name: "Guides", url: SITE + "/docs" }, { name: d.title, url: `${SITE}/docs/${d.slug}` }])} />
			<nav aria-label="Guides" className="shelf col-span-12 lg:col-span-3 lg:sticky lg:top-8">
				<details className="lg:hidden border-y py-4" style={{ borderColor: "var(--color-mist)" }}><summary className="voice-evidence text-xs tracking-[0.12em] uppercase cursor-pointer">All guides</summary><Shelf current={d.slug} /></details>
				<div className="hidden lg:block"><Shelf current={d.slug} /></div>
			</nav>
			<Guide doc={d}>
				<aside aria-label="In plain words" className="border-l-2 pl-5 mb-12" style={{ borderColor: "var(--color-accent)" }}>
					<p className="text-lg">{plain.text}</p>
					{plain.easier && <p className="text-base opacity-85">Easier to start with: <Link href={plain.easier[0]}>{plain.easier[1]}</Link></p>}
					{d.slug === "getting-started" && <p className="text-base opacity-85">This guide still names versions 0.3 and 0.4 in two places. Use {VERSION}. For a program that recalculates, see <Link href="/rust">Use Knotrail in a Rust program</Link>.</p>}
				</aside>
			</Guide>
			<div className="col-span-12 lg:col-start-4 lg:col-span-9 border-t mt-12 pt-6 flex flex-wrap justify-between gap-6 voice-evidence text-xs tracking-[0.08em] uppercase" style={{ borderColor: "var(--color-mist)" }}>
				<a href={sourceLink(d.path)} className="underline underline-offset-4">Source at {PIN.slice(0, 7)}</a>
				{next && <Link href={`/docs/${next[0]}`} style={{ color: "var(--color-accent)" }}>Next: {next[1]} →</Link>}
			</div>
		</main>
	);
}
function Shelf({ current }: { current: string }) {
	return SHELVES.map((s) => (
		<div key={s.label} className="mb-7 mt-4 lg:mt-0">
			<p className="voice-evidence text-[10px] tracking-[0.14em] opacity-50 mb-3">{s.label}</p>
			{s.docs.map(([slug, label]) => <Link key={slug} href={`/docs/${slug}`} aria-current={slug === current ? "page" : undefined} className="block py-1.5 voice-system text-sm opacity-75 hover:opacity-100">{label}</Link>)}
		</div>
	));
}
