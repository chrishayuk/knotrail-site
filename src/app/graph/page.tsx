import { Statement } from "@chrishayuk/hause/components/forms/Statement";
import { Observation } from "@chrishayuk/hause/components/forms/Observation";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Lens } from "@chrishayuk/hause/components/forms/Lens";
import { Anatomy } from "@chrishayuk/hause/components/forms/Anatomy";
import { Snippet } from "@chrishayuk/hause/components/forms/Snippet";
import { Clause } from "@/components/Exhibit";
import { Chapter, chapterMeta } from "@/components/Chapter";
export const metadata = chapterMeta("/graph");

export default function Page() {
	return (
		<Chapter slug="/graph">
			<Statement text="Order is not decoration. It is part of the calculation." />
			<Observation label="WHAT THIS FIXES" text="Add the same numbers in a different order and floating-point arithmetic can give a different answer. Most graph libraries promise the neighbours of a node. Few promise which comes first. When a graph describes a computation, that gap is a bug waiting for a second machine." />
			<Lens kicker="THE GRAPH, AT THREE DEPTHS" concept="The graph model" caption="What a use is, what each part of one carries, and the contract as the guide states it." depths={[
				{ id: "learn", label: "LEARN", hint: "what it means", content: <><Observation label="THREE IDEAS" text="An occurrence is one instance of something under one authority. A value has a domain and an interpretation. A use joins a source slot to a destination. Two occurrences with the same value are still two occurrences, and an answer about one is not an answer about the other." /></> },
				{ id: "inspect", label: "INSPECT", hint: "work the real thing", content: <><Anatomy kicker="GENERATOR 1, SLOT 1" objectLabel="One use, and everything it carries." layers={[
				{ label: "commit", note: "WHICH VERSION", emphasis: true, detail: "The digest that names one version of the graph. A slot number means nothing until you say which version it is a slot of." },
				{ label: "owner and slot", note: "WHICH USE", detail: "Node 1, slot 1. Slots count from zero and are never renumbered to hide a filtered entry." },
				{ label: "edge ID", note: "WHICH ONE, FOR GOOD", detail: "Use 2. It keeps this number when it moves to another slot or leads somewhere else." },
				{ label: "target and port", note: "WHERE IT LEADS", detail: "Node 4, port 1. Slot 0 leads to the same node through port 0." },
				{ label: "role", note: "WHAT KIND", detail: "FEEDS. An exact name chosen by the application." },
				{ label: "weight", note: "HOW MUCH", detail: "0.5, a finite binary64 number. The sign of zero is preserved." },
				{ label: "origin", note: "WHERE IT CAME FROM", detail: "A record number in the publisher's own evidence. Knotrail keeps it and does not judge it." },
			]} /></> },
				{ id: "spec", label: "SPEC", hint: "the words that govern it", content: <Clause quotes={[["architecture","Three structural concepts"],["architecture","Embedding"]]} /> },
			]} />
			<Snippet label="A GRAPH WITH NO STORAGE AT ALL" code={`let rows = [vec![(1usize, 0.5)], vec![(2, 0.25)], vec![]];
			let mut seen = Vec::new();
			knotrail::visit(
			    &[0], Some(0.5),
			    |i| rows.get(i).ok_or("unknown occurrence"),
			    |id| id,
			    |_, first, second, weight| {
			        seen.push((second.unwrap_or(first), weight));
			        Ok(())
			    },
			).unwrap();
			assert_eq!(seen, [(1, 0.5), (2, 0.0625)]);`} aside="Three functions: fetch a row, resolve a destination, observe a contribution. The first hop contributes 0.5. The second contributes 0.5 × 0.5 × 0.25." />
			<Observation label="WHAT THE VISITOR PROMISES" text="It fetches each starting row once. It reports a direct contribution before it looks at what lies beneath it. It keeps duplicates, loops and repeated starts. It stops at the first error, and anything gathered before that must be thrown away." />
			<Connection text="A graph with an exact order can be asked exact questions. The next problem is what a question is allowed to cost." links={[{"href":"/query","label":"THE QUESTION: ASK WITHIN A BUDGET"},{"href":"/docs/architecture","label":"THE GUIDE: GRAPH MODEL AND EXECUTION"}]} />
		</Chapter>
	);
}
