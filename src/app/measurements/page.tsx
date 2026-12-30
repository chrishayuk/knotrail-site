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
			<Measured doc="ordered2" heading="Measurements" caption="Saving one change, by graph size" note="Milliseconds unless stated. Single runs, except one million nodes, which is the median of three. System and Device are two settings: Device also asks the disk to finish writing before it goes on." />
			<Observation label="WHAT IT SHOWS" text="A new version of a graph with 100 million nodes takes about as long to save as one with a million, because only the change is written. An audit is the other way round. It reads everything, so it grows with the graph and with its history." />
			<Measured doc="ordered2" heading="Measurements" nth={1} caption="Against the storage of v0.8 and before, called ordered1" note="The git graph is the unfavourable case. Most of its uses lead to files, which have empty rows, and an empty row costs ordered2 two lookups." />
			<Measured doc="ordered2" heading="Measurements" nth={2} caption="Targets set for the storage, and what happened" />
			<div id="kept-results" className="scroll-mt-24" />
			<Observation label="SLOWER THAN BEFORE, UNLESS YOU SET A LIMIT" text="Since v0.9 a long saved session opens more slowly than in v0.8.0, because it reads every result that was kept. You can limit how much is kept. With 1.5 MB in this example, opening was quicker than in v0.8.0. The limit changes time and memory, and never an answer. What is not kept is worked out again when something needs it." />
			<Measured doc="performance" heading="Opening without a limit is slower than in v0.8.0" caption="Opening a long session" note="2,000 occurrences and 2,000 ticks, values of 8 bytes. The guide calls opening without a limit a regression, and it is one." />
			<Measured doc="performance" heading="Choosing one" nth={1} caption="Which limit suits which work" />
			<Observation label="TWO LIMITS, NOT ONE" text="The limit on kept results is about the file, and about what is read when it is opened. It does not hold down the memory of a running session. For that there are three limits since v0.10, in the tables that follow. For the work and the memory of a single call there are other limits. Without a limit, files are larger too, and a save after a correction far back can write gigabytes. Set one before you correct a long history. The first save is slower than in v0.8.0 also with a limit." />
			<Measured doc="compute" heading="What long sessions cost" caption="Opening and saving, with and without a limit" note="The first three rows are one example, the last two another. The machine was shared, so the times are rough." />
			<div id="memory-limits" className="scroll-mt-24" />
			<Observation label="LONG RUNS WITH LIMITS ON MEMORY" text="Three limits say how much a running session holds. Nothing is limited unless you set them. With them a run of 100,000 ticks needed far less memory, and its training was quicker. Opening the run that learns, and correcting something further back than what is held, took much longer. Memory still grows with the ticks. Each figure is from one run." />
			<Measured doc="performance" heading="A hundred thousand ticks with limits on memory" caption="A run that learns: highest memory, in MB" note="On a shared Mac under load. In other runs training took 704 MB in v0.9.0, and 100 to 105 with limits. The limits were 50 ticks of results, and 4 MB each for what was observed and for the graph." />
			<Measured doc="performance" heading="A hundred thousand ticks with limits on memory" nth={2} caption="The same run, and a dense one that does not learn, in seconds" note="On a quiet Mac, one run of each. In the dense one everything is observed at every tick." />
			<Measured doc="performance" heading="A hundred thousand ticks with limits on memory" nth={3} caption="Two runs that do not learn" note="Checkpoints is a run with a checkpoint every 100 ticks. Those took nearly all its work, in both versions. The guide says that the cause is not known. It has been found since: when a calculation is loaded, each checkpoint is looked for from the end of the log. v0.10.2 repairs it, and v0.10.0 does not have the repair." />
			<Measured doc="performance" heading="A hundred thousand ticks with limits on memory" nth={4} caption="Where v0.10 is dearer than v0.9.0" note="Millions of instructions. Everything is observed at each tick, with a save after every ten." />
			<div id="small-commits" className="scroll-mt-24" />
			<Observation label="MANY SMALL COMMITS" text="Every sixteenth commit joins small pieces, and since v0.9 it first reads the page of every part that is not packed yet. Otherwise damage there could spread. So small commits cost more, the more of them there are. A compaction packs them and ends it." />
			<Measured doc="performance" heading="Publishing small commits" caption="What one more small commit costs" note="Instructions in millions, the time of a commit that joins in milliseconds. Before is the same engine without this check." />
			<div id="compute" className="scroll-mt-24" />
			<Observation label="WARM AGAINST COLD" text="For the compute engine the question is how much of a computation a change disturbs. A warm run keeps what it can. A cold one rebuilds from storage in a new process. In this sequence, run by hand on a trained QLM model, every distribution matched bit for bit." />
			<Measured doc="compute" heading="Evidence" caption="One block of a trained model, step by step" note="Single runs on a busy machine, excluding loading." />
			<Measured doc="compute" heading="Evidence" nth={1} caption="The whole model" note="Uses QLM's sparse rule on the trained weights, because the checkpoint was fitted to read every earlier token and would never block one." />
			<Measured doc="performance" heading="One small change in a graph of any size" caption="One small change, by graph size" note="Milliseconds. Medians of 50 changes, on synthetic blocks of ten operations that do not touch each other. The middle run of three, or a single run for the largest size. New in v0.5.2." />
			<Observation label="WHAT IT SHOWS" text="A small change stayed quick up to 4.2 million operations, because little depended on it. The first run still does everything, and memory limits the size." />
			<Measured doc="performance" heading="Trying a change and taking it back" caption="Asking what if, by graph size" note="Milliseconds. Medians of three processes, on a Mac that was busy with other work. The counts are exact. Each try changes the first of ten steps in a line." />
			<div id="tries" className="scroll-mt-24" />
			<Measured doc="performance" heading="Trying one change after another" caption="Asking what if again and again" note="Before is the engine without what v0.10 changed here. Thousands of instructions, the mean of 1,000 tries. The machine was too busy for times. New in v0.10." />
			<Observation label="WHEN THE ANSWER STAYS THE SAME" text="Swap two numbers and their total does not change, so nothing after it needs another look. Since v0.7.6 a program can ask Knotrail to stop there. The audit in the table is one step that needs to know why the total is what it is, so it is still told." />
			<Measured doc="compute" heading="Stopping where values stay the same" caption="Stopping early" note="Examined is how many steps Knotrail looked at. Those counts are exact. The times are the fastest of five, on a Mac that was busy with other work." />
			<Observation label="ON A REAL MODEL" text="TinyStories is a small AI model that writes stories. In three sizes of it, the two numbers of every addition were swapped, one addition at a time. Each time one step ran, and every answer matched a run from nothing, bit for bit. But on the smallest model, simply doing all the sums again is faster when a change reaches much of it." />
			<Measured doc="compute" heading="On a real model" caption="Swapping the numbers of every addition" note="Counts of steps, all exact. New in v0.7.7." />
			<Measured doc="performance" heading="Memory" caption="Memory for a million small steps" note="Bytes for each step, unless stated. Version 0.6.0 roughly halves the peak, and working in ten parts lowers it further." />
			<Measured doc="performance" heading="How soon a stop takes effect" caption="How soon a run stops when you ask" note="Milliseconds. A first run stopped at 19 moments, in three rounds. Noticed is when the engine sees the request. Returned is when everything has been undone." />
			<Measured doc="performance" heading="Saving a session" caption="Saving a running graph, measured with v0.8" note="A record. Milliseconds, medians of three processes on a shared machine. v0.8 kept a session in a file of its own. The guide says that this example is much slower to save in v0.9, and the table has not been taken again." />
			<div id="ordered1" className="scroll-mt-24" />
			<Observation label="THE OLD STORAGE, AS A RECORD" text="Up to v0.8 a revision wrote and checked the whole graph again, so ten times the nodes was close to ten times the wait. These figures were taken between v0.1.0 and v0.2.0. The engine no longer has that storage." />
			<Measured doc="performance" heading="Measuring the grid" caption="Up to v0.8: the whole graph for each revision" note="Times in milliseconds, sizes in bytes. Medians of 15 fresh processes, or 7 at one million nodes. Every walk starts at the same node, so walk times say nothing about cold or scattered rows." />
			<Connection text="Speed is only interesting if the answer is right. What would it take to believe that?" links={[{"href":"/compare-0-9","label":"V0.10 AGAINST V0.9.0"},{"href":"/conformance","label":"CONFORMANCE: KNOWN BY ITS REFUSALS"},{"href":"/docs/performance","label":"THE GUIDE: RUN THE BENCHMARK YOURSELF"}]} />
		</Chapter>
	);
}
