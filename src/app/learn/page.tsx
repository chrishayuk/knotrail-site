import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { LessonsPicture } from "@/components/LessonsPicture";
import { REPO } from "@/data/docs";
import program from "@/data/learn-program.json";
import { KINDS, WORLDS } from "@/data/learn-kinds";
import "./learn.css";
import { LEARN_VERSION } from "@/data/version";

export const metadata: Metadata = { title: "Knotrail Learn: Why Does One Learn Faster?", description: "Knotrail Learn is a free Rust library that tests how something a program already knows changes what it can learn next. Run the experiment in your browser.", alternates: { canonical: "/learn" } };
const LINE = { borderColor: "var(--color-mist)" };
const CRATE = `${REPO}/tree/main/crates/knotrail-learn`;
const WHAT: [string, string][] = [
	["What it does", "It teaches a program the same lesson twice, from the same starting point. The second time, the program may not build on one thing it knows. Then it compares what was learned."],
	["Why that is useful", "A test score tells you what a program knows today. It doesn't tell you which of the things it knows will help it learn tomorrow, or get in the way."],
	["What is a learner?", "Any program that gets better from examples, like one that spots spam, suggests films or plays a game. You don't need one. Two small ones are waiting below."],
];
const GET = "git clone --depth 1 --filter=blob:none --sparse https://github.com/chrishayuk/knotrail-site\ncd knotrail-site\ngit sparse-checkout set playground/lessons\ncd playground/lessons";
/** What the command above prints. playground/lessons/tests/plain.rs checks the counts. */
const SAID = "Both know: amber and round\nThe lesson: amber and round and small\n\nA, may build on what it knows  learned it in 11 ideas\nB, may not                     ran out after 40 ideas";
/** The report that the numbers in "Learning isn't one thing" come from. */
const BENCH = `${REPO}/blob/d2644a26/experiments/learn`;
const FOUR: [string, string][] = [
	["reopen", "Start again from the same saved state, on its own."],
	["inspect", "Ask it the same questions, without teaching it anything."],
	["withhold", "Stop it building on one thing. It still knows that thing."],
	["advance", "Teach it one lesson, and report what it really used."],
];
/** Where the right idea stood in the list, and where the learner had to stop. */
function Places() {
	const x = (n: number) => 10 + n * 2.9;
	return (
		<svg className="l-line" viewBox="0 0 470 118" role="img" aria-label="The right idea was number 32 with the old idea on offer, and number 141 without it. The learner tried 64.">
			<rect x={x(0)} y={52} width={x(64) - x(0)} height={14} fill="var(--color-accent)" opacity={0.35} /><path d={`M${x(0)} 59H${x(155)}`} stroke="var(--color-mist)" strokeWidth={2} /><path d={`M${x(64)} 40V78`} stroke="currentColor" strokeWidth={2} />
			<circle cx={x(32)} cy={59} r={8} fill="var(--l-good)" /><circle cx={x(141)} cy={59} r={7} fill="var(--bg)" stroke="currentColor" strokeWidth={2} />
			<g fill="currentColor" textAnchor="middle"><text x={x(32)} y={28}>32nd with it</text><text x={x(141) - 14} y={28}>141st without it</text><text x={x(64)} y={100}>It stopped after 64</text></g>
		</svg>
	);
}

export default function Page() {
	return (
		<main className="learn">
			<header className="hause-grid pt-10 pb-10 sm:pt-16">
				<div className="col-span-12 lg:col-span-10">
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>KNOTRAIL LEARN</p>
					<h1 className="voice-editorial text-4xl sm:text-7xl leading-none mt-5">Two machines know exactly the same things. Why does one learn faster?</h1>
					<p className="voice-system text-xl leading-relaxed mt-6 max-w-3xl"><strong>Knotrail Learn is a free Rust library that helps you find out.</strong> It tests how something a program already knows changes what it can learn next.</p>
					<div className="flex flex-wrap gap-3 mt-8">
						<a href="#experiment" className="voice-system text-lg font-medium min-h-14 px-7 inline-flex items-center" style={{ background: "var(--color-accent)", color: "var(--color-ink)" }}>Run the experiment</a>
						<a href="#start" className="voice-system text-lg min-h-14 px-7 inline-flex items-center border" style={LINE}>Teach it your own rule</a>
						<a href="#code" className="voice-system text-lg min-h-14 px-7 inline-flex items-center border" style={LINE}>See the code</a>
						<a href={CRATE} className="voice-system text-lg min-h-14 px-7 inline-flex items-center border" style={LINE}>GitHub</a>
					</div>
				</div>
			</header>
			<section id="what" className="hause-grid gap-y-8 pb-14" aria-label="What Knotrail Learn is">
				{WHAT.map(([title, text]) => <div key={title} className="col-span-12 md:col-span-4 border-t pt-4" style={LINE}><h2 className="voice-editorial text-2xl">{title}</h2><p className="voice-system text-base leading-relaxed opacity-85 mt-2">{text}</p></div>)}
			</section>
			<section id="experiment" className="hause-grid gap-y-6 pb-20 scroll-mt-6">
				<div className="col-span-12"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">See it work.</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-4 max-w-3xl">Here are two small learners that sort cards. Both know one rule. Teach them a second one, and let only learner A build on the first.</p></div>
				<div className="col-span-12 min-w-0"><LessonsPicture />
				<p className="voice-system text-base leading-relaxed opacity-80 mt-5 max-w-3xl">This is the published library running in your browser. The learners are small and were made for this page. A learner that may build on its old rule tries it first. The limits of 40 and 52 ideas were chosen to show a difference, so move the slider.</p>
			</div></section>
			<section id="kinds" className="hause-grid gap-y-10 py-16 sm:py-24 border-t scroll-mt-6" style={LINE}>
				<div className="col-span-12 lg:col-span-9"><h2 className="voice-editorial text-4xl sm:text-6xl leading-none">Learning isn&apos;t one thing.</h2>
					<p className="voice-system text-lg leading-relaxed opacity-85 mt-5 max-w-3xl">The cards show one kind: building on what you know. We test six kinds, each with a small learner made for the job.</p></div>
				<ol className="col-span-12 l-kinds">
					{KINDS.map(kind => <li key={kind.name}><h3>{kind.name}</h3><p>{kind.means}</p><p className="l-saw"><strong>{kind.number}</strong> {kind.saw}</p>{kind.see && <Link href={kind.see.href} className="underline underline-offset-4">{kind.see.text}</Link>}</li>)}
				</ol>
				<div className="col-span-12 lg:col-span-5"><h3 className="voice-editorial text-3xl sm:text-4xl leading-tight">Then eight lessons in a row.</h3>
					<p className="voice-system text-lg leading-relaxed opacity-85 mt-4">Each lesson could use the ones before it. Sixteen learners could build on what they knew. Sixteen started every search from nothing. Each could try 48 ideas a lesson.</p></div>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 l-bars">
					<p>Lessons learned, of 128</p>
					<dl><div><dt>Could build on earlier lessons</dt><dd><i style={{ width: "100%" }} data-with="" /><b>128</b></dd></div><div><dt>Started from nothing</dt><dd><i style={{ width: `${58 / 1.28}%` }} /><b>58</b></dd></div></dl>
					<p>These lessons were designed to reward building. It took fewer tries, but not less work: choosing what to try first took 272,000 extra checks.</p>
				</div>
				<details className="col-span-12 border-t pt-5 voice-system" style={LINE}><summary className="text-lg">All twelve tests, and how to run them</summary>
					<div className="l-worlds"><table><thead><tr><th scope="col">Test</th><th scope="col">What it asks</th><th scope="col">What happened</th></tr></thead><tbody>{WORLDS.map(([name, asks, saw]) => <tr key={name}><th scope="row">{name}</th><td>{asks}</td><td>{saw}</td></tr>)}</tbody></table></div>
					<p className="text-base leading-relaxed opacity-85 mt-5 max-w-3xl">Each test is small and made by us, and passing it doesn&apos;t mean that a large learner would. The learners do the learning. Knotrail Learn makes the comparisons. <a className="underline underline-offset-4" href={`${BENCH}/BENCHMARKS.md`}>Read the method and run the tests</a>, or <a className="underline underline-offset-4" href={`${BENCH}/CUMULATIVE.md`}>see the eight lessons</a>.</p>
				</details>
			</section>
			<aside className="hause-grid gap-y-4 py-12 border-t" style={LINE}>
                <p className="col-span-12 md:col-span-3 voice-system">Interactive study</p>
                <Link className="col-span-12 md:col-span-9 voice-editorial text-3xl underline underline-offset-8" href="/learn/representation">How a learner found its own coordinates →</Link>
            </aside>
            <section id="research" className="hause-grid gap-y-10 py-16 sm:py-24 border-t" style={LINE}>
				<div className="col-span-12 lg:col-span-9"><h2 className="voice-editorial text-4xl sm:text-6xl leading-none">It happens in real experiments too.</h2>
					<p className="voice-system text-lg leading-relaxed opacity-85 mt-5 max-w-3xl">Four studies found it. Each is one chosen case, and not an average.</p></div>
				<div className="col-span-12 l-studies">
					<article className="l-study"><h3>The right idea moved out of reach</h3><p>A learner that works out rules by asking questions had found one it could reuse. We stopped it building on that one.</p><Places />
						<details><summary>How we know</summary><p>With the old idea on offer it answered 136 of 136 test questions correctly. Without it, it found no rule and gave no answers. Both saw the same 15 pieces of evidence and tried 64 ideas.</p><p>With 141 ideas, the learner without it also found a rule that got all 136 right. So the knowledge wasn&apos;t necessary. It made the search shorter. This is one task from a project called ORGANISE.</p></details></article>
					<article className="l-study"><h3>A won game became a lost one</h3><p>A Zero player kept everything it had learned, but could no longer build on one part of it. Then both trained on the same positions.</p>
						<table><tbody><tr><th scope="row">Could build on it</th><td>Forced win</td></tr><tr><th scope="row">Couldn&apos;t</th><td>Loss against best play</td></tr></tbody></table>
						<details><summary>How we know</summary><p>Both players had three more rounds of training on the same 2,381 positions. Then every reply was checked from one test position.</p><p>By the training&apos;s own score, the player that lost the win came out very slightly better. This is one research player in one position, and not a player on this site.</p></details></article>
					<article className="l-study"><h3>Same answers today. Different tomorrow.</h3><p>Two saved language learners gave identical predictions on our test. Then both got the same short lesson.</p>
						<table><thead><tr><th scope="col">Right, of 16</th><td>First</td><td>Second</td></tr></thead><tbody><tr><th scope="row">Before the lesson</th><td>0</td><td>0</td></tr><tr><th scope="row">After, trying one idea</th><td>16</td><td>0</td></tr><tr><th scope="row">After, trying them all</th><td>16</td><td>16</td></tr></tbody></table>
						<details><summary>How we know</summary><p>Each of the 16 is a pair of opposite questions, and both had to be right. What differed was the record of what each had tried before, which decided what it tried next. Their predictions agreed on the test questions only. They could differ on others.</p><p>With other lessons in between, the effect sometimes disappeared. This was a study of a language learner from the QLM project.</p></details></article>
					<article className="l-study"><h3>Two tries instead of 36</h3><p>A small language model learned from 10,000 children&apos;s stories. Starting from what had worked before, it made the same predictions after far fewer tries.</p>
						<table><tbody><tr><th scope="row">Trying everything</th><td>36 ideas</td></tr><tr><th scope="row">Best earlier ideas first</th><td>2 ideas</td></tr></tbody></table>
						<details><summary>How we know</summary><p>Scores matched on all 30,287 test words. The work didn&apos;t fall 18 times: in the last round the search read 43.6% less, because most of its work comes before the tries.</p><p>In a later study, a simple fixed order did just as well as an inherited one. So this shows that order matters, and not that the order has to be learned.</p></details></article>
				</div>
			</section>
			<section id="start" className="hause-grid gap-y-8 py-16 sm:py-24 border-t scroll-mt-6" style={LINE}>
				<div className="col-span-12 lg:col-span-5"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">Teach ours a rule of your own.</h2>
					<p className="voice-system text-lg leading-relaxed opacity-85 mt-5">Take the two card sorters from this page home. Type a rule in plain words, say how many ideas each may try, and see which one learns it.</p>
					<p className="voice-system text-base leading-relaxed opacity-80 mt-4">You need <a className="underline underline-offset-4" href="https://rustup.rs">Rust</a> and Git. The words are amber, blue, round, square, big, small, striped and plain, with &quot;and&quot; or &quot;or&quot; between them.</p></div>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 min-w-0 space-y-4">
					<CodeBlock kind="shell" code={GET} name="get the two learners" />
					<CodeBlock kind="shell" code={'cargo run --example teach -- "amber and round and small" 40'} output={SAID} name="teach them a rule" />
				</div>
			</section>
			<section id="code" className="hause-grid gap-y-8 py-16 sm:py-24 border-t scroll-mt-6" style={LINE}>
				<div className="col-span-12 lg:col-span-5"><div className="lg:sticky lg:top-8">
					<h2 className="voice-editorial text-4xl sm:text-5xl leading-none">Write your first experiment.</h2>
					<p className="voice-system text-lg leading-relaxed opacity-85 mt-5">Here is a whole program. Its learner can double a number. The lesson is to double a number and add one. Can it learn that if it may not build on doubling?</p>
					<ol className="l-four mt-6">{FOUR.map(([name, text]) => <li key={name}><code>{name}</code><span>{text}</span></li>)}</ol>
					<p className="voice-system text-base leading-relaxed opacity-85 mt-5">Those four are all you write for a learner of your own. Knotrail Learn does the rest in <code>compare</code>: it runs both, checks that only one thing was different, and runs them again to be sure.</p>
					<p className="voice-system text-base leading-relaxed mt-5"><a className="underline underline-offset-4" href={`https://docs.rs/knotrail-learn/${LEARN_VERSION}`}>Read the reference</a>, or <a className="underline underline-offset-4" href="https://github.com/chrishayuk/knotrail-site/blob/main/playground/lessons/src/lib.rs">see how the card sorters do it</a>.</p>
				</div></div>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 min-w-0 space-y-6 l-steps">
					<div><h3>1. Make a project</h3><CodeBlock kind="shell" code={"cargo new first-experiment\ncd first-experiment\ncargo add knotrail-learn serde_json"} name="make a project" /></div>
					<div><h3>2. Put this in src/main.rs</h3><CodeBlock kind="code" code={program.code} name="the whole program" className="l-program" /></div>
					<div><h3>3. Run it</h3><CodeBlock kind="shell" code="cargo run" output={program.output} name="run it" /><p className="voice-system text-base leading-relaxed opacity-85 mt-4">Both can still double a number. Only the one that may build on doubling learned the new rule.</p></div>
				</div>
			</section>
			<section className="hause-grid py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-3xl sm:text-4xl">What it can&apos;t tell you</h2>
				<div className="col-span-12 md:col-span-9 voice-system text-base leading-relaxed opacity-80 mt-4 space-y-4">
					<p>It doesn&apos;t learn anything itself, and it doesn&apos;t say that building on old knowledge is always good. In the experiment above it sometimes gets in the way.</p>
					<p>It checks what your learner reports. It can&apos;t see something that your learner read and didn&apos;t mention. This is version {LEARN_VERSION}, an experiment, and its calls may change.</p>
				</div>
			</section>
			<Connection text="Where next?" links={[{ href: "/learns", label: "WATCH ONE GRAPH LEARN" }, { href: "/zero", label: "MEET KNOTRAIL ZERO" }, { href: "/how-it-works", label: "HOW KNOTRAIL WORKS" }]} />
		</main>
	);
}
