import { Statement } from "@chrishayuk/hause/components/forms/Statement";
import { Observation } from "@chrishayuk/hause/components/forms/Observation";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Lens } from "@chrishayuk/hause/components/forms/Lens";
import { Compilation } from "@chrishayuk/hause/components/forms/Compilation";
import { Refusal } from "@chrishayuk/hause/components/forms/Refusal";
import { Clause, Room } from "@/components/Exhibit";
import { Rewire } from "@/components/Rewire";
import { refusal } from "@/data/runs";
import runs from "@/data/runs.json";
import { Chapter, chapterMeta } from "@/components/Chapter";
export const metadata = chapterMeta("/revisions");

export default function Page() {
	return (
		<Chapter slug="/revisions">
			<Statement text="You cannot learn what a change did if the change destroyed the evidence." />
			<Observation label="WHAT THIS FIXES" text="Edit a graph in place and the question of what it said before is answered from memory. Two people edit at once and the later save wins, silently. Knotrail makes both impossible to do by accident. An edit writes a new file, and a journal will not accept it on top of a head it was not made from." />
			<Lens kicker="A REVISION, AT THREE DEPTHS" concept="Revisions" caption="Why the parent is inside the child, one real edit, and the contract." depths={[
				{ id: "learn", label: "LEARN", hint: "what it means", content: <><Observation label="THE PARENT TRAVELS WITH THE CHILD" text="Each snapshot contains the root of the one it came from. The history is not a list kept somewhere else that could disagree with the files. It is in the files, and an audit follows it back, one hash at a time, until it reaches the first." /></> },
				{ id: "inspect", label: "INSPECT", hint: "work the real thing", content: <><Room kicker="GENERATOR 1, SLOT 1" headline="Move the middle wire. Watch what does not move."><Rewire /></Room></> },
				{ id: "spec", label: "SPEC", hint: "the words that govern it", content: <Clause quotes={[["transactions-and-revisions","Transaction and revision contract"]]} /> },
			]} />
			<Compilation kicker="ONE EDIT, FROM FILE TO HISTORY" headline="Checked, then linked, then committed." sourceLabel="a child snapshot and the head you expect" sources={["edited.ktr", "parent root"]} stages={[{ name: "lock", gloss: "one writer at a time" }, { name: "compare", gloss: "is the head still the one you named?" }, { name: "validate", gloss: "the parent and the child, in full" }, { name: "commit", gloss: "a new row, synced" }]} resultLabel="grid.db" results={[{ name: "revision 1 · " + runs.base.slice(0, 6), note: "original" }, { name: "revision 2 · " + runs.child.slice(0, 6), emphasis: true, note: "head" }]} verifiedLabel="audited back to the first revision" discardNote="the files may go, the journal holds both" fallback="To publish, the journal takes a write lock, compares the head with the one you expect, checks the parent and the child, then commits a new row. Nothing already stored is changed." />
			<Refusal kicker="THE SAME PUBLISH, SENT TWICE" title={refusal("publish", "grid.db", "grid.ktr", "genesis")} lines={["the head has moved", "the journal is unchanged", "read the new head, redo the edit, try again"]} principle="Two writers with the same parent cannot both succeed." />
			<Observation label="WHAT IT COSTS" text="Every revision is a complete graph, and the whole of it is checked on the way in. That is simple to audit and slow to scale. At a million nodes, changing one wire takes about as long as changing all of them." />
			<Connection text="Simple history has a price. The next room is an attempt to stop paying it." links={[{"href":"/branches","label":"BRANCHES: HISTORY THAT FORKS"},{"href":"/measurements","label":"MEASUREMENTS: WHAT IT COSTS"},{"href":"/docs/cli","label":"THE GUIDE: DO THIS IN A TERMINAL"}]} />
		</Chapter>
	);
}
