import { Statement } from "@chrishayuk/hause/components/forms/Statement";
import { Observation } from "@chrishayuk/hause/components/forms/Observation";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Evidence } from "@chrishayuk/hause/components/forms/Evidence";
import { Ladder } from "@chrishayuk/hause/components/forms/Ladder";
import { Question } from "@chrishayuk/hause/components/forms/Question";
import { Timeline } from "@chrishayuk/hause/components/forms/Timeline";
import { Measured, Clause } from "@/components/Exhibit";
import { HISTORY } from "@/data/citation";
import { VERSION } from "@/data/version";
import { Chapter, chapterMeta } from "@/components/Chapter";
export const metadata = chapterMeta("/record");

export default function Page() {
	return (
		<Chapter slug="/record">
			<Evidence items={[
				{ label: "Ordered traversal", status: "SUPPORTED", detail: "The dependency-free visitor. Order, duplicates, early errors and arithmetic order are tested over exhaustive small wirings." },
				{ label: "ordered1 snapshots and bounded queries", status: "SUPPORTED", detail: "Pinned bytes, damaged files and resealed indexes are tested. The profile is still an opt-in review draft, and incompatible changes will use a new name." },
				{ label: "The linear SQLite journal", status: "SUPPORTED", detail: "Stale writers, interruption and damaged history are tested. Power loss is not." },
				{ label: "ordered2 storage", status: "ONGOING", detail: "Experimental. Branches, merges, diffs, packs and backup work in the tests. Since v0.5.2 every byte is described, a second reader agrees, and old histories can be copied over. Its bytes can still change." },
				{ label: "Incremental execution", status: "ONGOING", detail: "Experimental. Warm results equal cold ones in random histories and on one trained model. Its API will change." },
				{ label: "Graphs that wait and change themselves", status: "ONGOING", detail: "Experimental. Try it with knotrail live, or in the Mac app. The folder it writes will change." },
				{ label: "Depending on something that is not there", status: "ONGOING", detail: "Experimental. A release can go out while nothing blocks it. If somebody reports a problem anywhere in the graph, the release waits again, and only what follows from it is looked at." },
				{ label: "Limits on how much a run may do", status: "ONGOING", detail: "Experimental. A refused call changes no result, and the limit gives the same answer whatever is remembered. Since v0.5.1 more of the work is counted, since v0.5.4 a large run stops sooner when you ask, and since v0.6.0 it ends at the first step that fails. Since v0.7.3 a save can be limited too. Knotrail does not count memory itself, but since v0.7.4 a program that does can end a run soon after it passes a limit. Since v0.7.5 starting and picking up a saved run can be limited as well." },
				{ label: "Keeping a result when only its reason changed", status: "ONGOING", detail: "Experimental. Your program says which steps need only the value. knotrail live check compares every result with a run from nothing. Since v0.7.0 a result also stays when its step never looked at what changed." },
				{ label: "Stopping where the answer stays the same", status: "ONGOING", detail: "Experimental, since v0.7.6, and off unless a program asks for it. If yours does, move to v0.7.7: before that, it could keep an old answer after one kind of edit. Two numbers were swapped and their total stayed the same. A million steps rest on that total, and Knotrail looked at 1 step instead of 1,000,001. It still tells any step that cares why an answer is what it is. On TinyStories, a small AI model, every answer matched a run from nothing, bit for bit." },
				{ label: "Trying a change before making it", status: "ONGOING", detail: "Experimental. Use knotrail live try, or Try Another Plan in the Mac app. It looks only at what has happened so far, and saves nothing. Since v0.7.0 a Rust program can try any change, see every value that differs and take it back." },
				{ label: "Correcting an early step", status: "ONGOING", detail: "Experimental. In a history of a million payments, correcting the first one ran 12 of them again. Every random correction in the tests matches running all the steps from the start." },
				{ label: "Swapping part of a graph", status: "ONGOING", detail: "Experimental. Try a replacement, keep the evidence, test it again and take it back. It covers only what was tested, and a trial can end with not enough evidence to say. No program or smaller model has replaced a neural part yet." },
				{ label: "Five settled pieces for programs that keep their own graph", status: "SUPPORTED", detail: "Who points to a thing, connections by kind, taking edits back, rows of numbers, and links in order. In Rust they are incident, outgoing, undo, rows and chain. Code that uses them will keep working in every 0.7 release. v0.8 will replace some of them, and the changelog will say with what." },
				{ label: "More pieces for programs that keep their own graph", status: "ONGOING", detail: "Experimental, and they can still change. Keep part of a graph, correct an early step, and find what rests on something missing. New in v0.7.7: both directions of a graph in one piece, labels you can search by, and names that are never used twice. The guide says what each one replaces." },
				{ label: "ordered2 walks within 25% of ordered1", status: "REFUTED", detail: "Met on a synthetic graph, where walks were 14% slower. Missed on git's own history, where they were 1.8 times slower." },
			]} />
			<Observation label="RELEASES ARE NOT GOALS" text={`The newest release is ${VERSION}. You can use everything in it today, though much of it is still an experiment. The goals below are larger, and several are worked on at once, so a goal can stay open long after the first release that helped with it.`} />
			<Ladder kicker="TEN GOALS, AND WHAT CLOSES EACH ONE" rungs={[
				{ id: "Goal 1", question: "An embedded foundation", status: "PASSED", gate: "Released as a source preview." },
				{ id: "Goal 2", question: "Faster hashing, Workbench, experimental storage and computation", status: "PASSED", gate: "Both crates are on crates.io." },
				{ id: "Goal 3", question: "Storage that qualifies, and graphs that evolve", status: "BUILDING", gate: "ordered2 passes its qualification list. ordered1 files still open.", detail: "The storage goal is not met yet. v0.5.2 added a second reader and a way to copy old histories over. A graph of 100 million nodes opened and was read on a machine with less memory than the file. Open: power-loss tests, walking and changing a graph that large, and slower reads on some real graphs." },
				{ id: "Goal 4", question: "An incremental runtime fit for production", status: "BUILDING", gate: "The acceptance test passes under independent review, for more than one consumer on the same engine.", detail: "Waiting and self-changing graphs arrived in v0.3.0, limits on work in v0.4.0, and stopping early in v0.7.6. The last two are prototypes. A review of the whole engine led to the fixes in v0.7.7. Open: an independent run of the acceptance test, a stable API, learning on a trained model, qualified caches and a second consumer." },
				{ id: "Goal 5", question: "Replacing part of a computation", status: "BUILDING", gate: "A replaced region is accepted only with evidence that covers later edits and observations.", detail: "There is a first experimental version. Open: a program or smaller model in place of a neural part, tests that continue a live run, finding parts by what they do, and showing swaps in the CLI and the Mac app." },
				{ id: "Goal 6", question: "Large graphs, and saving a computation as it goes", status: "BUILDING", gate: "A program opens a model, learns, saves only what is new and goes on after a restart, without storage of its own. Costs are reported at 1, 10 and 100 million nodes.", detail: "v0.6.0 halved the memory needed to get started. Since v0.7.7 a save stays quick when the archive is full. The rest is still open." },
				{ id: "Goal 7", question: "Wider queries and graph algorithms", status: "OPEN", gate: "A consumer uses each one that is added." },
				{ id: "Goal 8", question: "Other languages, and hardware acceleration", status: "OPEN", gate: "A consumer outside Rust runs the conformance fixture. Accelerated operations state how exact they are." },
				{ id: "Goal 9", question: "Hardening and compatibility", status: "OPEN", gate: "Upgrades, injected faults and independent readers have been exercised." },
				{ id: "Goal 10", question: "A stable engine and storage specification", status: "OPEN", gate: "Compatibility commitments are published, backed by conformance fixtures." },
			]} caption="Priorities, not promised dates. A goal is met only when its own test is passed, however many releases that takes." />
			<Clause quotes={[["ordered2", "Before this can replace ordered1"], ["ordered2", "Open questions"], ["compute", "Not done yet"]]} />
			<Question status="ONGOING" text="Does it hold when the power goes?" detail="Twenty-five killed processes recovered a complete history. Nobody has yet cut the power to a real device in the middle of a write. Until someone does, this stays open for both storages." />
			<Timeline entries={HISTORY} />
			<Connection text="The best way to test a claim is to try to break it." links={[{"href":"/explorer","label":"THE EXPLORER: BREAK ONE GRAPH"},{"href":"/get-started","label":"GET STARTED: ON YOUR OWN MACHINE"},{"href":"/docs/roadmap","label":"THE GUIDE: ROADMAP"}]} />
		</Chapter>
	);
}
