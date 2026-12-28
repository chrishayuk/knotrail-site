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
const STALE = ["repoint", "grid.db", runs.base, "1", "1", "5", "main"];
import { Chapter, chapterMeta } from "@/components/Chapter";
export const metadata = chapterMeta("/revisions");

export default function Page() {
	return (
		<Chapter slug="/revisions">
			<Statement text="You cannot learn what a change did if the change destroyed the evidence." />
			<Observation label="WHAT THIS FIXES" text="Edit a graph in place and the question of what it said before is answered from memory. Two people edit at once and the later save wins, silently. Knotrail makes both impossible to do by accident. An edit is a new commit. A branch moves to it only if the branch is still where the edit began." />
			<Lens kicker="A REVISION, AT THREE DEPTHS" concept="Revisions" caption="Why the parent is inside the child, one real edit, and what a commit proves." depths={[
				{ id: "learn", label: "LEARN", hint: "what it means", content: <><Observation label="THE PARENT TRAVELS WITH THE CHILD" text="Each commit contains the digest of the one it came from. The history is not a list kept somewhere else that could disagree with the graphs. It is in the commits, and an audit follows it back, builds every graph again and makes every change again, until it reaches the first." /></> },
				{ id: "inspect", label: "INSPECT", hint: "work the real thing", content: <><Room kicker="GENERATOR 1, SLOT 1" headline="Move the middle wire. Watch what does not move."><Rewire /></Room></> },
				{ id: "spec", label: "SPEC", hint: "the words that govern it", content: <Clause quotes={[["cli","What a commit proves"]]} /> },
			]} />
			<Compilation kicker="ONE EDIT, FROM CHANGE TO HISTORY" headline="Checked, then linked, then published." sourceLabel="an edit and the commit it began from" sources={["slot 1 leads to 5", "parent commit"]} stages={[{ name: "apply", gloss: "is the graph whole after the edit?" }, { name: "lock", gloss: "one writer at a time" }, { name: "compare", gloss: "is the branch still where you began?" }, { name: "publish", gloss: "new pieces and the branch, together" }]} resultLabel="grid.db" results={[{ name: "revision 1 · " + runs.base.slice(0, 6), note: "original" }, { name: "revision 2 · " + runs.child.slice(0, 6), emphasis: true, note: "main" }]} verifiedLabel="audited back to the first revision" discardNote="only the pieces that changed are written" fallback="To publish, the edit is applied and checked. Then the repository takes a write lock, compares the branch with the commit you began from, and stores the new pieces and moves the branch in one step. Nothing that was stored before is changed." />
			<Refusal kicker="THE SAME EDIT, SENT TWICE" title="THE BRANCH HAS MOVED" lines={[refusal(...STALE).replace(/[0-9a-f]{64}/g, (h) => h.slice(0, 8)), "the repository is unchanged", "look at the new version, make the edit again, or go on in a branch of your own"]} principle="Two writers who began at the same place cannot both move the branch." />
			<Observation label="WHAT IT COSTS" text="A new version writes what changed and shares the rest, so its price does not follow the size of the graph. An audit is the other way round. It builds every version again, so it takes longer the more there are. Up to v0.8 each version was a complete copy." />
			<Connection text="A line of versions is only the simplest history. What if there are two?" links={[{"href":"/branches","label":"BRANCHES: HISTORY THAT FORKS"},{"href":"/measurements","label":"MEASUREMENTS: WHAT IT COSTS"},{"href":"/docs/cli","label":"THE GUIDE: DO THIS IN A TERMINAL"}]} />
		</Chapter>
	);
}
