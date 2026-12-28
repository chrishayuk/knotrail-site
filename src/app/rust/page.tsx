import type { Metadata } from "next";
import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import Link from "next/link";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import PROGRAM from "@/data/program.json";
import { doc } from "@/data/docs";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "Use Knotrail in a Rust or Python Program", description: "A complete first Rust program with Knotrail. It works out a small bill, changes one number, redoes only what that affects, and goes back. And a small one in Python.", alternates: { canonical: "/rust" } };
const LINE = { borderColor: "var(--color-mist)" };
const MINOR = VERSION.split(".").slice(0, 2).join(".");

/** Part of the program, from one text to just before another. A changed program stops the build here. */
function part(from: string, to: string): string {
	const start = PROGRAM.code.indexOf(from), end = PROGRAM.code.indexOf(to, start);
	if (start < 0 || end < 0) throw new Error("The first program no longer contains: " + (start < 0 ? from : to));
	const lines = PROGRAM.code.slice(PROGRAM.code.lastIndexOf("\n", start) + 1, end).trimEnd().split("\n");
	const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length));
	return lines.map((l) => l.slice(indent)).join("\n");
}
const PYTHON = doc("bindings").markdown.match(/```python\n([\s\S]*?)```/)![1].trimEnd();
const PARTS = [
	{ title: "You write the rules.", text: "This is ordinary Rust. Goods are price times quantity. The total is goods plus delivery. Knotrail calls it when a step has to be worked out.", code: part("match (step.label", "    }\n}\n") },
	{ title: "The steps are data.", text: "Three numbers, and two steps that say what they read. Because they are data and not code, you can store them, compare them and change them later.", code: part("// Three numbers", "    let mut store") },
	{ title: "Change one number.", text: "Every change makes a new version. Knotrail works out Delivery and Total again, and leaves Goods alone.", code: part('println!("Delivery now', '    println!("Back') },
	{ title: "Go back.", text: "Open the first version again. Its results are still held, so nothing runs.", code: part('println!("Back', "    Ok(())\n}") },
];

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-10 pb-16 sm:pt-16">
				<div className="col-span-12 lg:col-span-9">
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>FOR PROGRAMMERS</p>
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none mt-5">A bill that updates itself.</h1>
					<p className="voice-system text-xl leading-relaxed opacity-85 mt-6 max-w-3xl">One complete program. It works out a bill, changes the delivery price, redoes only what that affects, and goes back.</p>
				</div>
			</header>
			<section className="hause-grid gap-y-12 py-16 border-t" style={LINE}>
				<div className="col-span-12 lg:col-span-6 min-w-0"><h2 className="voice-editorial text-3xl sm:text-4xl mb-6">Set it up</h2><CodeBlock kind="shell" name="the setup commands" code={`cargo new shop\ncd shop\ncargo add knotrail@${MINOR} --features compute`} /><p className="voice-system text-lg leading-relaxed opacity-85 mt-6">Put the <a href="#program" className="border-b" style={{ borderColor: "var(--color-accent)" }}>whole program</a> in src/main.rs, then type <code>cargo run</code>.</p></div>
				<div className="col-span-12 lg:col-span-6 min-w-0"><h2 className="voice-editorial text-3xl sm:text-4xl mb-6">What it prints</h2><CodeBlock kind="shell" name="the command" code="cargo run" output={PROGRAM.output.trimEnd()} /></div>
			</section>
			{PARTS.map((p) => (
				<section key={p.title} className="hause-grid gap-y-6 py-14 border-t" style={LINE}>
					<div className="col-span-12 lg:col-span-5"><h2 className="voice-editorial text-3xl sm:text-4xl leading-none">{p.title}</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{p.text}</p></div>
					<div className="col-span-12 lg:col-start-6 lg:col-span-7 min-w-0"><CodeBlock kind="code" name="this part" code={p.code} /></div>
				</section>
			))}
			<section id="program" className="hause-grid gap-y-6 py-16 border-t scroll-mt-8" style={LINE}>
				<div className="col-span-12"><h2 className="voice-editorial text-3xl sm:text-4xl">The whole program</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-4 max-w-3xl">It was compiled and run with Knotrail {VERSION}. The calls may still change before version 1.0, so keep to one version.</p></div>
				<div className="col-span-12 min-w-0"><CodeBlock kind="code" name="the whole program" code={PROGRAM.code.trimEnd()} /></div>
			</section>
			<section className="hause-grid gap-y-6 py-16 border-t" style={LINE}>
				<div className="col-span-12 lg:col-span-5"><h2 className="voice-editorial text-3xl sm:text-4xl leading-none">Save it, and go on later.</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-4">This bill lives in memory. To keep one, add <code>sqlite</code> to the features. Then Sessions saves it in a repository, with its graph, and opens it again. See it run first.</p></div>
				<div className="col-span-12 lg:col-start-6 lg:col-span-7 flex flex-wrap gap-x-8 gap-y-3 items-start"><Link href="/carry-on" className="voice-system text-lg border-b pb-1" style={{ borderColor: "var(--color-accent)" }}>Stop today. Carry on tomorrow. →</Link><Link href="/docs/compute#saving-in-the-repository" className="voice-system text-lg border-b pb-1" style={{ borderColor: "var(--color-accent)" }}>The guide to saving →</Link></div>
			</section>
			<section id="python" className="hause-grid gap-y-10 py-16 border-t scroll-mt-8" style={LINE}>
				<div className="col-span-12 lg:col-span-5"><h2 className="voice-editorial text-3xl sm:text-4xl leading-none">From Python.</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-4">You write the rules in Python, and the same engine decides when to run them. This one reads a meter, corrects the reading, and saves the bill.</p><p className="voice-system text-lg leading-relaxed opacity-85 mt-4">It is a prototype, and its calls will change. There is no package to install yet. Build it from the source with the command below. It also runs the tests, and says which file KNOTRAIL_LIBRARY has to name. You need Rust, and Python 3.9 or later.</p><div className="mt-6"><CodeBlock kind="shell" name="the build command" code="bindings/check.sh" /></div><Link href="/docs/bindings" className="voice-system text-base inline-block border-b pb-1 mt-6" style={{ borderColor: "var(--color-accent)" }}>The full guide →</Link></div>
				<div className="col-span-12 lg:col-start-6 lg:col-span-7 min-w-0"><CodeBlock kind="code" name="the Python program" code={PYTHON} /></div>
			</section>
			<Connection text="Want more than a bill?" links={[{ href: "/playground", label: "A SUDOKU, A MAZE AND A SMALL AI" }, { href: "/docs/compute", label: "THE FULL GUIDE" }, { href: "/record", label: "WHAT IS FINISHED" }]} />
		</main>
	);
}
