import type { Metadata } from "next";
import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { StepsPicture } from "@/components/StepsPicture";
import { EARLY } from "@/data/runs";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "A Hundred Thousand Steps Left Alone: Knotrail Playground", description: "Swap two numbers whose total stays the same, and see how many of the steps behind it Knotrail has to look at: all of them, or one. It runs in your browser.", alternates: { canonical: "/steps" } };
const LINE = { borderColor: "var(--color-mist)" };
const FACTS: [string, string][] = [
	["Followed to the end.", "Every step keeps a record of how its number was made. After a swap that record is different all the way down, although no number is. So Knotrail looks at every step, and runs none of them."],
	["Stopped early.", "You say that a step cares what number it reads, and not how it was made. Then a change stops where the numbers stay the same. Numbers and reasons are right. The records of the steps that were left alone are not kept."],
	["Nothing is lost.", "Ask a step that was left alone, and Knotrail works its record out then. Or follow changes to the end again, and every record is brought up to date. A step that audits how its input came about is always told."],
];

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-10 pb-12 sm:pt-16">
				<div className="col-span-12 lg:col-span-9">
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>PLAYGROUND · EXPERIMENT</p>
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none mt-5">Change something. Compute only what matters.</h1>
					<p className="voice-system text-xl leading-relaxed opacity-85 mt-6 max-w-3xl">Swap 1 + 2 for 2 + 1. The total is still 3, so nothing that rests on it can be different. How much work is it to be sure?</p>
				</div>
			</header>
			<section className="hause-grid pb-20"><div className="col-span-12 lg:col-span-8 min-w-0"><StepsPicture million={EARLY} /></div></section>
			<section className="hause-grid gap-y-10 py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-5xl leading-none">What stopping early gives up</h2>
				{FACTS.map(([title, text]) => <div key={title} className="col-span-12 md:col-span-4"><h3 className="voice-editorial text-2xl">{title}</h3><p className="voice-system text-base leading-relaxed opacity-85 mt-3">{text}</p></div>)}
			</section>
			<section className="hause-grid py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-3xl sm:text-4xl">What is real here?</h2>
				<div className="col-span-12 md:col-span-9 voice-system text-base leading-relaxed opacity-80 mt-4 space-y-4">
					<p>The hundred thousand steps are Knotrail {VERSION} running in your browser. The counts are the engine&apos;s own, and the times are your computer&apos;s. The orange sweep takes as long as the change really took, between a quarter of a second and two and a half.</p>
					<p>A million steps need more memory and patience than a page should ask for, so those two counts were recorded from the released Knotrail. Run them yourself:</p>
				</div>
				<div className="col-span-12 md:col-span-9 mt-4"><CodeBlock kind="shell" code="cargo run --release --locked -p knotrail --example propagation --features compute -- 1000000" name="the million steps" /></div>
			</section>
			<Connection text="When is it safe to stop?" links={[{ href: "/docs/compute#stopping-where-values-stay-the-same", label: "STOPPING WHERE VALUES STAY THE SAME" }, { href: "/demos#reason", label: "SAME ANSWER, DIFFERENT REASON" }, { href: "/playground", label: "MORE TO PRESS" }]} />
		</main>
	);
}
