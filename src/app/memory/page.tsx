import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Measured } from "@/components/Exhibit";
import { Terms } from "@/components/Plain";

export const metadata: Metadata = { title: "Limits on Memory for Long Runs", description: "A long calculation can hold less in memory. Three limits, what each one lets go, what they saved in a run of 100,000 steps, and what they cost.", alternates: { canonical: "/memory" } };
const LINE = { borderColor: "var(--color-mist)" };
const ACCENT = { borderColor: "var(--color-accent)" };
const LIMITS = `let options = Options {
    // Results of the latest 50 ticks. Needs v0.10.1 or later.
    held_ticks: 50,
    // Bytes of what was observed.
    held_evidence: 4_000_000,
    ..Options::DEFAULT
};
// Bytes of versions of the graph.
store.hold_at_most(4_000_000);`;

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-8 sm:pt-14 pb-16">
				<h1 className="col-span-12 voice-editorial text-5xl sm:text-7xl leading-none">Hold less in memory.</h1>
				<p className="col-span-12 md:col-span-8 voice-system text-lg sm:text-xl leading-relaxed opacity-85">A calculation that runs for a long time collects more and more: results, readings and versions of its graph. By default Knotrail holds all of it in memory. You can say how much may stay there.</p>
			</header>
			<section className="hause-grid gap-y-10 py-20 border-t" style={LINE}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">Three limits.</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-6">Knotrail counts time in ticks. A tick is one step, such as one day in a shop or one reading of a meter.</p></div>
				<div className="col-span-12 lg:col-span-8"><Terms items={[
					["Results: held_ticks", "How many of the latest ticks hold their results in memory. An older result is looked up in the file, or worked out again, when something needs it."],
					["What it was told: held_evidence", "How many bytes of it stay in memory. It is never dropped from the file. When it is needed, it is read again and compared with its fingerprint. What has not been saved yet stays."],
					["Versions of the graph: Store::hold_at_most", "How many bytes of them stay in memory. The rest is read again from the file."],
				]} /></div>
			</section>
			<section className="hause-grid gap-y-10 py-20 border-t" style={LINE}>
				<div className="col-span-12 lg:col-span-5"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">Nothing is limited unless you ask.</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-6">You set the limits in your program. There is no command for them. They change time and memory, and never an answer. For <code>held_ticks</code> that needs v0.10.1 or later. <a href="#repair" className="border-b" style={ACCENT}>Why</a>.</p><p className="voice-system text-lg leading-relaxed opacity-85 mt-4">These are the limits of the measurements below. They are an example, not advice.</p></div>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 min-w-0"><CodeBlock kind="code" code={LIMITS} name="the three limits in Rust" /></div>
			</section>
			<section id="repair" className="hause-grid gap-y-10 py-20 border-t scroll-mt-24" style={LINE}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">Did you use held_ticks in v0.10.0?</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-6">That version could learn wrong graphs under this limit, and save them without a word. v0.10.1 repairs it. Upgrade before you set the limit.</p></div>
				<div className="col-span-12 lg:col-span-8"><p className="voice-system text-lg leading-relaxed opacity-85 mb-6">You can have been hit only if all three of these are true for a graph that learns.</p><Terms items={[
					["The limit was set", "You set held_ticks. By default it is not set."],
					["Steps choose what they read", "Your operations use is_candidate and select."],
					["You corrected far back", "You changed a tick further back than those that were held, with intervene, withdraw or reinstate."],
				]} /><h3 className="voice-editorial text-2xl sm:text-3xl mt-12">How to find out, and mend it.</h3><p className="voice-system text-base leading-relaxed opacity-85 mt-4">Install v0.10.2 or later, work on a copy of the file, and take <Link href="/docs/compute#graphs-that-v0100-learned-wrongly-under-a-limit" className="border-b" style={ACCENT}>the steps for this fault</Link> in the guide. <code>knotrail audit</code> does not find such graphs, and neither does opening the file. If somebody else took over a wrong graph, it stays wrong there, so tell them.</p></div>
				<div id="known-fault" className="col-span-12 lg:col-span-4 border-t pt-10 scroll-mt-24" style={LINE}><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">A fault in v0.10.0 and v0.10.1.</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-6">Results of a calculation in doubt could reach others. It has nothing to do with the limits. It was silent, and <code>knotrail audit</code> does not find what was learned from them. v0.10.2 repaired it. The upgrade alone does not mend what was learned wrongly.</p></div>
				<div className="col-span-12 lg:col-span-8 lg:border-t lg:pt-10" style={LINE}><p className="voice-system text-lg leading-relaxed opacity-85 mb-6">You can have been hit only if all three of these are true. Knotrail calls a saved calculation that learns an evolution.</p><Terms items={[
					["Something was refuted", "In this repository, a result was found to be wrong."],
					["A new evolution was saved after that", "It was saved for the first time, and its operations gave wrong results under the name of right ones. For example, an operation was changed but kept its version. begin_evolution did not always prevent this."],
					["Another one uses the same results", "It is in the same repository. It could then learn wrong graphs, although it reported nothing."],
				]} /><p className="voice-system text-base leading-relaxed opacity-85 mt-6"><strong>To avoid it from now on,</strong> move every program that uses the file to v0.10.2 or later before anything else is written. And give an operation a new version whenever its result could change. Knotrail cannot do that for you: whoever computes with a wrong operation under the name of the right one is believed. Try operations that you are not sure of in a repository of their own.</p>
					<h3 id="recover" className="voice-editorial text-2xl sm:text-3xl mt-12 scroll-mt-24">If you don&apos;t trust what is saved.</h3><div className="voice-system text-base leading-relaxed opacity-85 mt-4 space-y-4">
						<p>This is for you if the fault above can have hit you, or if an operation gave wrong results for any other reason, also if nothing was ever refuted.</p>
						<p>Verifying the checkpoints that are there is not enough. They can all be from before the wrong result. Dropping the saved results is not enough either. It doesn&apos;t undo what was learned from them.</p>
						<p>It takes all of the steps, for every evolution and every session of the repository, because they share results. You have to know their names, since no call lists them. If you can&apos;t name them all, the recovery may not be complete. Make a copy of the repository first, with its packs. Use no evolution and no session again before all steps of all of them are through.</p>
						<p>The order matters. The old checkpoints are verified before anything is saved, so that no wrong value is shared on the way. If you had to stop, begin again with the first name. That is safe after every step.</p>
						<p><Link href="/docs/compute#if-you-do-not-trust-the-saved-results" className="border-b" style={ACCENT}>All the steps, in the guide</Link>.</p>
					</div></div>
			</section>
			<section id="saves" className="hause-grid gap-y-8 pt-20 border-t scroll-mt-24" style={LINE}>
				<h2 className="col-span-12 lg:col-span-5 voice-editorial text-4xl sm:text-5xl leading-none">What they save.</h2>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 voice-system text-lg leading-relaxed opacity-85 space-y-4">
					<p>Two calculations ran for 100,000 ticks, in v0.9.0 and with these limits in v0.10.0. Both are made up for the measurement. All values that the program compares were the same.</p>
					<p>One is told everything anew at every tick. Its training went from 346 to 202 seconds, and its highest memory from 2,283 to 32 MB.</p>
					<p>The other one learns, so it makes a new version of its graph at every tick. It went from 92 to 78 seconds, and from 643 to 105 MB. In other runs it was 704 MB before, and 100 to 105 with limits.</p>
				</div>
			</section>
			<Measured doc="performance" heading="A hundred thousand ticks with limits on memory" caption="The one that learns: highest memory, in MB" note="One run of each, on a shared Mac under load. The limits were 50 ticks of results, and 4 MB each for what was observed and for the graph." />
			<section id="costs" className="hause-grid gap-y-8 pt-20 border-t scroll-mt-24" style={LINE}>
				<h2 className="col-span-12 lg:col-span-5 voice-editorial text-4xl sm:text-5xl leading-none">What they cost.</h2>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 voice-system text-lg leading-relaxed opacity-85 space-y-4">
					<p>What is not in memory has to come from somewhere. Opening the one that learns took 25.8 seconds, and 6.5 without limits in v0.9.0. The 4 MB were too few for the lists that say where 384,000 small pieces lie, so it read 30.6 GB, much of it the same bytes again.</p>
					<p>A correction 1,000 ticks back took 32 seconds in one and 47 in the other. In v0.9.0 both took less than a tenth of a second. Here a total goes on from its own value of the tick before. So the way back ends only at the very first tick, however few results change.</p>
				</div>
			</section>
			<Measured doc="performance" heading="A hundred thousand ticks with limits on memory" nth={2} caption="Seconds for both, with v0.9.0 and with limits" note="One run of each, on a quiet Mac. Dense is the one that is told everything at every tick. The seconds and the memory come from different runs." />
			<section id="grows" className="hause-grid gap-y-10 py-20 border-t scroll-mt-24" style={LINE}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">Memory still grows.</h2></div>
				<div className="col-span-12 lg:col-span-8 voice-system text-lg leading-relaxed opacity-85 space-y-4"><p>The limits hold down what takes most of the memory, and not all of it. For every tick something stays: its number, its fingerprint and which version of the graph it ran on. With 10,000 ticks that was 128 to 165 bytes for each after opening, and more while it opens.</p><p>After 100,000 ticks, a calculation that was opened again held between 8.7 and 21 MB. So plan for more memory if you run longer.</p></div>
			</section>
			<section id="choose" className="hause-grid gap-y-10 py-20 border-t scroll-mt-24" style={LINE}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">How to choose.</h2></div>
				<div className="col-span-12 lg:col-span-8"><Terms items={[
					["Short run?", "Set nothing. The limits are for runs that would not fit, or that hold far more than they use."],
					["How far back do you correct?", "Hold more ticks than that. A correction within them has nothing to bring back."],
					["Several corrections at once?", "Let Knotrail work out results only when you ask for them, make all the corrections, and then ask once. In a test with three corrections that took a third of the work."],
					["Many versions of the graph?", "Don't make their limit too small, or opening gets slow, as above."],
					["Before a compaction", "Save every running calculation first. Otherwise it can lose the graphs of a correction that is not saved. Nothing saved is lost, and a save puts it right."],
					["Checkpoints", "In a very long run, make them seldom. One every 100 ticks took nearly all the work of a run of 100,000, with limits and without."],
				]} /><p className="voice-system text-base leading-relaxed opacity-85 mt-8">These limits are about memory while it runs. How many results stay in the file is <Link href="/evidence#limits" className="border-b" style={ACCENT}>another limit</Link>. <Link href="/docs/compute#limits-on-memory" className="border-b" style={ACCENT}>The guide</Link> has every detail, also the one case that gets very slow.</p></div>
			</section>
			<Connection text="Why can so much be let go at all?" links={[{ href: "/remember", label: "TRY IT: HOW MUCH TO REMEMBER" }, { href: "/long-run", label: "A HUNDRED THOUSAND STEPS" }, { href: "/evidence", label: "WHAT KNOTRAIL REMEMBERS" }, { href: "/forget", label: "FORGET EVERYTHING YOU CAN" }, { href: "/compare-0-9", label: "V0.10 AGAINST V0.9.0" }]} />
		</main>
	);
}
