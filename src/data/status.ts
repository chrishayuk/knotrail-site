import { VERSION } from "./version";

/** What can be used, and what may still change. The words are the project's own decision. */
export type Standing = { area: string; standing: "Available" | "Experimental" | "Pre-1.0, subject to change"; detail: string };
export const STATUS: Standing[] = [
	{ area: "Graph engine", standing: "Available", detail: "Ordered graphs, bounded queries, commits, branches, merges and comparing versions. Order, duplicates and early errors are tested over every small wiring." },
	{ area: "Incremental computation", standing: "Available", detail: "Work out only what a change reaches, wait for what is missing, and stop at a limit. After random changes, every result equals that of a run from nothing." },
	{ area: "Persistent sessions", standing: "Available", detail: "Save a running calculation in the same file as its graph, open it again, go on, and correct what was said before. A long run can be given limits on memory. A process that is killed while it saves loses nothing that was saved." },
	{ area: "Checkpoints and recovery", standing: "Available", detail: "Go on from a point that was worked out twice. If a graph learned from a result that was found wrong, it stays in doubt until it has learned again. Check a whole file, back it up, and save what is whole from a damaged one." },
	{ area: "On-disk format", standing: "Experimental", detail: "The bytes may change between releases. A converter comes with a change where one is possible, and this site says where it is not." },
	{ area: "API compatibility", standing: "Pre-1.0, subject to change", detail: `A 0.x release can ask you to change your code. This is ${VERSION}.` },
];

/** For the pages about storage and about moving to a new version, word for word. */
export const STABILITY = { title: "Storage format stability", text: "Knotrail is pre-1.0. The on-disk format may change between releases. Keep backups of important work and consult the migration guide before upgrading." };
