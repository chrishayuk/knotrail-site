import type { Metadata } from "next";
import Link from "next/link";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Measured } from "@/components/Exhibit";
import { Terms } from "@/components/Plain";
import { REPO } from "@/data/docs";
import { VERSION } from "@/data/version";
import million from "@/data/million.json";
import { HEADING, HIGHER, LOWER, times, type Pair } from "@/data/compare";

export const metadata: Metadata = { title: "Knotrail v0.10.0 Against v0.9.0", description: "What got quicker and smaller in Knotrail v0.10.0, and what got slower. Both sides, from the released measurements.", alternates: { canonical: "/compare-0-9" } };
const LINE = { borderColor: "var(--color-mist)" };
const ACCENT = { borderColor: "var(--color-accent)" };

/** Both sides use this, so that neither is shown larger than the other. */
function Side({ id, title, dek, rows }: { id: string; title: string; dek: string; rows: Pair[] }) {
	return (
		<div id={id} className="col-span-12 lg:col-span-6 min-w-0 scroll-mt-24">
			<h2 className="voice-editorial text-4xl sm:text-5xl leading-none">{title}</h2>
			<p className="voice-system text-lg leading-relaxed opacity-85 mt-5 mb-8 lg:min-h-24">{dek}</p>
			<table className="w-full text-left voice-system text-base">
				<thead><tr className="opacity-75"><th scope="col" className="font-normal py-2 pr-3">What</th><th scope="col" className="font-normal py-2 pr-3 text-right">v0.9.0</th><th scope="col" className="font-normal py-2 text-right">v0.10.0</th></tr></thead>
				<tbody>
					{rows.map((r) => (
						<tr key={r.what + r.run} className="border-t align-top" style={LINE}>
							<th scope="row" className="font-normal py-3 pr-3">{r.what}<span className="block text-sm opacity-75 mt-1">{r.run}</span></th>
							<td className="py-3 pr-3 text-right"><span className="text-xl">{r.before}</span><span className="block text-sm opacity-75 mt-1">{r.unit}</span></td>
							<td className="py-3 text-right"><span className="text-xl">{r.after}</span><span className="block text-sm opacity-75 mt-1">{times(r)}</span></td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-8 sm:pt-14 pb-16">
				<h1 className="col-span-12 voice-editorial text-5xl sm:text-7xl leading-none">Quicker here, slower there.</h1>
				<p className="col-span-12 md:col-span-8 voice-system text-lg sm:text-xl leading-relaxed opacity-85">v0.10.0 against v0.9.0. The same calculations gave the same answers in both. What they cost is different, and not always less.</p>
			</header>
			<section className="hause-grid gap-y-10 py-20 border-t" style={LINE}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">What was run.</h2></div>
				<div className="col-span-12 lg:col-span-8"><Terms items={[
					["Two calculations", "Both are made up for the measurement, with 74 steps and 100,000 ticks. One learns, so it makes a new version of its graph at every tick. The other doesn't learn, and is told everything anew at every tick."],
					["Limits in v0.10.0 only", "v0.10.0 held the results of 50 ticks, and 4 MB each of what it was told and of the graph. v0.9.0 has no such limits. By default v0.10.0 has none set either."],
					["The same limit on the file", "Saved results were limited to 64 MB in both versions."],
					["One run each", "Seconds are from a quiet Mac. Memory and instructions are from a shared Mac under load. The highest memory changes from run to run: for the graph that learns it was 643 and 704 MB in v0.9.0, and 100 to 105 in v0.10.0."],
				]} /></div>
			</section>
			<section className="hause-grid gap-y-16 py-20 border-t" style={LINE}>
				<Side id="less" title="What takes less." dek="With the limits set. Most of the memory is saved because old results are let go." rows={LOWER} />
				<Side id="more" title="What takes more." dek="What was let go has to come from somewhere when it is needed again." rows={HIGHER} />
			</section>
			<section id="why" className="hause-grid gap-y-10 py-20 border-t scroll-mt-24" style={LINE}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">Why it takes more.</h2></div>
				<div className="col-span-12 lg:col-span-8"><Terms items={[
					["Opening a graph that learns", "The limit of 4 MB was too small for the lists that say where 384,000 small pieces lie. So opening read 30.6 GB, much of it the same bytes again. Without that limit it was 1.1 GB."],
					["Correcting far back", "The correction was 1,000 ticks back, and results were held for 50. Here a total goes on from its own value of the tick before, so everything from the first tick on is worked out again."],
					["The first save after opening", "It takes 1.7 to 2.5 times the work, with limits and without. That was measured in runs of 2,000 and 10,000 ticks."],
					["Short runs", "A save now looks at what it wrote and at what stood there before. In a run of 2,000 ticks that costs more than it saves. At 10,000 ticks it has made up for it."],
				]} /></div>
			</section>
			<section id="million" className="hause-grid gap-y-10 py-20 border-t scroll-mt-24" style={LINE}>
				<h2 className="col-span-12 lg:col-span-5 voice-editorial text-4xl sm:text-5xl leading-none">A million steps at once.</h2>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 voice-system text-lg leading-relaxed opacity-85 space-y-4">
					<p>With a graph of a million steps, v0.10.0 takes clearly more memory. After opening, one tick and a save, the whole process held {million.process["v0.10.0"].toLocaleString("en")} MB. With v0.9.0 it held {million.process["v0.9.0"]} MB. Neither had limits.</p>
					<p>That was one run each, and one run differs from another. v0.9.0 with at most 64 MB of saved results held {million.process["v0.9.0 with 64 MB of saved results"].toLocaleString("en")} MB.</p>
					<p>What the program itself asks for is a smaller part of it. At the first tick that was {million.asked["v0.10.0"].peak} bytes for each step at the highest, against {million.asked["v0.9.0"].peak}. What stayed afterwards was the same in both, {million.asked["v0.10.0"].kept} bytes. This is from Knotrail&apos;s example <code>{million.asked.example}</code>, run twice with each version, with the same figures both times.</p>
					<p>None of these figures is in the guide. They were measured on {million.recorded}, those of the process with the last commit before the release, <code>{million.process.commit}</code>, which has the same code. That commit has another id now. <a href={`${REPO}/blob/v${VERSION}/COMMITS.md`} className="border-b" style={ACCENT}>Old and new ids</a>.</p>
				</div>
			</section>
			<section id="later" className="hause-grid gap-y-10 py-20 border-t scroll-mt-24" style={LINE}>
				<h2 className="col-span-12 lg:col-span-5 voice-editorial text-4xl sm:text-5xl leading-none">Damage is noticed later.</h2>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 voice-system text-lg leading-relaxed opacity-85 space-y-4">
					<p>v0.9.0 read the whole log of a calculation at every save. So it noticed a damaged old entry at the next save. v0.10.0 reads only a part each time. That is why saves in a long run take less.</p>
					<p>The price: in trials such damage was noticed up to 320 saves later. In 4 of them a small file could not be opened afterwards, although every entry was still there.</p>
					<p>So run <code>knotrail audit</code> from time to time, and keep a backup. <Link href="/recovery" className="border-b" style={ACCENT}>When something goes wrong</Link>.</p>
				</div>
			</section>
			<section id="same" className="hause-grid gap-y-10 py-20 border-t scroll-mt-24" style={LINE}>
				<h2 className="col-span-12 lg:col-span-5 voice-editorial text-4xl sm:text-5xl leading-none">What did not get better.</h2>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 voice-system text-lg leading-relaxed opacity-85 space-y-4">
					<p>Memory still grows with the ticks, also with every limit set. <Link href="/memory#grows" className="border-b" style={ACCENT}>How much</Link>.</p>
					<p>A checkpoint every 100 ticks took nearly all the work of a run of 100,000, in both versions. The cause has been found since. When a calculation is loaded, each checkpoint is looked for from the end of the log. v0.10.2 repairs it, and v0.10.0 does not have the repair.</p>
				</div>
			</section>
			<Measured doc="performance" heading={HEADING} nth={2} caption="All the seconds" note="One run of each, on a quiet Mac. Dense is the one that is told everything at every tick." />
			<Measured doc="performance" heading={HEADING} caption="The graph that learns: highest memory, in MB" note="One run of each, on a shared Mac under load. A correction comes after an opening in a new process, so it includes that." />
			<Measured doc="performance" heading={HEADING} nth={1} caption="The graph that learns: work" note="Thousand million instructions." />
			<Measured doc="performance" heading={HEADING} nth={3} caption="Two that do not learn" note="Checkpoints is a run with a checkpoint every 100 ticks." />
			<Measured doc="performance" heading={HEADING} nth={4} caption="Short runs, and the first save after opening" note="Millions of instructions. Everything is told at each tick, with a save after every ten." />
			<Connection text="Should you set the limits?" links={[{ href: "/memory", label: "HOLD LESS IN MEMORY" }, { href: "/from-0-9", label: "MOVE FROM V0.9" }, { href: "/docs/performance#a-hundred-thousand-ticks-with-limits-on-memory", label: "THE GUIDE: ALL OF IT" }]} />
		</main>
	);
}
