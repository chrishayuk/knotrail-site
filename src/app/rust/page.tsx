import type { Metadata } from "next";
import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import PROGRAM from "@/data/program.json";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "Use Knotrail in a Rust Program", description: "A complete first Rust program with Knotrail. It works out a small bill, changes one number, redoes only what that affects, and goes back.", alternates: { canonical: "/rust" } };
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
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>FOR RUST PROGRAMMERS · EXPERIMENTAL</p>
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
				<div className="col-span-12"><h2 className="voice-editorial text-3xl sm:text-4xl">The whole program</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-4 max-w-3xl">It was compiled and run with Knotrail {VERSION}. The part it uses is an experiment and will change, so keep to one version.</p></div>
				<div className="col-span-12 min-w-0"><CodeBlock kind="code" name="the whole program" code={PROGRAM.code.trimEnd()} /></div>
			</section>
			<Connection text="Want more than a bill?" links={[{ href: "/playground", label: "A SUDOKU, A MAZE AND A SMALL AI" }, { href: "/docs/compute", label: "THE FULL GUIDE" }, { href: "/compare", label: "IS IT RIGHT FOR YOU?" }]} />
		</main>
	);
}
