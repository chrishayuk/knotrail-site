import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Hero } from "@chrishayuk/hause/components/forms/Hero";
import { ClinicsPicture } from "@/components/ClinicsPicture";
import { EarlyPicture } from "@/components/EarlyPicture";
import { LimitPicture } from "@/components/LimitPicture";
import { LivePicture } from "@/components/LivePicture";
import { MatterCards } from "@/components/MatterCards";
import { BackPicture, ChangePicture, FollowPicture } from "@/components/Pictures";
import { ReasonPicture } from "@/components/ReasonPicture";
import { RoundPicture } from "@/components/RoundPicture";
import { SwapPicture } from "@/components/SwapPicture";
import { WhatIfPicture } from "@/components/WhatIfPicture";
import { CLINICS, counted, EARLY, WHAT_IF, LIMIT, LIVE, REASON, ROADS, STEPS } from "@/data/runs";

export const metadata: Metadata = { title: "Knotrail Demos", description: "Run for thousands of steps, choose how much to remember, put wrong learning right, and see what stays when you forget. And eleven small demos to press: change a power grid, follow a connection, go back, run a shop that waits, set a limit, swap a sum, plan a delivery round, replace a part, find the nearest clinic, ask what if and stop early.", alternates: { canonical: "/demos" } };
const LINE = { borderColor: "var(--color-mist)" };
const LINK = "voice-system text-base inline-block border-b pb-1 mt-6";

function Demo({ id, n, title, text, more, children }: { id: string; n: number; title: string; text: string; more: [href: string, label: string]; children: ReactNode }) {
	return (
		<section id={id} className="hause-grid items-center gap-y-10 py-20 sm:py-24 border-t" style={LINE}>
			<div className="col-span-12 lg:col-span-4">
				<p className="voice-editorial text-3xl" style={{ color: "var(--color-accent)" }}>{n}</p>
				<h2 className="voice-editorial text-4xl sm:text-5xl leading-none mt-3">{title}</h2>
				<p className="voice-system text-lg leading-relaxed opacity-85 mt-5">{text}</p>
				<Link href={more[0]} className={LINK} style={{ borderColor: "var(--color-accent)" }}>{more[1]} →</Link>
			</div>
			<div className="col-span-12 lg:col-start-6 lg:col-span-7 min-w-0">{children}</div>
		</section>
	);
}

export default function Page() {
	return (
		<main>
			<Hero kicker="DEMOS" title="PRESS SOMETHING" dek="Four new demos and eleven small ones. Nothing to install, nothing to break." />
			<section id="new" className="hause-grid gap-y-8 py-16 sm:py-20 border-t" style={LINE}>
				<h2 className="col-span-12 lg:col-span-6 voice-editorial text-4xl sm:text-5xl leading-none">New in v0.10.</h2>
				<p className="col-span-12 lg:col-start-7 lg:col-span-6 voice-system text-lg leading-relaxed opacity-85">Long runs that hold less in memory, and learning that can be put right. Press the drawings here, or go straight to the demos.</p>
				<MatterCards />
				<p className="col-span-12 lg:col-span-9 voice-system text-lg leading-relaxed opacity-85">There is one more new demo: <Link href="/what-remains" className="underline underline-offset-4">What happens when you forget?</Link> Some scales learn, let their old results go, and are corrected. The demo is new. What it shows is not a new feature of v0.10.</p>
			</section>
			<section className="hause-grid py-14 border-t" style={LINE}><div className="col-span-12 lg:col-span-9"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">More in the playground.</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-5">A shop that is stopped and goes on, a Sudoku, a maze and more. Each one runs real Knotrail in your browser.</p><Link href="/playground" className={LINK} style={{ borderColor: "var(--color-accent)" }}>Open the playground →</Link></div></section>
			<Demo id="change" n={1} title="Change a power grid." text="Improve a line, then break a plant. The parts that light up are the only ones worked out again." more={["/execution", "How it knows"]}><ChangePicture steps={STEPS} /></Demo>
			<Demo id="follow" n={2} title="Follow the power." text="Press a place to see everything that depends on it." more={["/graph", "How connections are stored"]}><FollowPicture /></Demo>
			<Demo id="back" n={3} title="Change your mind." text="Move a wire, then go back. Both versions are kept." more={["/revisions", "How versions are kept"]}><BackPicture /></Demo>
			<div id="shop" className="pt-20 sm:pt-24 border-t" style={LINE}>
				<div className="hause-grid pb-10"><div className="col-span-12 md:col-span-7"><p className="voice-editorial text-3xl" style={{ color: "var(--color-accent)" }}>4</p><h2 className="voice-editorial text-4xl sm:text-5xl leading-none mt-3">Run a small shop.</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-5">A payment waits for a price and two approvals. Later, a delivery falls short.</p><Link href="/live" className={LINK} style={{ borderColor: "var(--color-accent)" }}>Graphs that wait →</Link></div></div>
				<LivePicture steps={LIVE.slice(1)} />
			</div>
			<Demo id="limit" n={5} title="Set a limit." text="Say how much work a change may do. If it needs more, nothing happens." more={["/docs/compute#what-a-call-may-spend", "The full guide"]}><LimitPicture limit={LIMIT} /></Demo>
			<Demo id="reason" n={6} title="Same answer, different reason." text="Swap two numbers and the total stays the same. Only the part that cares why runs again. Try it first, and see what would change." more={["/docs/compute#values-and-evidence", "The full guide"]}><ReasonPicture steps={REASON} /></Demo>
			<Demo id="round" n={7} title="Plan a delivery round." text="Pick out one kind of connection without looking through the rest." more={["/docs/architecture#outgoing-uses-by-relationship", "The full guide"]}><RoundPicture /></Demo>
			<Demo id="swap" n={8} title="Swap a part. Swap it back." text="Use something simpler in place of part of a graph. If it turns out wrong, undo only that." more={["/docs/substitution", "The full guide"]}><SwapPicture /></Demo>
			<Demo id="clinics" n={9} title="Find the nearest clinic." text="Six towns on a loop of road, and no clinic yet. Open one, open another, then close the first." more={["/docs/compute#loops-and-absent-things", "The full guide"]}><ClinicsPicture steps={CLINICS} roads={ROADS} /></Demo>
			<Demo id="what-if" n={10} title="Ask what if." text="Try a change on something that is running. See what would be different. Then take it back, and nothing has changed." more={["/docs/compute#trying-a-change", "The full guide"]}><WhatIfPicture steps={WHAT_IF} names={WHAT_IF.map((s) => counted(s.members))} /></Demo>
			<Demo id="early" n={11} title="Stop early." text="A million steps rest on one total. Change how it is worked out, and see how far Knotrail has to look." more={["/docs/compute#stopping-where-values-stay-the-same", "The full guide"]}><EarlyPicture run={EARLY} /></Demo>
			<section className="hause-grid py-16 border-t" style={LINE}><p className="col-span-12 md:col-span-8 voice-system text-base leading-relaxed opacity-75">The results in demos 1, 4, 5, 6, 9, 10 and 11 were recorded from real Knotrail runs. Demos 7 and 8 follow Knotrail&apos;s own examples. Demos 2 and 3 are drawings of the idea. The calls for swapping a part, in demo 8, may still change.</p></section>
			<Connection text="Now do it for real." links={[{ href: "/explorer", label: "TRY THE COMMANDS" }, { href: "/tutorials", label: "WATCH THE VIDEOS" }, { href: "/get-started", label: "GET STARTED" }]} />
		</main>
	);
}
