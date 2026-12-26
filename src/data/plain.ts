/** What each guide is about, for someone deciding whether to read it. The guide itself is never edited. */
export const PLAIN: Record<string, { text: string; easier?: [href: string, label: string] }> = {
	"overview": { text: "A list of all the guides, and the rules the project sticks to.", easier: ["/how-it-works", "How it works"] },
	"getting-started": { text: "Install Knotrail, ask a graph a few questions, then use it in a small Rust program.", easier: ["/get-started", "The three-step version"] },
	"cli": { text: "Every command, including the new experimental ones for a graph that waits.", easier: ["/commands", "The commands in plain words"] },
	"workbench": { text: "How to build the Mac app and find your way around it.", easier: ["/workbench", "Pictures and videos of the app"] },
	"architecture": { text: "How a graph is described, and which jobs belong to Knotrail and which to your program.", easier: ["/graph", "How connections are stored"] },
	"adopting": { text: "Already have your own graph? See which pieces of Knotrail you can use on their own." },
	"query-planning": { text: "The questions you can ask a graph, how to write them, and what is not supported.", easier: ["/query", "Asking a question"] },
	"storage-format": { text: "What is in a Knotrail file, byte by byte. For people writing their own reader.", easier: ["/file-format", "The file format in pictures"] },
	"transactions-and-revisions": { text: "How versions are saved safely, and what is checked when you read one back.", easier: ["/revisions", "How versions are kept"] },
	"ordered2": { text: "A new file format being tried out. It saves only what changed. Don't rely on it yet.", easier: ["/branches", "Branches and merges"] },
	"compute": { text: "The experimental part: redo only what a change affects, wait for what is missing, limit the work, and let the graph change itself.", easier: ["/execution", "How it knows what to redo"] },
	"substitution": { text: "The experimental way to swap part of a graph for something simpler, keep the test results, and take it back if you were wrong.", easier: ["/demos#swap", "Press through an example"] },
	"performance": { text: "How long things take, from a thousand parts to a million, and how that was measured.", easier: ["/measurements", "How fast is it?"] },
	"conformance": { text: "The tests that check Knotrail keeps its promises, and where to find each one." },
	"roadmap": { text: "What is planned, what works already, and what is still open. There are no dates.", easier: ["/record", "What works today"] },
	"changelog": { text: "What changed in each version." },
};
