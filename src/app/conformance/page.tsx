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
	["THE WRONG ROOT", ["verify", "grid.ktr", runs.child]],
	["A STALE PARENT", ["publish", "grid.db", "grid.ktr", "genesis"]],
	["A SLOT THAT IS NOT THERE", ["repoint", "grid.ktr", runs.base, "1", "7", "5", "slot.ktr"]],
	["A WRITE DISGUISED AS A QUERY", ["query", "grid.ktr", "100", "MATCH (s {id:1})-[:FEEDS]->(t) DELETE t"]],
	["AN AUDIT THAT RUNS OUT OF STEPS", ["audit", "grid.db", runs.child, "1"]],
];
const quote = (a: string) => (a.includes(" ") ? `'${a}'` : a.length === 64 ? a.slice(0, 12) + "…" : a);
export default function Page() {
	return (
		<Chapter slug="/conformance">
			<Statement text="Anyone can read a good file." />
			<Observation label="WHAT THIS FIXES" text="Two readers can agree on every example and disagree on the first damaged one. If one of them carries on, it is not reading the same format. So the controls here are mostly about failure: what must be refused, at what point, and what must be left untouched afterwards." />
			<Snippet label="THE PINNED FIXTURE" code={reply("inspect", "grid.ktr").replace(/,/g, ",\n ")} aside="Twelve nodes, sixteen uses, 1,916 bytes. Run knotrail demo grid.ktr and compare the root." />
			<Lens kicker="CONFORMANCE, AT THREE DEPTHS" concept="Conformance" caption="What passing means, refusals from the released tool, and the obligations." depths={[
				{ id: "learn", label: "LEARN", hint: "what it means", content: <><Observation label="WHAT PASSING MEANS" text="It means the structure is sound and the reader behaves as described. It does not mean the graph is useful, that its origin is honest, or that an operation built on it is valid. A sound graph can still point at something that does not exist outside it." /></> },
				{ id: "inspect", label: "INSPECT", hint: "work the real thing", content: <>{REFUSED.map(([title, args]) => <Snippet key={title} label={title} kind="shell" code={"knotrail " + args.map(quote).join(" ")} output={refusal(...args)} />)}</> },
				{ id: "spec", label: "SPEC", hint: "the words that govern it", content: <Clause quotes={[["conformance","Compatibility and conformance"]]} /> },
			]} />
			<Measured doc="conformance" heading="Compatibility and conformance" caption="Each obligation, and the control that exercises it" />
			<Observation label="THIS SITE IS HELD TO THE SAME RULE" text="The Explorer and the instruments use a small reader written for the browser. Before the site is built, that reader replays recorded commands from the released tool and must return the same text, including the refusals and the root of an edited graph. It covers one fixture. It is not the independent reader the supported format still needs. The experimental one has had a second reader since v0.5.2, written from its description alone." />
			<Refusal kicker="NOT YET SHOWN" title="NO CLAIM IS MADE" lines={["recovery after power loss on a real device", "an independent reader for the supported format", "safety against an untrusted SQLite file"]} principle="An untested guarantee is a hope." />
			<Connection text="Everything shown, and everything not shown, ends up in one place." links={[{"href":"/record","label":"THE RECORD"},{"href":"/docs/conformance","label":"THE GUIDE: COMPATIBILITY AND CONFORMANCE"}]} />
		</Chapter>
	);
}
