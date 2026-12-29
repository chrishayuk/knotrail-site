/**
 * One record per chapter. The menu, the home page, the head, the sitemap and
 * the citation all read from here.
 */
export type Act = "I" | "II" | "III";
export type Chapter = {
	slug: string;
	act: Act;
	/** Name in menus and in a reference. */
	name: string;
	/** The home page's one-line reason to open it. */
	hook: string;
	kicker: string;
	title: string;
	dek: string;
	/** The chapter in everyday words, for a reader who knows none of the terms. */
	plain: string;
	/** The browser title and description, in words people search with. */
	metaTitle: string;
	description: string;
	question: string;
	answer: string;
	sources: string[];
};

export const ACTS: { n: Act; title: string; question: string }[] = [
	{ n: "I", title: "THE GRAPH", question: "What is kept?" },
	{ n: "II", title: "THE CHANGE", question: "What happens when it changes?" },
	{ n: "III", title: "THE EVIDENCE", question: "How do we know?" },
];

export const CHAPTERS: Chapter[] = [
	{
		slug: "/why", plain: "Two things can be connected more than once, and each connection can be different. Knotrail remembers every one separately, so you can change one without disturbing the others.", act: "I", name: "Two Wires", hook: "Why every connection matters.",
		kicker: "I · THE GRAPH · WHY IT EXISTS", title: "TWO WIRES, ONE LINE",
		dek: "Draw a generator, a switch and the two wires between them. Most drawings show one line. Then someone changes one of the wires, and the drawing cannot say which.",
		metaTitle: "Why Parallel Edges Need Their Own Identity", description: "Two connections between the same two things can carry different weights, change separately and matter in order. Why Knotrail keeps each one.",
		question: "Why does Knotrail keep parallel connections apart?",
		answer: "Because they can be different. Two wires can join the same generator to the same switch, and one can carry twice as much as the other. If you only record that the two are connected, you cannot change one wire without changing both, and you cannot say later which one changed. Knotrail gives every connection its own numbered place, so each can be changed and traced on its own.",
		sources: ["docs/architecture.md: three structural concepts", "docs/cli.md: the twelve-node power grid", "roadmap.md: who owns what"],
	},
	{
		slug: "/graph", plain: "A graph here is a list of things, and for each thing an ordered list of what it connects to. The order is kept because it can change the result of a calculation.", act: "I", name: "The Graph", hook: "How things and connections are stored.",
		kicker: "I · THE GRAPH · THE MODEL", title: "EVERY USE HAS A PLACE",
		dek: "Three ideas carry the whole model: a thing that occurs, a value with a meaning, and a directed use that joins one slot to one destination.",
		metaTitle: "The Graph Model: Occurrences, Uses and Order", description: "How Knotrail models computation: scoped occurrences, typed values and directed uses, walked in a fixed order by a visitor with no dependencies.",
		question: "What is a directed use?",
		answer: "A use is one connection from one slot of one node to a destination. It has an ID, a label, an output port, a weight, an origin and properties. Its place in the row is part of what it means, so Knotrail never sorts or merges uses. The ID stays when the use moves. A slot says something only together with the commit and the owner's ID. The application decides what the labels mean.",
		sources: ["docs/architecture.md: graph model and execution", "examples/circuit.rs: a resident circuit", "tests/order.rs: exhaustive small wirings"],
	},
	{
		slug: "/query", plain: "You can ask what is connected to what. You also say how much work the search may do. If that is not enough, you get a clear refusal and not half an answer.", act: "I", name: "The Question", hook: "How to ask what is connected.",
		kicker: "I · THE GRAPH · READ-ONLY INSPECTION", title: "ASK WITHIN A BUDGET",
		dek: "A question about a graph can cost far more than it looks. So every query states how much it may read, and a query that runs out returns no answer at all.",
		metaTitle: "Bounded Graph Queries with a Small Cypher Subset", description: "Knotrail runs one read-only pattern at a time from a small Cypher subset, under a visit budget. A query that exceeds it is refused, never cut short.",
		question: "Does Knotrail support Cypher?",
		answer: "A small, read-only part of it. A query is one directed pattern between two named variables, with one relationship type, an optional depth from 1 to 16, optional labels and exact IDs, and a returned node, ID or count. Everything else is refused as a syntax error. There are no writes, joins or implicit endpoints, and no claim of full Cypher or ISO GQL. Rust callers can build the same plan directly.",
		sources: ["docs/query-planning.md: one read-only plan", "src/cypher.rs: the parser and its refusals", "tests/query.rs: plan parity"],
	},
	{
		slug: "/bytes", plain: "A graph is saved as small pieces in one file. Each piece has a fingerprint of what it holds, so if even one character of it changes, Knotrail can tell.", act: "I", name: "The Bytes", hook: "How a graph is saved in a file.",
		kicker: "I · THE GRAPH · THE REPOSITORY FORMAT", title: "A GRAPH YOU CAN CHECK",
		dek: "A repository is one file of small objects. Each is named by the SHA-256 of its bytes, and one commit names all that belong to a graph.",
		metaTitle: "The Knotrail Repository Format, Piece by Piece", description: "The ordered2 layout: a segment with a header and a directory, a commit, a state, the edits and four maps in chunks, each named by its SHA-256.",
		question: "What is inside a Knotrail repository?",
		answer: "Objects, in tables of one SQLite file, with large ones in pack files beside it. A commit names its parents, a state and the edits that led to it. The state names four maps: the nodes, their uses, who reads them and who owns each edge ID. Maps are cut into chunks, and versions share those that are equal. Each object is named by the SHA-256 of its bytes. Saved calculations are in the same file, with a log of all they were told.",
		sources: ["docs/ordered2-format.md: every byte", "docs/session-format.md: every byte of a saved session", "scripts/ordered2_reader.py: a second reader"],
	},
	{
		slug: "/revisions", plain: "It works as if you saved a new copy each time, with a note of which copy it came from. Only the changed parts are written. Nothing is overwritten, so you can always go back.", act: "II", name: "Revisions", hook: "How every version is kept.",
		kicker: "II · THE CHANGE · VERSIONS", title: "CHANGE ONE. KEEP BOTH.",
		dek: "An edit never overwrites. It makes a new commit that names its parent, and a branch moves to it only if that parent is still its newest.",
		metaTitle: "Graph Revisions and Audits in SQLite", description: "Publish immutable graph revisions to a SQLite repository, refuse writers who began too early, audit the history to its start and open any version.",
		question: "How does Knotrail store history?",
		answer: "As commits in one SQLite file. Each names the commit before it and shares every part that did not change. A branch is a name for the newest commit of a line. To publish, you say which commit you began from. If the branch has moved since, the write is refused. An audit goes back to the first commit, builds each graph again and makes each change again. An old version needs no restoring: name its commit in any command.",
		sources: ["docs/ordered2.md: edits, branches and merges", "docs/cli.md: what a commit proves", "cli/tests/lifecycle.rs: fresh processes"],
	},
	{
		slug: "/branches", plain: "Try an idea on a separate line of history without touching the original, then combine the two.", act: "II", name: "Branches", hook: "Try a change without touching the original.",
		kicker: "II · THE CHANGE · BRANCHES", title: "HISTORY THAT FORKS",
		dek: "A new version writes only what changed. So a second line of versions costs next to nothing, and two lines can be compared and merged.",
		metaTitle: "ordered2: Branching and Merging Graph Storage", description: "How Knotrail stores graphs: incremental commits, branches, merges, diffs and edge IDs that survive a move. The format on disk is still experimental.",
		question: "What is ordered2?",
		answer: "It is how Knotrail stores graphs, and since v0.9 the only way. A commit writes only the parts of the graph that changed and shares the rest with earlier commits. That makes small revisions cheap on large graphs, and it allows branches, merges, structural diffs, typed properties and edge IDs that survive a move. The format on disk is experimental and may change between releases, so keep backups of important work.",
		sources: ["docs/ordered2.md: design, measurements and open questions", "examples/branches.rs: branch, merge, compact, restore", "tests/ordered2.rs: 160 random edit batches"],
	},
	{
		slug: "/execution", plain: "When one number changes, only the results that depend on it are worked out again. Everything else is left alone.", act: "II", name: "Execution", hook: "How only the affected parts are redone.",
		kicker: "II · THE CHANGE · COMPUTE", title: "RUN ONLY WHAT MOVED",
		dek: "A graph of operations is also a map of consequences. Change one weight and the engine follows it forward, runs what it can reach and leaves the rest alone.",
		metaTitle: "Incremental Computation over a Versioned Graph", description: "Knotrail's compute engine runs your operations over a graph, recomputes only what a change can affect and resumes after a restart.",
		question: "How does Knotrail decide what to run again?",
		answer: "Every result has a cause: a digest of the operation, its place in the graph, its ordered uses and the cause of every input. A result is reused only while its cause is unchanged. When a weight, an observation or a result changes, everything downstream is marked, and evaluation works back from the results you asked for. You supply the operations. Knotrail never interprets a label or a value.",
		sources: ["docs/compute.md: causes, time and evidence", "examples/incremental.rs: the power grid", "tests/compute.rs: warm results equal cold ones"],
	},
	{
		slug: "/equivalence", plain: "Two sums can give the same answer today and different answers tomorrow. So Knotrail does not trust a swap just because they match once. It keeps the test, and you can take the swap back.", act: "II", name: "Equivalence", hook: "Why the same answer isn't always enough.",
		kicker: "II · THE CHANGE · SUBSTITUTION", title: "EQUAL IS NOT THE SAME",
		dek: "Two formulas can agree today and part company on the next edit. The rule that runs through Knotrail is that one matching answer proves very little.",
		metaTitle: "Equal Outputs Are Not Equivalent Computation", description: "Why matching results do not make two computations interchangeable, shown with a one-cell spreadsheet and two candidate formulas.",
		question: "If two computations give the same answer, can one replace the other?",
		answer: "Not on that evidence alone. A1 + A1 and A1 agree when A1 is zero, and disagree for every other number. The same is true of larger graphs: runs with equal outputs can differ on the next input, because they hold different state. So Knotrail never treats equal values as permission to reuse a result. The application has to say when values are safe to compare by content.",
		sources: ["docs/substitution.md: replacing part of a graph", "examples/substitute.rs: a swap that is taken back", "docs/compute.md: causes"],
	},
	{
		slug: "/measurements", plain: "How long things take, measured on a real computer. Saving one small change is quick, also in a very large graph. Opening a long calculation can be slow, and the tables show when.", act: "III", name: "Measurements", hook: "How fast it is.",
		kicker: "III · THE EVIDENCE · COSTS", title: "WHAT IT COSTS",
		dek: "Every table here is read from the project's own guides. The machine was shared, some targets were missed, and both facts are kept beside the numbers.",
		metaTitle: "Knotrail Benchmarks: Revisions, Walks and Storage", description: "Measured costs for Knotrail revisions, walks, incremental runs and saved sessions up to 100 million nodes, with the machine, the method and the missed targets.",
		question: "How fast is Knotrail?",
		answer: "A one-edge revision of a million-node graph takes about 0.12 milliseconds without a device flush, or 4.6 with one, and at 100 million nodes hardly more. Changing one connection in a computation of a million operations took 0.081 milliseconds. The first run does everything and takes seconds. Opening a long saved session is slower than in v0.8.0 unless you limit how much of its results is kept. Limits on memory make long runs smaller, and some corrections much slower. These are measurements on a shared macOS arm64 machine.",
		sources: ["docs/ordered2.md: measurements", "docs/performance.md: changes, memory and saved sessions", "docs/compute.md: evidence"],
	},
	{
		slug: "/conformance", plain: "How we check that Knotrail does what it says. Most of the tests hand it something broken and make sure it says no.", act: "III", name: "Conformance", hook: "How it is tested.",
		kicker: "III · THE EVIDENCE · CONTROLS", title: "KNOWN BY ITS REFUSALS",
		dek: "A format is trusted for what it accepts. It is tested by what it turns away: a changed byte, a branch that has moved, a forged index, one visit too many.",
		metaTitle: "Knotrail Conformance: Fixtures, Tests and Refusals", description: "The pinned Knotrail fixture, the controls that run against it, and the damaged, stale and oversized inputs a compatible reader must refuse.",
		question: "How do I check a compatible reader?",
		answer: "Start with the grid that knotrail demo makes: 12 nodes, 16 uses and one commit, the same on every machine. A reader must keep both slots from node 1 to node 4 and the third to node 5. Then try the refusals: cut and changed objects, maps that do not follow from each other, lost names, unknown formats. Passing a structural check says nothing about whether an application's operations are valid. That needs its own test.",
		sources: ["docs/conformance.md: obligations and controls", "scripts/check.sh: the whole matrix", "This site's own replay of the recorded CLI commands"],
	},
	{
		slug: "/record", plain: "An honest list of what you can use today, what may still change and what has not been tested.", act: "III", name: "The Record", hook: "What works today, and what doesn't yet.",
		kicker: "III · THE EVIDENCE · STATUS", title: "THE RECORD",
		dek: "Knotrail is an engineering preview. This page separates what you can use, what may still change and what nobody has shown yet.",
		metaTitle: "Knotrail Status, Roadmap and Open Questions", description: "What Knotrail supports, what may still change, the gate each release must pass and the questions still open.",
		question: "Is Knotrail ready for production?",
		answer: "It is an engineering preview. The graph engine, incremental computation, saved sessions, checkpoints and recovery are available. The API is pre-1.0 and the format on disk is experimental, so either may change between releases. Keep backups of important work. Recovery after a killed process is tested. A loss of power was only simulated. There is no server, no distributed execution and no protection against an untrusted SQLite file.",
		sources: ["roadmap.md: goals and acceptance tests", "docs/ordered2.md: what faults do, and what is still open", "CHANGELOG.md: release history"],
	},
];

export function chapter(slug: string): Chapter {
	const c = CHAPTERS.find((x) => x.slug === slug);
	if (!c) throw new Error(`No chapter at ${slug}`);
	return c;
}
