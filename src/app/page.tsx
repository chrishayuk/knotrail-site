import type { Metadata } from "next";
import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import Link from "next/link";
import type { ReactNode } from "react";
import { BackPicture, ChangePicture } from "@/components/Pictures";
import { ProblemPicture } from "@/components/Problem";
import { CarryOnPicture } from "@/components/CarryOnPicture";
import { EarlyPicture } from "@/components/EarlyPicture";
import { LookAround } from "@/components/LookAround";
import { MatterCards } from "@/components/MatterCards";
import { Video } from "@/components/Video";
import { TacticGraph } from "@/components/zero/TacticGraph";
import "@/app/zero/zero.css";
import { REPO } from "@/data/docs";
import { EARLY, STEPS } from "@/data/runs";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const PROJECTS: [href: string, name: string, text: string, more: string][] = [
	["/how-it-works", "Knotrail", "Change a calculation, see what it affects, and go back any time.", "How it works"],
	["/learn", "Knotrail Learn", "A library that tests how something a program already knows changes what it can learn next.", "Run the experiment"],
	["/zero", "Knotrail Zero", "An AI without a neural network that taught itself to play.", "Play against it"],
];

/** What people already use, and when that is the better choice. */
const OTHERS: [name: string, when: string, knotrail: string][] = [
	["Salsa", "You are writing a compiler or an editor tool in Rust, and want the latest answer quickly.", "You also want the earlier versions, and to change the connections as well as the inputs."],
	["Bazel", "You build and test software, and your steps are commands that turn files into files.", "Your steps are calculations inside your own program, and they can carry on from one day to the next."],
	["Git", "You keep versions of files that people write.", "You keep versions of a calculation, and need to know which results a change affects."],
];

/** One idea, one picture. Anything longer belongs on another page. */
function Idea({ title, text, more, children, first = false }: { title: string; text: string; more?: [href: string, label: string]; children: ReactNode; first?: boolean }) {
	const H = first ? "h1" : "h2";
	return (
		<section className={`hause-grid items-center gap-y-10 ${first ? "pt-8 pb-20 sm:pt-16 sm:pb-28" : "py-20 sm:py-28 border-t"}`} style={{ borderColor: "var(--color-mist)" }}>
			<div className="col-span-12 lg:col-span-5">
				<H className={`voice-editorial leading-[1] ${first ? "text-5xl sm:text-7xl" : "text-4xl sm:text-6xl"}`}>{title}</H>
				<p className="voice-system text-lg sm:text-xl leading-relaxed opacity-85 mt-6 max-w-md">{text}</p>
				{first && (
					<div className="flex flex-wrap gap-3 mt-8">
						<Link href="/playground" className="voice-system text-lg font-medium min-h-14 px-7 inline-flex items-center" style={{ background: "var(--color-accent)", color: "var(--color-ink)" }}>Try it here</Link>
						<a href={REPO} className="voice-system text-lg min-h-14 px-7 inline-flex items-center border" style={{ borderColor: "var(--color-mist)" }}>See it on GitHub</a>
					</div>
				)}
				{more && <Link href={more[0]} className="voice-system text-base inline-block border-b pb-1 mt-6" style={{ borderColor: "var(--color-accent)" }}>{more[1]} →</Link>}
			</div>
			<div className="col-span-12 lg:col-start-7 lg:col-span-6 min-w-0">{children}</div>
		</section>
	);
}

export default function Home() {
	return (
		<main>
			<Idea first title="Change one thing. See what it affects." text="Knotrail is a free, open-source engine for calculations where one step feeds the next. It redoes only what a change affects, keeps every version, and can tell you why a result is what it is." more={["/execution", "How it knows what to redo"]}><ChangePicture steps={STEPS} /></Idea>
			<section className="zero z-band" id="zero">
				<h2>Take a thought out of an AI.</h2>
				<p className="z-lede">A learner in Knotrail Zero was never told how to win at Connect Four. It found three patterns in unfinished games, and built a tactic from them. Take one out. Knotrail works out what that affects, runs only that, and saves it as a new version.</p>
				<TacticGraph small />
				<div className="z-row"><Link className="z-button z-primary" href="/zero">Meet Knotrail Zero</Link></div>
			</section>
			<section id="projects" className="hause-grid gap-y-8 py-20 sm:py-28 border-t" style={{ borderColor: "var(--color-mist)" }}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-6xl leading-[1]">One engine, and what we build with it.</h2>
				{PROJECTS.map(([href, name, text, more]) => (
					<Link key={href} href={href} className="col-span-12 md:col-span-4 border-t pt-5 hover:text-[var(--color-accent)]" style={{ borderColor: "var(--color-mist)" }}>
						<h3 className="voice-editorial text-3xl">{name}</h3>
						<p className="voice-system text-lg leading-relaxed opacity-85 mt-3">{text}</p>
						<span className="voice-system text-base inline-block border-b pb-1 mt-5" style={{ borderColor: "var(--color-accent)" }}>{more} →</span>
					</Link>
				))}
			</section>
			<section id="remember" className="hause-grid gap-y-8 py-20 sm:py-28 border-t" style={{ borderColor: "var(--color-mist)" }}>
				<h2 className="col-span-12 lg:col-span-6 voice-editorial text-4xl sm:text-6xl leading-[1]">Remember everything that matters.</h2>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 voice-system text-lg sm:text-xl leading-relaxed opacity-85 space-y-4">
					<p>Run for thousands of steps. Choose how much to keep in memory. Discover when something was learned incorrectly, put it right, and keep the history of both.</p>
					<p>What matters is what Knotrail was told. That stays. A result may go, because it can be worked out again.</p>
				</div>
				<MatterCards />
			</section>
			<Idea title="The problem it solves." text="Spreadsheets, software builds and AI models are all computational graphs. Change one step and you need to know three things. What is out of date? What is still good? What was it before? Knotrail is built to answer them." more={["/how-it-works", "How it works"]}><ProblemPicture /></Idea>
			<section id="compare" className="hause-grid gap-y-8 py-20 sm:py-28 border-t" style={{ borderColor: "var(--color-mist)" }}>
				<div className="col-span-12 lg:col-span-9">
					<h2 className="voice-editorial text-4xl sm:text-6xl leading-[1]">Who is it for?</h2>
					<p className="voice-system text-lg sm:text-xl leading-relaxed opacity-85 mt-6 max-w-3xl">Programmers whose calculations run for a long time, change often, and have to be explained later. If you only need one part of that, you may already have the right tool.</p>
				</div>
				{OTHERS.map(([name, when, knotrail]) => (
					<div key={name} className="col-span-12 md:col-span-4 border-t pt-5 voice-system text-lg leading-relaxed" style={{ borderColor: "var(--color-mist)" }}>
						<h3 className="voice-editorial text-3xl">{name}, or Knotrail?</h3>
						<p className="opacity-85 mt-3"><strong>{name}:</strong> {when}</p>
						<p className="opacity-85 mt-3"><strong>Knotrail:</strong> {knotrail}</p>
					</div>
				))}
				<p className="col-span-12 voice-system text-base opacity-70">Knotrail is younger than all three. Its calls and its file format may still change.</p>
			</section>
			<Idea title="Go back any time." text="Every change is a new version. The old one is never lost." more={["/demos", "More demos to press"]}><BackPicture /></Idea>
			<Idea title="Stop today. Carry on tomorrow." text="Save a running calculation. Close the program. Come back later and carry on. Even change something that happened before you stopped." more={["/carry-on", "Try it"]}><CarryOnPicture short /></Idea>
			<Idea title="A million steps. One look." text="If a change leaves the answer the same, Knotrail can stop right there. Everything after it stays as it was." more={["/demos#reason", "Same answer, different reason"]}><EarlyPicture run={EARLY} /></Idea>
			<Idea title="Prefer to click?" text="Knotrail Workbench is a Mac app. See the graph, move a wire and compare versions." more={["/workbench", "See the Mac app"]}>
				<Video slug="move-a-wire" steps={false} />
			</Idea>
			<LookAround />
			<Idea title="Try it on your computer." text="It runs inside your own program. No server and no account.">
				<CodeBlock kind="shell" code="cargo install --locked knotrail-cli" name="the install command" />
				<div className="flex flex-wrap items-center gap-x-6 gap-y-4 mt-6">
					<Link href="/get-started" className="voice-system text-base font-medium min-h-12 px-6 inline-flex items-center" style={{ background: "var(--color-accent)", color: "var(--color-ink)" }}>Get started</Link>
					<p className="voice-system text-base opacity-70 flex-1 basis-56">Free and open source. Coming from <Link href="/from-0-9" className="underline underline-offset-4">v0.9</Link> or <Link href="/from-0-8" className="underline underline-offset-4">v0.8</Link>? Read that first.</p>
				</div>
			</Idea>
		</main>
	);
}