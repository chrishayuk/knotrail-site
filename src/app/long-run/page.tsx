import type { Metadata } from "next";
import Link from "next/link";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { LongRunPicture } from "@/components/LongRunPicture";
import { HIGHER, LOWER, times, type Pair } from "@/data/compare";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "A Hundred Thousand Steps in Little Memory: Knotrail Playground", description: "A long calculation holds only its latest results in memory. See what a recorded run of 100,000 steps saved and what it cost, and run a smaller one in your browser.", alternates: { canonical: "/long-run" } };
const LINE = { borderColor: "var(--color-mist)" };
const ACCENT = { borderColor: "var(--color-accent)" };
const pick = (rows: Pair[], what: string) => { const found = rows.filter((r) => r.what === what); if (!found.length) throw new Error("no such measurement: " + what); return found; };
const RECORDED = [...pick(LOWER, "Highest memory in training"), ...pick(LOWER, "Training, with its saves"), ...pick(HIGHER, "Opening"), ...pick(HIGHER, "Correction 1,000 ticks back")];
const FACTS: [string, string][] = [
	["What is let go.", "Results of older readings. What the meters said is all still there, so any result can be worked out again."],
	["Why it still grows.", "Here the readings themselves stay in memory, and only results are let go. Knotrail can put what it was told into a file too. Even then a little stays for every step."],
	["When it costs.", "Letting go is a little work at every step. Bringing back is much more. Correct something from long ago, and Knotrail has to work out again what it let go."],
];

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-10 pb-12 sm:pt-16">
				<div className="col-span-12 lg:col-span-9">
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>PLAYGROUND</p>
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none mt-5">A hundred thousand steps.</h1>
					<p className="voice-system text-xl leading-relaxed opacity-85 mt-6 max-w-3xl">A calculation that runs for a long time doesn&apos;t need all its old results in memory. Hold the latest ones and let the rest go. Try it with 20,000 readings, and see below what 100,000 took.</p>
				</div>
			</header>
			<section className="hause-grid pb-20"><div className="col-span-12 lg:col-span-8 min-w-0"><LongRunPicture /></div></section>
			<section className="hause-grid gap-y-10 py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-5xl leading-none">What you are looking at</h2>
				{FACTS.map(([title, text]) => <div key={title} className="col-span-12 md:col-span-4"><h3 className="voice-editorial text-2xl">{title}</h3><p className="voice-system text-base leading-relaxed opacity-85 mt-3">{text}</p></div>)}
			</section>
			<section id="recorded" className="hause-grid gap-y-10 py-20 border-t scroll-mt-24" style={LINE}>
				<div className="col-span-12 lg:col-span-5">
					<h2 className="voice-editorial text-4xl sm:text-5xl leading-none">The run of 100,000.</h2>
					<div className="voice-system text-lg leading-relaxed opacity-85 mt-6 space-y-4">
						<p>That is too much for a phone, so these figures are recorded. Two other calculations ran on a Mac, in v0.9.0 without limits and in v0.10.0 with them. Training is all 100,000 steps and the saves on the way.</p>
						<p>It took less time and much less memory. Correcting something from 1,000 steps back took far longer, and so did opening the one that learns.</p>
						<p>Each was run once. <Link href="/compare-0-9" className="border-b" style={ACCENT}>Every figure, and which limits were set</Link>.</p>
					</div>
				</div>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 min-w-0">
					<table className="w-full text-left voice-system text-base">
						<thead><tr className="opacity-75"><th scope="col" className="font-normal py-2 pr-3">Recorded</th><th scope="col" className="font-normal py-2 pr-3 text-right">v0.9.0</th><th scope="col" className="font-normal py-2 text-right">With limits</th></tr></thead>
						<tbody>{RECORDED.map((r) => (
							<tr key={r.what + r.run} className="border-t align-top" style={LINE}>
								<th scope="row" className="font-normal py-3 pr-3">{r.what}<span className="block text-sm opacity-75 mt-1">{r.run}</span></th>
								<td className="py-3 pr-3 text-right"><span className="text-xl">{r.before}</span><span className="block text-sm opacity-75 mt-1">{r.unit}</span></td>
								<td className="py-3 text-right"><span className="text-xl">{r.after}</span><span className="block text-sm opacity-75 mt-1">{times(r)}</span></td>
							</tr>
						))}</tbody>
					</table>
				</div>
			</section>
			<section className="hause-grid py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-3xl sm:text-4xl">What is real here?</h2>
				<div className="col-span-12 md:col-span-9 voice-system text-base leading-relaxed opacity-80 mt-4 space-y-4">
					<p>The two runs with the button are Knotrail {VERSION} in your browser, and nothing you do is sent anywhere. The meters are made up: <a className="border-b" href="https://github.com/chrishayuk/knotrail-site/tree/main/playground/held">a small Rust program</a> written for this site. Its only limit is on results, <code>held_ticks</code>. In a program of your own, use it with v0.10.1 or later. <Link href="/memory#repair" className="border-b">Why</Link>. The times are your computer&apos;s.</p>
					<p>In memory means the bytes that the program has asked for and not given back. The table counts the whole process, so don&apos;t compare the two.</p>
				</div>
			</section>
			<Connection text="How do you set this?" links={[{ href: "/remember", label: "HOW MUCH SHOULD I REMEMBER?" }, { href: "/memory", label: "HOLD LESS IN MEMORY" }, { href: "/compare-0-9", label: "V0.10 AGAINST V0.9.0" }, { href: "/playground", label: "MORE TO PRESS" }]} />
		</main>
	);
}
