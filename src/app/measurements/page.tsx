import { Statement } from "@chrishayuk/hause/components/forms/Statement";
import { Observation } from "@chrishayuk/hause/components/forms/Observation";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Measured } from "@/components/Exhibit";
import { Chapter, chapterMeta } from "@/components/Chapter";
export const metadata = chapterMeta("/measurements");

export default function Page() {
	return (
		<Chapter slug="/measurements">
			<Statement text="A number without its machine is a rumour." />
			<Observation label="HOW TO READ THESE" text="The tables come straight from the guides, at one pinned commit. They were taken on a shared macOS arm64 machine, and the state of its caches was not controlled. Compare rows within a table. Do not compare one table with another, and repeat the run before you decide anything by it." />
			<Measured doc="performance" heading="Measuring the grid" caption="The supported journal, by graph size" note="Times in milliseconds, sizes in bytes. Medians of 15 fresh processes, or 7 at one million nodes. Every walk starts at the same node, so walk times say nothing about cold or scattered rows." />
			<Observation label="WHAT THE FIRST TABLE SHOWS" text="Walks barely notice the size of the graph. Revisions do. A revision rebuilds and checks everything, so ten times the nodes is close to ten times the wait. That is the cost ordered2 was built to remove." />
			<Measured doc="ordered2" heading="Measurements" caption="Experimental ordered2 storage" note="Milliseconds unless stated. Single runs, except one million nodes, which is the median of three." />
			<Measured doc="ordered2" heading="Measurements" nth={1} caption="Both formats in memory, with the same content" note="The git graph is the unfavourable case. Most of its uses lead to files, which have empty rows, and an empty row costs ordered2 two lookups." />
			<Measured doc="ordered2" heading="Measurements" nth={2} caption="Targets set for ordered2, and what happened" />
			<div id="compute" className="scroll-mt-24" />
			<Observation label="WARM AGAINST COLD" text="For the compute engine the question is how much of a computation a change disturbs. A warm run keeps what it can. A cold one rebuilds from storage in a new process. In this sequence, run by hand on a trained QLM model, every distribution matched bit for bit." />
			<Measured doc="compute" heading="Evidence" caption="One block of a trained model, step by step" note="Single runs on a busy machine, excluding loading." />
			<Measured doc="compute" heading="Evidence" nth={1} caption="The whole model" note="Uses QLM's sparse rule on the trained weights, because the checkpoint was fitted to read every earlier token and would never block one." />
			<Measured doc="performance" heading="One small change in a graph of any size" caption="One small change, by graph size" note="Milliseconds. Medians of 50 changes, on synthetic blocks of ten operations that do not touch each other. The middle run of three, or a single run for the largest size. New in v0.5.2. Experimental." />
			<Observation label="WHAT IT SHOWS" text="A small change stayed quick up to 4.2 million operations, because little depended on it. The first run still does everything, and memory limits the size." />
			<Measured doc="performance" heading="Trying a change and taking it back" caption="Asking what if, by graph size" note="Milliseconds. Medians of three processes, on a Mac that was busy with other work. The counts are exact. Each try changes the first of ten steps in a line. Experimental." />
			<Observation label="WHEN THE ANSWER STAYS THE SAME" text="Swap two numbers and their total does not change, so nothing after it needs another look. Since v0.7.6 a program can ask Knotrail to stop there. The audit in the table is one step that needs to know why the total is what it is, so it is still told." />
			<Measured doc="compute" heading="Stopping where values stay the same" caption="Stopping early" note="Examined is how many steps Knotrail looked at. Those counts are exact. The times are the fastest of five, on a Mac that was busy with other work. Experimental." />
			<Observation label="ON A REAL MODEL" text="TinyStories is a small AI model that writes stories. In three sizes of it, the two numbers of every addition were swapped, one addition at a time. Each time one step ran, and every answer matched a run from nothing, bit for bit. But on the smallest model, simply doing all the sums again is faster when a change reaches much of it." />
			<Measured doc="compute" heading="On a real model" caption="Swapping the numbers of every addition" note="Counts of steps, all exact. Experimental, new in v0.7.7." />
			<Measured doc="performance" heading="Memory" caption="Memory for a million small steps" note="Bytes for each step, unless stated. Version 0.6.0 roughly halves the peak, and working in ten parts lowers it further. Experimental." />
			<Measured doc="performance" heading="How soon a stop takes effect" caption="How soon a run stops when you ask" note="Milliseconds. A first run stopped at 19 moments, in three rounds. Noticed is when the engine sees the request. Returned is when everything has been undone. Experimental." />
			<Measured doc="performance" heading="Saving a session" caption="Saving a running graph" note="Milliseconds, medians of three processes on a shared machine. New in v0.4.2, which saves only what is new. With 1,000 occurrences and 10,000 ticks, one run of v0.4.0 took 9,197 ms for each later save." />
			<Connection text="Speed is only interesting if the answer is right. What would it take to believe that?" links={[{"href":"/conformance","label":"CONFORMANCE: KNOWN BY ITS REFUSALS"},{"href":"/docs/performance","label":"THE GUIDE: RUN THE BENCHMARK YOURSELF"}]} />
		</Chapter>
	);
}
