import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Hero } from "@chrishayuk/hause/components/forms/Hero";
import { Drawing, GROUP_ART, USE_ART } from "@/components/Drawings";
import { availability, GROUPS, OPERATIONS } from "@/data/operations";

export const metadata: Metadata = { title: "What Knotrail Can Do", description: "Every Knotrail operation with a picture: build a graph, follow connections, ask questions, change it, keep versions, redo only what changed, and save it all and go on.", alternates: { canonical: "/what-it-can-do" } };
const line = { borderColor: "var(--color-mist)" };
const KEEP: [name: string, text: string, href: string, more: string][] = [
	["Save and go on", "Keep a running calculation in one file with its graph. Open it in another program and go on.", "/carry-on", "Try it"],
	["Correct the past", "Change something it was told long ago. Only what rests on it runs again.", "/change-the-past", "Try it"],
	["Write a checkpoint", "Mark a point to go on from. It is worked out twice before it counts.", "/evidence", "See what is kept"],
	["Keep less", "Set a limit on saved results. What isn't there is worked out when you ask for it.", "/forget", "Try it"],
	["Hold less in memory", "Limit what a long run holds while it works. The rest is read from the file or worked out again.", "/memory", "What it saves and costs"],
	["Get over damage", "Check the whole file, make a backup, and see what Knotrail does when something is wrong.", "/recovery", "Break it and see"],
];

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
								<p className="voice-system text-sm opacity-60 mt-4">{kinds.join(" · ")}</p>
							</Cell>
						);
					})}
				</div>
			</section>
			<section id="keep" className="hause-grid gap-y-10 py-20 border-t scroll-mt-24" style={line}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">Stop, and go on.</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-6">A calculation is worth more if it outlives the program that runs it.</p></div>
				<ul className="col-span-12 lg:col-span-8 border-t" style={line}>
					{KEEP.map(([name, text, href, more]) => (
						<li key={name} className="grid sm:grid-cols-[14rem_1fr] gap-x-6 gap-y-2 py-5 border-b" style={line}>
							<h3 className="voice-editorial text-2xl">{name}</h3>
							<p className="voice-system text-lg leading-relaxed">{text} <Link href={href} className="underline underline-offset-4 decoration-[var(--color-accent)]">{more}</Link></p>
						</li>
					))}
				</ul>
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
