import type { Metadata } from "next";
import Link from "next/link";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Hero } from "@chrishayuk/hause/components/forms/Hero";
import { ANSWERS } from "@/data/answers";

export const metadata: Metadata = { title: "Knotrail Questions and Answers", description: "Direct answers about Knotrail: what it is, how it names connections, why queries are refused, what survives a crash and what is still experimental.", alternates: { canonical: "/ask" } };
export default function Page() {
	const groups = [...new Set(ANSWERS.map((a) => a.group))];
	return (
		<main>
			<Hero kicker="ASK" title="DIRECT QUESTIONS" dek="Each one has a short answer, a permanent address and the passage of the guide it rests on." />
			<section className="hause-grid pb-16">
				<div className="col-span-12 md:col-start-2 md:col-span-9">
					{groups.map((g) => (
						<section key={g} className="act" aria-label={g}>
							<h2 className="voice-evidence text-xs tracking-widest opacity-60 mb-4">{g}</h2>
							{ANSWERS.filter((a) => a.group === g).map((a) => <Link key={a.slug} href={`/ask/${a.slug}`} className="block border-t py-4 voice-editorial text-xl sm:text-2xl leading-snug hover:text-[var(--color-accent)]" style={{ borderColor: "var(--color-mist)" }}>{a.question}</Link>)}
						</section>
					))}
				</div>
			</section>
			<Connection text="Some questions are better put to the graph itself." links={[{ href: "/explorer", label: "THE EXPLORER" }]} />
		</main>
	);
}
