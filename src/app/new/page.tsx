import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Measured } from "@/components/Exhibit";
import { Terms } from "@/components/Plain";
import { Stability } from "@/components/Stability";

export const metadata: Metadata = { title: "What Is New in Knotrail v0.10", description: "Limits on how much a long run holds in memory, and no trust in what was learned from a wrong result. What is new in Knotrail v0.10, what it costs, and what breaks.", alternates: { canonical: "/new" } };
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
				<p className="col-span-12 voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>WHAT IS NEW · V0.10</p>
				<h1 className="col-span-12 voice-editorial text-5xl sm:text-7xl leading-none mt-4">Long runs in less memory.</h1>
				<p className="col-span-12 md:col-span-8 voice-system text-lg sm:text-xl leading-relaxed opacity-85">You can now say how much a running calculation holds in memory. And if a result turns out to be wrong, Knotrail no longer forgets that something was learned from it.</p>
			</header>
			<section id="repair" className="hause-grid gap-y-6 py-16 border-t scroll-mt-24" style={LINE}>
				<h2 className="col-span-12 lg:col-span-4 voice-editorial text-4xl sm:text-5xl leading-none">v0.10.1 is a repair.</h2>
				<div className="col-span-12 lg:col-span-8 voice-system text-lg leading-relaxed opacity-85 space-y-4">
					<p>With a limit called <code>held_ticks</code>, v0.10.0 could learn wrong graphs without a word. By default the limit is not set, and then nothing was wrong.</p>
					<p>It needed two more things: steps that choose what they read, and a correction further back than the results that were held. <code>knotrail audit</code> does not find such graphs. If all three are true for you, install v0.10.1 and look at what was learned.</p>
					<p>Nothing else in the engine has changed, and files stay as they are.</p>
					<p><Link href="/memory#repair" className="underline underline-offset-4">Were you hit, and what to do</Link></p>
					<h3 className="voice-editorial text-2xl sm:text-3xl pt-6">A known fault in v0.10.0 and v0.10.1.</h3>
					<p>Results of a calculation in doubt can reach others. It is silent, and <code>knotrail audit</code> does not find it. The repair comes with v0.10.2.</p>
					<p>You can be hit only if something was refuted in the repository, and after that a calculation that learns is saved for the first time, with operations that give wrong results under the name of right ones. Another one in the same repository that uses these results can then learn wrong graphs, although it reports nothing.</p>
					<p>To avoid it, give an operation a new version whenever its result could change. Try operations that you are not sure of in a repository of their own.</p>
					<p><Link href="/memory#known-fault" className="underline underline-offset-4">When you can be hit, and how to recover</Link></p>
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
				<div className="col-span-12 lg:col-span-8"><p className="voice-system text-lg leading-relaxed opacity-85">Some calls in the library changed, so a program written for v0.9 may need small changes. The commands are the same, and an audit says more. Files need no conversion.</p><Link href="/from-0-9#code" className="voice-system text-base inline-block border-b pb-1 mt-6" style={ACCENT}>What to change in your code →</Link></div>
			</section>
			<Stability />
			<Connection text="Every change, with its reasons, is in the changelog." links={[{ href: "/docs/changelog", label: "THE CHANGELOG" }, { href: "/new-in-0-9", label: "WHAT WAS NEW IN V0.9" }, { href: "/record", label: "WHAT IS STILL OPEN" }, { href: "/get-started", label: "GET STARTED" }]} />
		</main>
	);
}
