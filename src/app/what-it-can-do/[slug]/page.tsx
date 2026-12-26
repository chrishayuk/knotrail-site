import type { Metadata } from "next";
import { VERSION } from "@/data/version";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@chrishayuk/hause/components/JsonLd";
import { breadcrumbLd } from "@chrishayuk/hause/seo";
import { Drawing, GROUP_ART } from "@/components/Drawings";
import { toHtml } from "@/components/Guide";
import { SITE } from "@/data/citation";
import { REPO } from "@/data/docs";
import { availability, GROUPS, OPERATIONS, operationSource } from "@/data/operations";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => OPERATIONS.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slug } = await params;
	const o = OPERATIONS.find((x) => x.slug === slug);
	if (!o) return {};
	return { title: `${o.name}: Graph Operation`, description: `${o.summary} Before: ${o.before}. After: ${o.after}.`, alternates: { canonical: `/what-it-can-do/${slug}` } };
}

export default async function Page({ params }: Props) {
	const { slug } = await params;
	const i = OPERATIONS.findIndex((x) => x.slug === slug);
	if (i < 0) notFound();
	const o = OPERATIONS[i], next = OPERATIONS[i + 1], group = GROUPS.find((g) => g.id === o.group)!;
	const side = "border p-6 sm:p-8 min-h-36 flex flex-col justify-between gap-6";
	return (
		<main>
			<JsonLd data={breadcrumbLd([{ name: "Knotrail", url: SITE }, { name: "What it can do", url: SITE + "/what-it-can-do" }, { name: o.name, url: `${SITE}/what-it-can-do/${slug}` }])} />
			<section className="hause-grid items-end gap-y-8 pt-12 pb-14">
				<div className="col-span-12 lg:col-span-8">
					<Link href="/what-it-can-do" className="voice-system text-base inline-block py-2" style={{ color: "var(--color-accent)" }}>← {group.title}</Link>
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none mt-4">{o.name}</h1>
					<p className="voice-system text-lg sm:text-xl leading-relaxed opacity-85 mt-6 max-w-2xl">{o.summary}</p>
					<p className="voice-system text-base opacity-60 mt-3">{availability(o)}</p>
				</div>
				<div className="hidden lg:flex col-span-4 justify-end"><Drawing>{GROUP_ART[group.id]}</Drawing></div>
			</section>
			<section className="hause-grid pb-16" aria-label="Before and after">
				<div className="col-span-12 grid sm:grid-cols-[1fr_auto_1fr] items-center gap-4 sm:gap-6">
					<div className={side} style={{ borderColor: "var(--color-mist)" }}><p className="voice-system text-base opacity-60">Before</p><p className="voice-editorial text-2xl sm:text-4xl">{o.before}</p></div>
					<svg viewBox="0 0 48 24" className="w-12 mx-auto rotate-90 sm:rotate-0" fill="none" stroke="var(--color-accent)" strokeWidth={3} aria-hidden="true"><path d="M2 12H44M34 3l10 9-10 9" /></svg>
					<div className={side} style={{ borderColor: "var(--color-accent)", background: "color-mix(in srgb, var(--color-accent) 14%, transparent)" }}><p className="voice-system text-base opacity-60">After</p><p className="voice-editorial text-2xl sm:text-4xl">{o.after}</p></div>
				</div>
			</section>
			<section className="hause-grid pb-20">
				{availability(o) !== "Research, not released" && <p className="col-span-12 md:col-span-8 voice-system text-base opacity-75 leading-relaxed">To follow along, get <a href={`${REPO}/tree/v${VERSION}`} className="underline underline-offset-4">Knotrail v{VERSION} from GitHub</a>. The guide calls this the tutorial checkout.</p>}
				<article className="guide voice-system col-span-12 lg:col-span-9 min-w-0" dangerouslySetInnerHTML={{ __html: toHtml({ ...o, title: o.name }, o.markdown, operationSource) }} />
				<div className="col-span-12 border-t mt-14 pt-6 flex flex-wrap justify-between gap-6 voice-system text-base" style={{ borderColor: "var(--color-mist)" }}>
					<a href={operationSource(o.path)} className="underline underline-offset-4">This guide on GitHub</a>
					<Link href={next ? `/what-it-can-do/${next.slug}` : "/what-it-can-do"} style={{ color: "var(--color-accent)" }}>{next ? `Next: ${next.name}` : "All operations"} →</Link>
				</div>
			</section>
		</main>
	);
}
