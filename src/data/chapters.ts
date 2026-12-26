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
		kicker: "I · THE GRAPH · ORDERED1", title: "EVERY USE HAS A PLACE",
		dek: "Three ideas carry the whole model: a thing that occurs, a value with a meaning, and a directed use that joins one slot to one destination.",
		metaTitle: "The Graph Model: Occurrences, Uses and Order", description: "How Knotrail models computation: scoped occurrences, typed values and directed uses, walked in a fixed order by a visitor with no dependencies.",
		question: "What is a directed use?",
		answer: "A use is one connection from one slot of one node to a destination. In the ordered1 profile it has a role, an output port, a weight and an origin. Its place in the row is part of what it means, so Knotrail never sorts or merges uses. To name one precisely you need the revision's root, the owner's ID and the slot. The application decides what the labels and roles mean.",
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
		slug: "/bytes", plain: "A graph is saved in a single file. The file has a fingerprint, so if even one character of it changes, you can tell.", act: "I", name: "The Bytes", hook: "How a graph is saved in a file.",
		kicker: "I · THE GRAPH · THE SNAPSHOT FORMAT", title: "A GRAPH YOU CAN MEASURE",
		dek: "A snapshot is one file with one hash. Its length follows from two counts, its sections sit where arithmetic says they do, and nothing in it is optional.",
		metaTitle: "The Knotrail Snapshot Format, Byte by Byte", description: "The ordered1 snapshot layout: header, IDs, offsets, forward and inverse pairs, records. The size is 76 + 68N + 64E bytes, pinned by SHA-256.",
		question: "What is inside a Knotrail snapshot?",
		answer: "A header with the counts and the parent's root, the node IDs in rising order, three offset arrays, the forward connections, the inverse connections, and one fixed-size record for every node and use. The file is exactly 76 + 68N + 64E bytes long. Its root is the SHA-256 of all of them. A reader checks the length, every offset, every target and the whole inverse index before it returns anything.",
		sources: ["docs/storage-format.md: snapshot and journal layout", "docs/conformance.md: the pinned fixture", "tests/storage.rs: truncated and resealed files"],
	},
	{
		slug: "/revisions", plain: "It works like saving a new copy each time, with a note of which copy it came from. Nothing is overwritten, so you can always go back.", act: "II", name: "Revisions", hook: "How every version is kept.",
		kicker: "II · THE CHANGE · THE SUPPORTED JOURNAL", title: "CHANGE ONE. KEEP BOTH.",
		dek: "An edit never overwrites. It makes a new snapshot that names its parent, and the journal accepts it only if that parent is still the latest.",
		metaTitle: "Graph Revisions, Audits and Restore in SQLite", description: "Publish immutable graph revisions to a private SQLite journal, refuse stale writers, audit the chain to genesis and restore any revision exactly.",
		question: "How does Knotrail store history?",
		answer: "As a chain of complete snapshots in a private SQLite file. Each snapshot carries the root of the one before it. To publish, you name the head you expect. If someone else published first, the write is refused as stale. An audit walks the chain back to the first revision and checks every byte. A restore copies one revision out unchanged and leaves the head where it was.",
		sources: ["docs/transactions-and-revisions.md: the contract", "docs/cli.md: change one connection", "cli/tests/lifecycle.rs: fresh processes"],
	},
	{
		slug: "/branches", plain: "Try an idea on a separate line of history without touching the original, then combine the two. This part is an experiment and is not ready for data you need to keep.", act: "II", name: "Branches", hook: "Try a change without touching the original.",
		kicker: "II · THE CHANGE · EXPERIMENTAL · ORDERED2", title: "HISTORY THAT FORKS",
		dek: "The supported journal writes the whole graph each time. The experimental one writes only what moved, so a graph can branch, compare and merge.",
		metaTitle: "ordered2: Branching and Merging Graph Storage", description: "Knotrail's experimental ordered2 storage: incremental commits, branches, merges, diffs and stable edge identities. The bytes will change.",
		question: "What is ordered2?",
		answer: "It is Knotrail's experimental storage. A commit writes only the parts of the graph that changed and shares the rest with earlier commits. That makes small revisions cheap on large graphs, and it allows branches, merges, structural diffs, typed properties and edge IDs that survive a move. It is off by default. Its bytes will change, so it should not hold data that must survive an upgrade.",
		sources: ["docs/ordered2.md: design, measurements and open questions", "examples/branches.rs: branch, merge, compact, restore", "tests/ordered2.rs: 160 random edit batches"],
	},
	{
		slug: "/execution", plain: "When one number changes, only the results that depend on it are worked out again. Everything else is left alone. This part is still an experiment.", act: "II", name: "Execution", hook: "How only the affected parts are redone.",
		kicker: "II · THE CHANGE · EXPERIMENTAL · COMPUTE", title: "RUN ONLY WHAT MOVED",
		dek: "A graph of operations is also a map of consequences. Change one weight and the engine follows it forward, runs what it can reach and leaves the rest alone.",
		metaTitle: "Incremental Computation over a Versioned Graph", description: "Knotrail's experimental compute engine runs your operations over a graph, recomputes only what a change can affect and resumes after a restart.",
		question: "How does Knotrail decide what to run again?",
		answer: "Every result has a cause: a digest of the operation, its place in the graph, its ordered uses and the cause of every input. A result is reused only while its cause is unchanged. When a weight, an observation or a result changes, everything downstream is marked, and evaluation works back from the results you asked for. You supply the operations. Knotrail never interprets a label or a value.",
		sources: ["docs/compute.md: causes, time and evidence", "examples/incremental.rs: the power grid", "tests/compute.rs: warm results equal cold ones"],
	},
	{
		slug: "/equivalence", plain: "Two sums can give the same answer today and different answers tomorrow. So Knotrail does not trust a swap just because they match once. It keeps the test, and you can take the swap back.", act: "II", name: "Equivalence", hook: "Why the same answer isn't always enough.",
		kicker: "II · THE CHANGE · EXPERIMENTAL · SUBSTITUTION", title: "EQUAL IS NOT THE SAME",
		dek: "Two formulas can agree today and part company on the next edit. The rule that runs through Knotrail is that one matching answer proves very little.",
		metaTitle: "Equal Outputs Are Not Equivalent Computation", description: "Why matching results do not make two computations interchangeable, shown with a one-cell spreadsheet and two candidate formulas.",
		question: "If two computations give the same answer, can one replace the other?",
		answer: "Not on that evidence alone. A1 + A1 and A1 agree when A1 is zero, and disagree for every other number. The same is true of larger graphs: runs with equal outputs can differ on the next input, because they hold different state. So Knotrail never treats equal values as permission to reuse a result. The application has to say when values are safe to compare by content.",
		sources: ["docs/substitution.md: replacing part of a graph", "examples/substitute.rs: a swap that is taken back", "docs/compute.md: causes"],
	},
	{
		slug: "/measurements", plain: "How long things take, measured on a real computer. Small graphs are quick. Saving a new version of a very large one takes longer, and the tables show by how much.", act: "III", name: "Measurements", hook: "How fast it is.",
		kicker: "III · THE EVIDENCE · COSTS", title: "WHAT IT COSTS",
		dek: "Every table here is read from the project's own guides. The machine was shared, some targets were missed, and both facts are kept beside the numbers.",
		metaTitle: "Knotrail Benchmarks: Revisions, Walks and Storage", description: "Measured costs for Knotrail snapshots, revisions and walks from 1,000 to 100 million nodes, with the machine, the method and the missed targets.",
		question: "How fast is Knotrail?",
		answer: "It depends on which storage you use. The supported journal rewrites the graph on every revision, so its cost grows with the graph: about 80 milliseconds at 100,000 nodes and 695 at a million. The experimental ordered2 storage writes only the change, and a one-edge revision of a million-node graph takes about 0.12 milliseconds without a device flush, or 4.6 with one. These are medians on a shared macOS arm64 machine.",
		sources: ["docs/performance.md: the ordered1 grid", "docs/ordered2.md: measurements", "docs/compute.md: evidence"],
	},
	{
		slug: "/conformance", plain: "How we check that Knotrail does what it says. Most of the tests hand it something broken and make sure it says no.", act: "III", name: "Conformance", hook: "How it is tested.",
		kicker: "III · THE EVIDENCE · CONTROLS", title: "KNOWN BY ITS REFUSALS",
		dek: "A format is trusted for what it accepts. It is tested by what it turns away: a cut file, a stale parent, a forged index, one visit too many.",
		metaTitle: "Knotrail Conformance: Fixtures, Tests and Refusals", description: "The pinned Knotrail fixture, the controls that run against it, and the damaged, stale and oversized inputs a compatible reader must refuse.",
		question: "How do I check a compatible reader?",
		answer: "Start with the pinned grid: 12 nodes, 16 uses, 1,916 bytes and one published SHA-256. A reader must keep both slots from node 1 to node 4 and the third to node 5. Then try the refusals: truncated files, invalid indexes with a corrected hash, stale parents and unknown profiles. Passing a structural check says nothing about whether an application's operations are valid. That needs its own test.",
		sources: ["docs/conformance.md: obligations and controls", "scripts/check.sh: the whole matrix", "This site's own replay of 43 CLI commands"],
	},
	{
		slug: "/record", plain: "An honest list of what you can use today, what is still an experiment and what has not been tested.", act: "III", name: "The Record", hook: "What works today, and what doesn't yet.",
		kicker: "III · THE EVIDENCE · STATUS", title: "THE RECORD",
		dek: "Knotrail is an engineering preview. This page separates what is supported, what is experimental and what nobody has shown yet.",
		metaTitle: "Knotrail Status, Roadmap and Open Questions", description: "What Knotrail supports, which features are experimental, the gate each release must pass and the questions still open.",
		question: "Is Knotrail ready for production?",
		answer: "Not yet. Knotrail is an engineering preview, and its API and stored bytes can change. Ordered traversal, ordered1 snapshots and the linear journal are the supported part. Branching storage, incremental execution and graphs that wait are experimental and off by default. Recovery after a stopped process is tested. Power loss is not. There is no server, no distributed execution and no protection against an untrusted SQLite file.",
		sources: ["roadmap.md: releases and acceptance tests", "docs/ordered2.md: before this can replace ordered1", "CHANGELOG.md: release history"],
	},
];

export function chapter(slug: string): Chapter {
	const c = CHAPTERS.find((x) => x.slug === slug);
	if (!c) throw new Error(`No chapter at ${slug}`);
	return c;
}
