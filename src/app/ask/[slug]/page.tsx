import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { JsonLd } from "@chrishayuk/hause/components/JsonLd";
import { breadcrumbLd, qaLd } from "@chrishayuk/hause/seo";
import { Clause } from "@/components/Exhibit";
import { ANSWERS, answer } from "@/data/answers";
import { SITE } from "@/data/citation";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => ANSWERS.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const a = answer((await params).slug);
	if (!a) return {};
	return { title: a.question, description: a.answer.length > 155 ? a.answer.slice(0, a.answer.lastIndexOf(" ", 152)) + "…" : a.answer, alternates: { canonical: `/ask/${a.slug}` } };
}
export default async function Page({ params }: Props) {
	const a = answer((await params).slug);
	if (!a) notFound();
	const url = `${SITE}/ask/${a.slug}`;
	return (
		<main>
			<JsonLd data={qaLd({ question: a.question, answer: a.answer, url })} />
			<JsonLd data={breadcrumbLd([{ name: "Knotrail", url: SITE }, { name: "Ask", url: SITE + "/ask" }, { name: a.question, url }])} />
			<section className="hause-grid pt-20 pb-12">
				<div className="col-span-12 md:col-start-2 md:col-span-9">
					<p className="voice-evidence text-xs tracking-[0.14em] uppercase mb-6" style={{ color: "var(--color-accent)" }}>ASK · {a.group}</p>
					<h1 className="voice-editorial text-4xl sm:text-6xl leading-[1.02] mb-10">{a.question}</h1>
					<p className="voice-system text-lg sm:text-xl leading-relaxed opacity-90 max-w-3xl">{a.answer}</p>
				</div>
			</section>
			<Clause quotes={[a.clause]} />
			<Connection text="The chapter behind this answer goes further." links={[...a.more.map(([href, label]) => ({ href, label })), { href: "/ask", label: "ALL QUESTIONS" }]} />
		</main>
	);
}
