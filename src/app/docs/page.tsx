import type { Metadata } from "next";
import { VERSION } from "@/data/version";
import Link from "next/link";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Hero } from "@chrishayuk/hause/components/forms/Hero";
import { PLAIN } from "@/data/plain";
import { LATER, PIN, REPO, SHELVES } from "@/data/docs";

export const metadata: Metadata = { title: "Knotrail Documentation", description: "The complete Knotrail guides: getting started, the CLI, the graph model, storage, every byte of the file, incremental execution, saved sessions, and benchmarks.", alternates: { canonical: "/docs" } };
export default function Page() {
	return (
		<main>
			<Hero kicker="DOCS" title="THE FULL GUIDES" dek="Written for programmers. New here? Start with How it works." />
			<section className="hause-grid pb-16">
				<div className="col-span-12 md:col-start-2 md:col-span-9">
					{SHELVES.map((s) => (
						<section key={s.label} className="act" aria-label={s.label}>
							<h2 className="voice-evidence text-xs tracking-widest opacity-60 mb-4">{s.label}</h2>
							{s.docs.map(([slug, label]) => <Link key={slug} href={`/docs/${slug}`} className="row"><span className="voice-editorial text-xl">{label}</span><span className="voice-system text-base opacity-80">{PLAIN[slug].text}</span></Link>)}
						</section>
					))}
					<p className="voice-evidence text-xs opacity-60 mt-12">Read from <a className="underline underline-offset-4" href={`${REPO}/commit/${PIN}`}>commit {PIN.slice(0, 12)}</a>.{LATER.commit && <> {LATER.guides.length} guides were corrected later, in <a className="underline underline-offset-4" href={`${REPO}/commit/${LATER.commit}`}>commit {LATER.commit.slice(0, 12)}</a>. They say so at the top.</>}</p>
				</div>
			</section>
			<Connection text="Looking for a type or a function?" links={[{ href: "/how-it-works", label: "HOW IT WORKS" }, { href: "/ask", label: "QUESTIONS" }, { href: `https://docs.rs/knotrail/${VERSION}/knotrail/`, label: "THE RUST API ON DOCS.RS" }]} />
		</main>
	);
}
