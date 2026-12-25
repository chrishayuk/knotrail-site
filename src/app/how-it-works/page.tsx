import type { Metadata } from "next";
import Link from "next/link";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Hero } from "@chrishayuk/hause/components/forms/Hero";
import { ACTS, CHAPTERS } from "@/data/chapters";

export const metadata: Metadata = { title: "How Knotrail Works", description: "Eleven short chapters on Knotrail: how connections are stored, how every version is kept, how only the affected parts are redone, and how it is tested.", alternates: { canonical: "/how-it-works" } };
export default function Page() {
	return (
		<main>
			<Hero kicker="HOW IT WORKS" title="ONE IDEA AT A TIME" dek="Each page starts in plain words. Read them in order, or open the one you want." />
			<section className="hause-grid pb-16">
				{ACTS.map((act) => (
					<div key={act.n} className="col-span-12 lg:col-span-4 mb-14">
						<h2 className="voice-editorial text-3xl mb-6">{act.question}</h2>
						{CHAPTERS.filter((c) => c.act === act.n).map((c) => (
							<Link key={c.slug} href={c.slug} className="block border-t py-5 hover:text-[var(--color-accent)]" style={{ borderColor: "var(--color-mist)" }}>
								<span className="voice-system text-lg block">{c.hook}</span>
								<span className="voice-evidence text-xs tracking-wider uppercase opacity-60 block mt-2">{c.name} →</span>
							</Link>
						))}
					</div>
				))}
			</section>
			<Connection text="Rather see it move?" links={[{ href: "/explorer", label: "TRY IT" }, { href: "/file-format", label: "LOOK INSIDE A FILE" }, { href: "/workbench", label: "THE MAC APP" }]} />
		</main>
	);
}
