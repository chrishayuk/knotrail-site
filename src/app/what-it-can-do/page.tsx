import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Hero } from "@chrishayuk/hause/components/forms/Hero";
import { Drawing, GROUP_ART, USE_ART } from "@/components/Drawings";
import { availability, GROUPS, OPERATIONS } from "@/data/operations";

export const metadata: Metadata = { title: "What Knotrail Can Do", description: "Every Knotrail operation with a picture: build a graph, follow connections, ask questions, change it, keep versions and redo only what changed.", alternates: { canonical: "/what-it-can-do" } };
const line = { borderColor: "var(--color-mist)" };

function Cell({ art, title, text, children }: { art: ReactNode; title: string; text: string; children?: ReactNode }) {
	return (
		<div className="border-r border-b p-5 sm:p-8" style={line}>
			<Drawing>{art}</Drawing>
			<h3 className="voice-editorial text-2xl sm:text-3xl mt-6">{title}</h3>
			<p className="voice-system text-base opacity-80 mt-2">{text}</p>
			{children}
		</div>
	);
}

export default function Page() {
	return (
		<main>
			<Hero kicker="WHAT IT CAN DO" title="PICK A JOB" dek="Press any word to see a before and after." />
			<section className="hause-grid pb-20">
				<h2 className="sr-only">Every operation</h2>
				<div className="col-span-12 grid sm:grid-cols-2 lg:grid-cols-3 border-t border-l" style={line}>
					{GROUPS.map((g) => {
						const items = OPERATIONS.filter((o) => o.group === g.id);
						const kinds = [...new Set(items.map(availability))];
						return (
							<Cell key={g.id} art={GROUP_ART[g.id]} title={g.title} text={g.text}>
								<ul className="flex flex-wrap gap-x-5 gap-y-1 mt-5">
									{items.map((o) => <li key={o.slug}><Link href={`/what-it-can-do/${o.slug}`} className="voice-system text-base inline-block py-1.5 underline underline-offset-4 decoration-[var(--color-accent)]">{o.name}</Link></li>)}
								</ul>
								<p className="voice-system text-sm opacity-60 mt-4">{kinds.length > 1 ? "Partly experimental" : kinds[0]}</p>
							</Cell>
						);
					})}
				</div>
				<p className="col-span-12 md:col-span-8 voice-system text-base opacity-75 leading-relaxed mt-8">These guides save and compare versions with experimental storage. You can already <Link href="/revisions" className="underline underline-offset-4">keep versions and go back</Link> without it.</p>
			</section>
			<section className="hause-grid py-20 border-t" style={line}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-6xl leading-none mb-10">What you could build.</h2>
				<div className="col-span-12 grid sm:grid-cols-3 border-t border-l" style={line}>
					<Cell art={USE_ART.sheet} title="A spreadsheet" text="Change one cell. The totals that use it follow." />
					<Cell art={USE_ART.build} title="A build system" text="Change one file. Rebuild only what includes it." />
					<Cell art={USE_ART.supply} title="A supply chain" text="Two routes, one shop. Add up what arrives." />
				</div>
			</section>
			<Connection text="Want to use one of these in your own program?" links={[{ href: "/get-started", label: "GET STARTED" }, { href: "/docs", label: "THE FULL GUIDES" }]} />
		</main>
	);
}
