import { Statement } from "@chrishayuk/hause/components/forms/Statement";
import { Observation } from "@chrishayuk/hause/components/forms/Observation";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Lens } from "@chrishayuk/hause/components/forms/Lens";
import { Refusal } from "@chrishayuk/hause/components/forms/Refusal";
import { Clause, Room } from "@/components/Exhibit";
import { Rewire } from "@/components/Rewire";
import { refusal } from "@/data/runs";
import { Chapter, chapterMeta } from "@/components/Chapter";
export const metadata = chapterMeta("/query");
const LIMIT = refusal("query", "grid.db", "main", "3", "MATCH (s {id:1})-[:FEEDS]->(t) RETURN t.id");
export default function Page() {
	return (
		<Chapter slug="/query">
			<Statement text="Half an answer looks exactly like a whole one." />
			<Observation label="WHAT THIS FIXES" text="A query that stops early and returns what it found is the worst kind of wrong. The list is well formed, the numbers are real, and nothing says that three more were on the way. Knotrail has one rule for this. Finish inside the budget, or return nothing." />
			<Lens kicker="A QUERY, AT THREE DEPTHS" concept="Bounded inspection" caption="What a visit is, a budget you can turn down, and the language as the guide defines it." depths={[
				{ id: "learn", label: "LEARN", hint: "what it means", content: <><Observation label="WHAT A VISIT IS" text="Looking up a starting node costs one. Looking at a connection costs one, whether or not it matches. So the price of a question is the work it does, not the size of its answer. One path may use a connection only once, but a second parallel wire is a different connection and still counts." /></> },
				{ id: "inspect", label: "INSPECT", hint: "work the real thing", content: <><Room kicker="THE SAME QUERY, WITH LESS TO SPEND" headline="Four visits answer it. Three do not."><Rewire budgeted /></Room></> },
				{ id: "spec", label: "SPEC", hint: "the words that govern it", content: <Clause quotes={[["query-planning","One read-only plan"]]} /> },
			]} />
			<Refusal kicker="THE RELEASED CLI, ASKED FOR TOO MUCH" title={LIMIT} lines={["query grid.db main 3 'MATCH (s {id:1})-[:FEEDS]->(t) RETURN t.id'", "exit status 1", "no rows printed"]} principle="A failed traversal supplies no trustworthy partial answer." />
			<Observation label="A QUERY IS NOT AN EXECUTION" text="Inspection follows each connection once per path. A computation may cross the same one many times. So a count from a query is a fact about the shape of the graph, and never evidence for what the computation did." />
			<Connection text="To answer from a file, you have to know that the file is what it says it is." links={[{"href":"/bytes","label":"THE BYTES: A GRAPH YOU CAN MEASURE"},{"href":"/explorer","label":"THE EXPLORER: ASK YOUR OWN"}]} />
		</Chapter>
	);
}
