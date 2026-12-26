import { Statement } from "@chrishayuk/hause/components/forms/Statement";
import { Observation } from "@chrishayuk/hause/components/forms/Observation";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Lens } from "@chrishayuk/hause/components/forms/Lens";
import { Anatomy } from "@chrishayuk/hause/components/forms/Anatomy";
import { Procession } from "@chrishayuk/hause/components/forms/Procession";
import { Refusal } from "@chrishayuk/hause/components/forms/Refusal";
import { Claim } from "@chrishayuk/hause/components/forms/Claim";
import { Clause, Measured } from "@/components/Exhibit";
import { Chapter, chapterMeta } from "@/components/Chapter";
export const metadata = chapterMeta("/branches");

export default function Page() {
	return (
		<Chapter slug="/branches">
			<Claim status="ONGOING" text="A revision should cost what changed, not what exists." detail="Experimental. ordered2 is a prototype behind a feature flag, and its bytes will change. The supported format is still ordered1." />
			<Observation label="WHAT THIS FIXES" text="Writing a million nodes to move one wire is honest and wasteful. It also rules out branching, because nobody keeps two full copies of a large graph to try an idea. ordered2 cuts the graph into small pieces named by their own content. A commit writes the pieces that changed and points at the rest." />
			<Procession stages={["commit", "branch", "edit both", "compare", "merge", "compact", "restore"]} caption="1,000 nodes, 12 commits, all restored" />
			<Lens kicker="ORDERED2, AT THREE DEPTHS" concept="Branching storage" caption="Three things that are easy to confuse, the parts of a commit, and the rules for a merge." depths={[
				{ id: "learn", label: "LEARN", hint: "what it means", content: <><Observation label="IDENTITY, CONTENT, PLACE" text="An ID says which thing. A digest says what it contains. A segment says where the bytes are. Keep the three apart and storage can be rearranged without changing any graph. A commit is different again: two histories that arrive at the same graph share a state and are still two commits." /></> },
				{ id: "inspect", label: "INSPECT", hint: "work the real thing", content: <><Anatomy kicker="WHAT A COMMIT IS MADE OF" objectLabel="Two maps carry the graph. Two only help find things." layers={[
				{ label: "commit", note: "THE PUBLICATION", emphasis: true, detail: "Up to sixteen ordered parents, one state, and the edits that were asked for, so the history can be replayed and checked." },
				{ label: "state", note: "THE CONTENT", detail: "The roots of four maps. Equal graphs always give equal roots, however they were reached." },
				{ label: "N and F", note: "AUTHORITATIVE", detail: "Occurrences, and uses keyed by owner and slot. These two are the graph." },
				{ label: "R and E", note: "DERIVED", detail: "Who points at a node, and who owns an edge ID. Rebuilt from the first two, and never trusted over them." },
				{ label: "chunks", note: "SHARED", detail: "About 32 entries each, cut by key and named by content. Changing a value never moves a boundary, so unchanged neighbours are reused." },
			]} /></> },
				{ id: "spec", label: "SPEC", hint: "the words that govern it", content: <Clause quotes={[["ordered2","Identities"],["ordered2","Edits, branches and merges"],["ordered2","Carry a history over"]]} /> },
			]} />
			<Refusal kicker="A MERGE, HELD BACK" title="CONFLICT" lines={["two branches changed the same row in different ways", "the order of its uses matters", "no automatic choice is made"]} principle="A clean merge is a valid graph, not a valid computation." />
			<Measured doc="ordered2" heading="Measurements" caption="ordered2 on three graphs, in milliseconds unless stated" note="Shared macOS arm64 machine with 128 GiB of memory. One million nodes is the median of three runs. The others are single runs, and the 100M run shared the machine with builds." />
			<Connection text="A graph that can change cheaply is only half of it. Something has to work out what the change means." links={[{"href":"/file-format#migrate","label":"COPY A HISTORY OVER"},{"href":"/execution","label":"EXECUTION: RUN ONLY WHAT MOVED"},{"href":"/record","label":"THE RECORD: BEFORE THIS CAN REPLACE ORDERED1"}]} />
		</Chapter>
	);
}
