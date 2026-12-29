import { Statement } from "@chrishayuk/hause/components/forms/Statement";
import { Observation } from "@chrishayuk/hause/components/forms/Observation";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Evidence } from "@chrishayuk/hause/components/forms/Evidence";
import { Ladder } from "@chrishayuk/hause/components/forms/Ladder";
import { Question } from "@chrishayuk/hause/components/forms/Question";
import { Timeline } from "@chrishayuk/hause/components/forms/Timeline";
import { Measured, Clause } from "@/components/Exhibit";
import { Status } from "@/components/Stability";
import { HISTORY } from "@/data/citation";
import { VERSION } from "@/data/version";
import { Chapter, chapterMeta } from "@/components/Chapter";
export const metadata = chapterMeta("/record");

export default function Page() {
	return (
		<Chapter slug="/record">
			<Status />
			<Evidence items={[
				{ label: "Ordered traversal", status: "SUPPORTED", detail: "Available. The dependency-free visitor. Order, duplicates, early errors and arithmetic order are tested over exhaustive small wirings." },
				{ label: "Versions, branches and merges", status: "SUPPORTED", detail: "Available. One storage for everything since v0.9. Killed processes, lost files, changed bytes and full disks are tested. A second reader agrees on every byte. Queries have a limit and never give half an answer." },
				{ label: "Incremental computation", status: "SUPPORTED", detail: "Available. Results after random changes equal those of a run from nothing, in random histories and on one trained model. Since v0.10 a graph that learned from a result later found wrong stays in doubt until it has learned again, also after a restart. Its API can change before v1.0." },
				{ label: "Graphs that wait and change themselves", status: "SUPPORTED", detail: "Available, as a part of incremental computation. Try it with knotrail live, or in the Mac app. The folder it writes will change." },
				{ label: "Limits on how much a run may do", status: "SUPPORTED", detail: "Available. A refused call changes no result, and the limit gives the same answer whatever is remembered. Since v0.10 you can also limit how much a long run holds in memory. Its memory still grows with the ticks, and nothing counts the memory of a single call. A program that does can end one soon after it passes a limit." },
				{ label: "Trying a change, and correcting the past", status: "SUPPORTED", detail: "Available. A program can try any change, see every value that differs and take it back. It can correct what was said about an earlier step, also after a restart, and what follows is worked out again. How much that is depends on what rests on it." },
				{ label: "Persistent sessions", status: "SUPPORTED", detail: "Available since v0.9 in the same file as the graph. A process was killed at every step of saving and nothing that was saved was lost. Results that were not kept are worked out again. Long sessions open and save more slowly than in v0.8.0 if you set no limit on kept results. v0.10 opens files of v0.9.0, and v0.9.0 those of v0.10." },
				{ label: "Checkpoints and recovery", status: "SUPPORTED", detail: "Available. A checkpoint counts only after it was worked out a second time. An audit checks the whole file, and what is whole in a file whose rows are out of order can be saved into a new one. Since v0.10 a backup is refused if the original may be damaged. Damage that nothing has read yet is found only by an audit." },
				{ label: "The format on disk", status: "ONGOING", detail: "Experimental. The bytes may change between releases, as they did in v0.9. A file of another format is refused by name." },
				{ label: "The API", status: "ONGOING", detail: "Pre-1.0, subject to change. Pieces for programs that keep their own graph in memory are settled for a series of releases, and the guide lists them." },
				{ label: "Swapping part of a graph", status: "ONGOING", detail: "Pre-1.0. Its calls and stored bytes will change. Try a replacement, keep the evidence, test it again and take it back. It covers only what was tested, and a trial can end with not enough evidence to say. No program or smaller model has replaced a neural part yet." },
				{ label: "Python and C", status: "ONGOING", detail: "A prototype. The requests will change, and neither is published as a package. You build it from the source." },
				{ label: "Walks within 25% of the old storage", status: "REFUTED", detail: "Met on a synthetic graph, where walks were 14% slower. Missed on git's own history, where they were 1.8 times slower." },
			]} />
			<Observation label="RELEASES ARE NOT GOALS" text={`The newest release is ${VERSION}. You can use everything in it today. The goals below are larger, and several are worked on at once, so a goal can stay open long after the first release that helped with it.`} />
			<Ladder kicker="TEN GOALS, AND WHAT CLOSES EACH ONE" rungs={[
				{ id: "Goal 1", question: "An embedded foundation", status: "PASSED", gate: "Released as a source preview." },
				{ id: "Goal 2", question: "Faster hashing, Workbench, and first versions of storage and computation", status: "PASSED", gate: "Both crates are on crates.io." },
				{ id: "Goal 3", question: "Storage that qualifies, and graphs that evolve", status: "BUILDING", gate: "The storage passes its qualification list. Old files can still be read.", detail: "The storage goal is not met yet. v0.9 has one storage, and a converter reads the old one. A graph of 100 million nodes opened and was read on a machine with less memory than the file, and one of 40 million was changed there too. Open: power-loss tests on real devices, and slower reads on some real graphs." },
				{ id: "Goal 4", question: "An incremental runtime fit for production", status: "BUILDING", gate: "The acceptance test passes under independent review, for more than one consumer on the same engine.", detail: "Waiting and self-changing graphs arrived in v0.3.0, limits on work in v0.4.0, and stopping early in v0.7.6. The last two are prototypes. A review of the whole engine led to the fixes in v0.7.7. v0.8.0 made the API smaller. A trained model that stays as it is learned a few numbers of its own while it read, in runs by hand. Open: a review of the acceptance test by somebody who did not write it, and a second consumer that goes through all of it." },
				{ id: "Goal 5", question: "Replacing part of a computation", status: "BUILDING", gate: "A replaced region is accepted only with evidence that covers later edits and observations.", detail: "There is a first version. Since v0.8.0 a replacement can be asked again after later edits, and judged under a tolerance. Open: an independent review of both, evidence that covers a new input, tests that continue a live run, and a program or smaller model in place of a neural part." },
				{ id: "Goal 6", question: "Large graphs, and saving a computation as it goes", status: "BUILDING", gate: "A program opens a model, learns, saves only what is new and goes on after a restart, without storage of its own. Costs are reported at 1, 10 and 100 million nodes.", detail: "v0.6.0 halved the memory needed to get started. Since v0.7.7 a save stays quick when the archive is full. In v0.8.0 a learner is killed while it saves and goes on, in the tests. In v0.9 sessions and graphs are in one file, with checkpoints and a limit on kept results. v0.10 adds limits on what a long run holds in memory. Open: memory that does not grow with the ticks, a program outside Knotrail that does this with a real model, and opening without reading the whole session." },
				{ id: "Goal 7", question: "Wider queries and graph algorithms", status: "OPEN", gate: "A consumer uses each one that is added.", detail: "Since v0.8.0 Knotrail can say what reaches what in a stored graph, and its own command line tool uses that. Open: a consumer outside Knotrail." },
				{ id: "Goal 8", question: "Other languages, and hardware acceleration", status: "BUILDING", gate: "A consumer outside Rust runs the conformance fixture. Accelerated operations state how exact they are.", detail: "The first half is met. Since v0.8.0 Python reads the fixtures and runs the acceptance test of goal 4 on a small example, and there is a written contract for accelerated operations. Open: an operation on a real accelerator, and Windows." },
				{ id: "Goal 9", question: "Hardening and compatibility", status: "BUILDING", gate: "Upgrades, injected faults and independent readers have been exercised.", detail: "v0.8.0 kills the process or fails it at every step of publishing, compacting, backing up and saving, damages and loses files and fills a disk, and goes on from files that older releases wrote. v0.9 simulates a loss of power, adds sums that notice a lost branch or session, and has a second reader for saved sessions. Open: power loss on real devices, and Windows." },
				{ id: "Goal 10", question: "A stable engine and storage specification", status: "OPEN", gate: "Compatibility commitments are published, backed by conformance fixtures.", detail: "Since v0.8.0 there is a draft that names the test behind each promise, and says which have none. It promises nothing until v1.0. Open: decisions on compatibility and on moving old files." },
			]} caption="Priorities, not promised dates. A goal is met only when its own test is passed, however many releases that takes." />
			<Clause quotes={[["ordered2", "What faults do"], ["ordered2", "Open questions"], ["compute", "Not done yet"]]} />
			<Question status="ONGOING" text="Does it hold when the power goes?" detail="Killed processes lost nothing that was saved. A loss of power was simulated: every state that a disk could be left in was opened and checked. The full run was on an earlier commit of v0.9. Nobody has yet cut the power to a real device in the middle of a write. Until someone does, this stays open, and v1.0 waits for it." />
			<Timeline entries={HISTORY} />
			<Connection text="The best way to test a claim is to try to break it." links={[{"href":"/conformance#three-promises","label":"RIGHT, STILL THERE, READABLE: THREE PROMISES"},{"href":"/new","label":"WHAT IS NEW IN V0.10"},{"href":"/explorer","label":"THE EXPLORER: BREAK ONE GRAPH"},{"href":"/get-started","label":"GET STARTED: ON YOUR OWN MACHINE"},{"href":"/docs/roadmap","label":"THE GUIDE: ROADMAP"}]} />
		</Chapter>
	);
}
