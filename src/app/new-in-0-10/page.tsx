import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Measured } from "@/components/Exhibit";
import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { Terms } from "@/components/Plain";
import { Stability } from "@/components/Stability";

export const metadata: Metadata = { title: "What Was New in Knotrail v0.10", description: "Limits on how much a long run holds in memory, and no trust in what was learned from a wrong result. What was new in Knotrail v0.10, what it costs, and what breaks.", alternates: { canonical: "/new-in-0-10" } };
const LINE = { borderColor: "var(--color-mist)" };
const ACCENT = { borderColor: "var(--color-accent)" };

function News({ title, text, href, more }: { title: string; text: ReactNode; href: string; more: string }) {
	return (
		<div className="col-span-12 sm:col-span-6 lg:col-span-4 border-t pt-5" style={LINE}>
			<h3 className="voice-editorial text-2xl sm:text-3xl">{title}</h3>
			<p className="voice-system text-base leading-relaxed opacity-85 mt-3">{text}</p>
			<Link href={href} className="voice-system text-base inline-block border-b pb-1 mt-4" style={ACCENT}>{more} →</Link>
		</div>
	);
}

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-8 sm:pt-14 pb-16">
				<p className="col-span-12 voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>WHAT WAS NEW · V0.10</p>
				<h1 className="col-span-12 voice-editorial text-5xl sm:text-7xl leading-none mt-4">Long runs in less memory.</h1>
				<p className="col-span-12 md:col-span-8 voice-system text-lg sm:text-xl leading-relaxed opacity-85">You can now say how much a running calculation holds in memory. And if a result turns out to be wrong, Knotrail no longer forgets that something was learned from it.</p>
			</header>
			<section id="visit" className="hause-grid gap-y-6 py-16 border-t scroll-mt-24" style={LINE}>
				<h2 className="col-span-12 lg:col-span-4 voice-editorial text-4xl sm:text-5xl leading-none">v0.10.3 reads a whole graph in one pass.</h2>
				<div className="col-span-12 lg:col-span-8 voice-system text-lg leading-relaxed opacity-85 space-y-4">
					<p>Some programs read all of a stored graph, or a large part of it. Until now they asked for one thing after another, and what was read could stay in memory. The new call <code>Graph::visit</code> goes through the graph once, in order, and keeps none of it.</p>
					<p>On a graph of a million nodes and two million connections, it took between a quarter and a third of the instructions. With pieces checked as they are read, the highest memory fell from 162 to 11 MB.</p>
					<p>If something is damaged, the pass ends there with an error. So count on what it gave you only once it has finished without one. Damage just behind the part you asked for can end it too.</p>
					<p>It is a call for programs in Rust. Nothing else in the engine has changed. Files stay as they are, and files of v0.10.2 open without a step.</p>
					<p><Link href="/docs/ordered2" className="underline underline-offset-4">The measurements, in the guide</Link></p>
				</div>
			</section>
			<section id="repair" className="hause-grid gap-y-6 py-16 border-t scroll-mt-24" style={LINE}>
				<h2 className="col-span-12 lg:col-span-4 voice-editorial text-4xl sm:text-5xl leading-none">v0.10.2 was a repair.</h2>
				<div className="col-span-12 lg:col-span-8 voice-system text-lg leading-relaxed opacity-85 space-y-4">
					<p>In v0.10.0 and v0.10.1, a calculation in doubt could share its results when it was first saved. Another one in the same file could then learn wrong graphs from them without a word. Since v0.10.2, nothing of a calculation in doubt is shared.</p>
					<p>It needed three things. A result had been found to be wrong in the file. After that, a calculation that learns was saved for the first time, with operations that gave wrong results under the name of right ones. And another one used these results. If nothing was found to be wrong in your file, this fault cannot have hit it.</p>
					<p><strong>The upgrade alone does not mend what was learned wrongly.</strong> That needs the steps in the guide. <code>knotrail audit</code> does not find such graphs.</p>
					<p><Link href="/memory#known-fault" className="underline underline-offset-4">Were you hit, and how to recover</Link></p>
				</div>
			</section>
			<section id="upgrade" className="hause-grid gap-y-6 py-16 border-t scroll-mt-24" style={LINE}>
				<h2 className="col-span-12 lg:col-span-4 voice-editorial text-4xl sm:text-5xl leading-none">Before you upgrade.</h2>
				<div className="col-span-12 lg:col-span-8 voice-system text-lg leading-relaxed opacity-85 min-w-0">
					<ol className="list-decimal pl-6 space-y-4">
						<li><strong>Copy each repository, with its packs.</strong> The format of the files has not changed, but saved results can be the only copy there is.</li>
						<li><strong>Look whether something was found to be wrong.</strong> An audit by v0.10.2 or later tells you, and writes nothing. Its answer has a part called <code>bases</code> then, and one called <code>results</code> if some that are saved can be wrong.<div className="mt-4"><CodeBlock kind="shell" name="look at one file" code="knotrail audit shop.db 1000" /></div></li>
						<li><strong>If so, move every program to v0.10.2 or later before anything else is written.</strong> An older version that goes on writing can still share wrong results, and nothing in the file may show it.</li>
					</ol>
					<p className="mt-6">A save into such a file can be refused. Nothing is written then, and the running program keeps what it was told, so do not end it. <Link href="/doubt#refused" className="underline underline-offset-4">How to go on</Link>.</p>
				</div>
			</section>
			<section id="less-work" className="hause-grid gap-y-6 py-16 border-t scroll-mt-24" style={LINE}>
				<h2 className="col-span-12 lg:col-span-4 voice-editorial text-4xl sm:text-5xl leading-none">Checkpoints take less work.</h2>
				<div className="col-span-12 lg:col-span-8 voice-system text-lg leading-relaxed opacity-85 space-y-4">
					<p>Since v0.10.2, Knotrail no longer searches the whole history again for each checkpoint that it reads. Training for 100,000 ticks, with a checked checkpoint every 100, took about a tenth of the instructions of v0.10.1. Files and answers are the same.</p>
					<p>Checking a checkpoint of a graph that learns starts from the last one that counts, and not from the beginning. In short histories of up to 44 steps that runs 6 to 9 percent more operations than before.</p>
					<p><Link href="/docs/changelog" className="underline underline-offset-4">All the figures, in the changelog</Link></p>
				</div>
			</section>
			<section id="v0-10-1" className="hause-grid gap-y-6 py-16 border-t scroll-mt-24" style={LINE}>
				<h2 className="col-span-12 lg:col-span-4 voice-editorial text-4xl sm:text-5xl leading-none">v0.10.1 was a repair too.</h2>
				<div className="col-span-12 lg:col-span-8 voice-system text-lg leading-relaxed opacity-85 space-y-4">
					<p>With a limit called <code>held_ticks</code>, v0.10.0 could learn wrong graphs without a word. By default the limit is not set, and then nothing was wrong.</p>
					<p>It needed two more things: steps that choose what they read, and a correction further back than the results that were held. <code>knotrail audit</code> does not find such graphs. If all three are true for you, look at what was learned.</p>
					<p><Link href="/memory#repair" className="underline underline-offset-4">Were you hit, and what to do</Link></p>
				</div>
			</section>
			<section id="try" className="hause-grid gap-y-10 py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-6xl leading-none">Try it first.</h2>
				<News title="A hundred thousand steps" text="Run 20,000 readings twice, with every result in memory and with only the latest. See what 100,000 steps took." href="/long-run" more="Run it" />
				<News title="How much should I remember?" text="A reading was wrong. Choose how many results stay in memory, correct it, and see what that costs." href="/remember" more="Choose and correct" />
				<News title="When learning goes wrong" text="Some scales learn something wrong. Find it, close everything, open it again and put it right." href="/went-wrong" more="Go wrong" />
				<p className="col-span-12 lg:col-span-9 voice-system text-lg leading-relaxed opacity-85">There is one more new demo: <Link href="/what-remains" className="underline underline-offset-4">What happens when you forget?</Link> It shows what stays when results are let go, and what a correction reaches. The demo is new. What it shows is not a new feature of v0.10.</p>
			</section>
			<section className="hause-grid gap-y-12 py-20 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-6xl leading-none">What you can do now.</h2>
				<News title="Hold less in memory" text="Set a limit for results, for what was observed, and for versions of the graph. What goes is read again from the file, or worked out again. No answer depends on it." href="/memory" more="How it works" />
				<News title="Remember a doubt" text="A graph can learn from a result that is later found wrong. It then stays in doubt until it has learned again, also after a restart." href="/doubt" more="What happens then" />
				<News title="Be warned about others" text="A calculation that runs on a graph which another one learned from a wrong result is told so. An audit lists every saved one. Nothing is stopped or repaired by itself." href="/doubt#others" more="Who is told" />
				<News title="Back up only what is whole" text="A backup first has the original checked. If anything but saved results or an index may be damaged, it is refused and nothing is written." href="/recovery#backup" more="Make a backup" />
				<News title="Ask what if for less" text="Trying one change after another takes about half the instructions on one example, and 38% fewer on the other. Nothing in your code changes." href="/measurements#tries" more="The figures" />
				<News title="Know how far it came" text="If a limit ends a long piece of work, Knotrail says up to which step it came, and the next call goes on there. If the limit is too small for even one step, it says what that step needs." href="/docs/compute#limits-on-memory" more="The guide" />
				<News title="Two faults repaired" text="v0.9.0 could leave versions out of a save, and could give wrong values after one running session was saved into two copies of a file. Look whether your files have either." href="/from-0-9#faults" more="How to tell" />
				<News title="Files go both ways" text="Files of v0.9.0 open, and v0.9.0 opens files of this version. The first save to an old file checks all of it once." href="/from-0-9" more="Move from v0.9" />
			</section>
			<section className="hause-grid gap-y-8 pt-20 border-t" style={LINE}>
				<h2 className="col-span-12 lg:col-span-5 voice-editorial text-4xl sm:text-5xl leading-none">What it saves, and what it costs.</h2>
				<p className="col-span-12 lg:col-start-7 lg:col-span-6 voice-system text-lg leading-relaxed opacity-85">These are two runs of 100,000 steps, made up for the measurement, with v0.9.0 and with limits in v0.10.0. The training got quicker. Opening the one that learns, and correcting something far back, got much slower. Each was run once.</p>
			</section>
			<Measured doc="performance" heading="A hundred thousand ticks with limits on memory" nth={2} caption="Seconds, with v0.9.0 and with limits in v0.10.0" note="One run of each, on a quiet Mac. A tick is one step in time. Dense is a run in which everything is observed at every tick, and nothing is learned." />
			<section className="hause-grid gap-y-10 py-20 border-t" style={LINE}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">What got worse.</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-6">Every release should say this too.</p></div>
				<div className="col-span-12 lg:col-span-8"><Terms items={[
					["Opening with tight limits", "The run that learns took 25.8 seconds to open, against 6.5 in v0.9.0. The limit for versions of the graph was too small for that many of them, so the same parts of the file were read again and again."],
					["Correcting the distant past", "With the results of 50 ticks held, a correction 1,000 ticks back took 46.5 seconds in the run that learns and 31.9 in the other. v0.9.0 needed less than a tenth of a second. A correction within the ticks that are held needs none of this."],
					["Memory still grows", "The limits hold down what takes most of it, and not all. Something stays for every tick."],
					["The first save after opening", "It takes about twice the work, with and without limits."],
					["Old damage is found later", "A save no longer reads the whole record of a calculation each time. That is quicker. But damage that was there before can go unseen for longer than in v0.9.0. Run an audit from time to time, and keep a backup."],
					["Backups of many small rows", "The check before a backup reads the whole file. A file of about 1 GB with small rows took 69 seconds, against 35 without the check."],
				]} /><p className="voice-system text-base mt-6"><Link href="/compare-0-9" className="underline underline-offset-4">Both versions side by side</Link> and <Link href="/docs/performance#a-hundred-thousand-ticks-with-limits-on-memory" className="underline underline-offset-4">the guide</Link> that these figures come from.</p></div>
			</section>
			<section className="hause-grid gap-y-10 py-20 border-t" style={LINE}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">What breaks.</h2></div>
				<div className="col-span-12 lg:col-span-8"><p className="voice-system text-lg leading-relaxed opacity-85">Some calls in the library changed, so a program written for v0.9 may need small changes. The commands of v0.9 are the same, an audit says more, and v0.10.2 adds one, <code>forget-results</code>. Files need no conversion.</p><Link href="/from-0-9#code" className="voice-system text-base inline-block border-b pb-1 mt-6" style={ACCENT}>What to change in your code →</Link></div>
			</section>
			<Stability />
			<Connection text="Every change, with its reasons, is in the changelog." links={[{ href: "/new", label: "WHAT IS NEW IN V0.11" }, { href: "/docs/changelog", label: "THE CHANGELOG" }, { href: "/new-in-0-9", label: "WHAT WAS NEW IN V0.9" }, { href: "/record", label: "WHAT IS STILL OPEN" }, { href: "/get-started", label: "GET STARTED" }]} />
		</main>
	);
}
