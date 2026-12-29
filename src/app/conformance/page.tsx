import Link from "next/link";
import { Statement } from "@chrishayuk/hause/components/forms/Statement";
import { Observation } from "@chrishayuk/hause/components/forms/Observation";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Refusal } from "@chrishayuk/hause/components/forms/Refusal";
import { Snippet } from "@chrishayuk/hause/components/forms/Snippet";
import { Lens } from "@chrishayuk/hause/components/forms/Lens";
import { Clause, Measured } from "@/components/Exhibit";
import { refusal, reply } from "@/data/runs";
import runs from "@/data/runs.json";
import { Chapter, chapterMeta } from "@/components/Chapter";
export const metadata = chapterMeta("/conformance");
const REFUSED: [string, string[]][] = [
	["A COMMIT THAT IS NOT THERE", ["verify", "grid.db", runs.child]],
	["A BRANCH THAT HAS MOVED", ["repoint", "grid.db", runs.base, "1", "1", "5", "main"]],
	["A SLOT THAT IS NOT THERE", ["repoint", "grid.db", "main", "1", "7", "5", "main"]],
	["A WRITE DISGUISED AS A QUERY", ["query", "grid.db", "main", "100", "MATCH (s {id:1})-[:FEEDS]->(t) DELETE t"]],
	["AN AUDIT THAT RUNS OUT OF STEPS", ["audit", "grid.db", "main", "1"]],
];
const quote = (a: string) => (a.includes(" ") ? `'${a}'` : a.length === 64 ? a.slice(0, 12) + "…" : a);
/** Three promises that are easily taken for one. Each has its own evidence. */
function Promises() {
	const three = [
		{ id: "correct", title: "Is the answer right?", name: "COMPUTATIONAL CORRECTNESS", text: "After random changes, corrections and restarts, every result equals that of a run from nothing, and that of a separate evaluator that shares no code with the engine.", more: ["/docs/compute#evidence", "The evidence"], not: "Your own operations are yours to test. A dependency that you did not declare is only found by a check." },
		{ id: "durable", title: "Is it still there?", name: "DURABILITY", text: "A process was killed at every step of saving, and nothing that was reported as saved was lost. A loss of power was simulated.", more: ["/docs/ordered2#what-faults-do", "What faults do"], not: "Nobody has cut the power to a real device. The full simulation was last run on an earlier commit of v0.9, and power-loss tests on real devices are still to be done." },
		{ id: "stable", title: "Can the next version read it?", name: "FORMAT STABILITY", text: "Not promised. The format on disk is experimental. A change of bytes changes a number that every reader checks, so a file is refused by name and never misread.", more: ["/from-0-9", "Moving from v0.9"], not: "v0.9 changed the format. v0.10 opens files of v0.9.0, and the other way round, but no later version has to. Keep backups, and read the migration guide before you upgrade." },
	] as const;
	return (
		<section id="three-promises" className="hause-grid py-16 sm:py-24 border-t scroll-mt-24" style={{ borderColor: "var(--color-mist)" }}>
			<h2 className="col-span-12 md:col-start-2 md:col-span-10 voice-editorial text-3xl sm:text-5xl leading-none mb-10">Three questions, not one.</h2>
			<div className="col-span-12 md:col-start-2 md:col-span-10 grid lg:grid-cols-3 gap-10">
				{three.map((p) => (
					<div key={p.id} className="border-t pt-5" style={{ borderColor: "var(--color-accent)" }}>
						<p className="voice-evidence text-xs tracking-widest opacity-60">{p.name}</p>
						<h3 className="voice-editorial text-2xl mt-3">{p.title}</h3>
						<p className="voice-system text-base leading-relaxed opacity-85 mt-3">{p.text}</p>
						<p className="voice-system text-base leading-relaxed opacity-85 mt-3"><strong>What it leaves open.</strong> {p.not}</p>
						<Link href={p.more[0]} className="voice-system text-base inline-block border-b pb-1 mt-4" style={{ borderColor: "var(--color-accent)" }}>{p.more[1]} →</Link>
					</div>
				))}
			</div>
		</section>
	);
}

export default function Page() {
	return (
		<Chapter slug="/conformance">
			<Statement text="Anyone can read a good file." />
			<Observation label="WHAT THIS FIXES" text="Two readers can agree on every example and disagree on the first damaged one. If one of them carries on, it is not reading the same format. So the controls here are mostly about failure: what must be refused, at what point, and what must be left untouched afterwards." />
			<Promises />
			<Snippet label="THE SAME GRAPH ON EVERY MACHINE" code={reply("inspect", "grid.db", "main").replace(/,/g, ",\n ")} aside="Twelve nodes, sixteen uses, one commit. Run knotrail demo grid.db, then knotrail inspect grid.db main, and compare the commit." />
			<Lens kicker="CONFORMANCE, AT THREE DEPTHS" concept="Conformance" caption="What passing means, refusals from the released tool, and the obligations." depths={[
				{ id: "learn", label: "LEARN", hint: "what it means", content: <><Observation label="WHAT PASSING MEANS" text="It means the structure is sound and the reader behaves as described. It does not mean the graph is useful, that its origin is honest, or that an operation built on it is valid. A sound graph can still point at something that does not exist outside it." /></> },
				{ id: "inspect", label: "INSPECT", hint: "work the real thing", content: <>{REFUSED.map(([title, args]) => <Snippet key={title} label={title} kind="shell" code={"knotrail " + args.map(quote).join(" ")} output={refusal(...args)} />)}</> },
				{ id: "spec", label: "SPEC", hint: "the words that govern it", content: <Clause quotes={[["conformance","Compatibility and conformance"]]} /> },
			]} />
			<Measured doc="conformance" heading="Compatibility and conformance" caption="Each obligation, and the control that exercises it" />
			<Observation label="THIS SITE IS HELD TO THE SAME RULE" text="The Explorer runs the command line tool itself, compiled for the browser. A test gives it the commands that were recorded on a computer, and it must return the same text, the refusals and the commit of an edited graph included. That checks one build against another, and is no second reader. The format has one: a program in Python that was written from the description alone and shares no code with the engine." />
			<Refusal kicker="NOT YET SHOWN" title="NO CLAIM IS MADE" lines={["recovery after power loss on a real device", "damage on a page that nothing has read, until the whole file is checked", "safety against an untrusted SQLite file", "Windows, and network file systems"]} principle="An untested guarantee is a hope." />
			<Connection text="Everything shown, and everything not shown, ends up in one place." links={[{"href":"/record","label":"THE RECORD"},{"href":"/docs/conformance","label":"THE GUIDE: COMPATIBILITY AND CONFORMANCE"}]} />
		</Chapter>
	);
}
