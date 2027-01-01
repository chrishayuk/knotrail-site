import { citationMeta, type CitationRecord } from "@chrishayuk/hause/cite";
import type { ProvenanceEvent } from "@chrishayuk/hause/components/forms/Provenance";
import { buildIdentifiers } from "./build";
import { chapter } from "./chapters";
import { LATER, PIN, REPO } from "./docs";
import { VERSION } from "./version";

/** Publication records. No DOI is listed because none is registered. */
export const SITE = "https://knotrail.org";
const AUTHORS = ["Chris Hay"];
/** First published at these URLs. A later change sets a revision date instead. */
const PUBLISHED = "2026-12-25";

export const SOFTWARE: CitationRecord = {
	title: "Knotrail",
	authors: AUTHORS,
	published: "2026-12-26",
	version: VERSION,
	url: `${REPO}/releases/tag/v${VERSION}`,
	publisher: "Knotrail",
	kind: "software",
	license: "Apache-2.0",
	abstract: "An embedded computational graph engine in Rust. Ordered uses, versioned storage with branches and merges, incremental execution, and calculations that are saved, continued and corrected.",
	about: ["computational graphs", "graph storage", "incremental computation"],
	identifiers: [
		{ label: "crate", value: `knotrail ${VERSION}`, href: `https://crates.io/crates/knotrail/${VERSION}` },
		{ label: "guides quoted from", value: PIN.slice(0, 12), href: `${REPO}/commit/${PIN}` },
		...(LATER.commit ? [{ label: "corrected guides from", value: LATER.commit.slice(0, 12), href: `${REPO}/commit/${LATER.commit}` }] : []),
		...buildIdentifiers(),
	],
};

export const HISTORY: ProvenanceEvent[] = [
	{ date: "2027-01-01", text: "v0.11.0. An experiment, off unless you ask for it: a stored graph in fewer bytes, with every identity unchanged. One graph of 40 million nodes took 5.36 GB and not 15.4, and 1.92 GB without its two indexes, which can be built again. Graphs of large blocks of bytes gain little. A program without the feature refuses such a file, and damage in it can take more with it, so keep a backup. For everybody, the first commit takes less memory, and changing one connection of a node with very many is quicker. An edit no longer checks index entries that it leaves alone. Other files stay as they are, and files of v0.10 open without a step." },
	{ date: "2027-01-01", text: "v0.10.3. A way to read all or much of a stored graph once, in order, without keeping it. Graph::visit gives each node with its connections. On a graph of a million nodes it took between a quarter and a third of the instructions of asking for each one. If something is damaged, it ends there with an error, so what it gave is complete only if it ends without one. Nothing else in the engine has changed. Files stay as they are, and files of v0.10.2 open without a step." },
	{ date: "2026-12-30", text: "v0.10.2. A repair for files in which a result was found to be wrong. In v0.10.0 and v0.10.1 a calculation in doubt could share its results when it was first saved, and another one could learn wrong graphs from them without a word. That is repaired. The upgrade alone does not mend what was learned wrongly: that needs the steps in the guide. After something was found to be wrong, a save can now be refused, because older versions may have left results that can be wrong and can be the only copy. Nothing is written then, and you say when they can go. So copy each file and its packs before you upgrade. Checkpoints in long runs take less work. The format of the files has not changed. If nothing was found to be wrong in a file, the fault cannot have hit it." },
	{ date: "2026-12-29", text: "v0.10.1. A repair. In v0.10.0 a calculation that learns could learn wrong graphs without a word. That needs three things together: a limit on the results that are held, called held_ticks, steps that choose what they read, and a correction further back than what is held. By default the limit is not set, and then nothing was wrong. Upgrade if you set it, and look at what was learned with it: an audit does not notice such graphs. Nothing else in the engine has changed, and files stay as they are." },
	{ date: "2026-12-29", text: "v0.10.0. A long run needs much less memory if you set limits on what a session holds. Nothing is limited unless you ask, and no answer depends on it. Memory still grows with the ticks. With limits, a session that learned opened more slowly, and a correction far back cost more. What was learned from a result that is later found wrong stays in doubt until it is learned again, also after a restart. Two faults of v0.9.0 are fixed: a save that could leave out commits, and one running session saved into two copies of a file. Files of v0.9.0 open, and v0.9.0 opens files of this version. The first save to an old file checks the whole file once. Some calls in the library changed. The API and the format on disk may still change before 1.0." },
	{ date: "2026-12-28", text: "v0.9.0. A running calculation can have a history, survive a restart, and have its past corrected. One file holds a graph, its versions and its saved sessions. New: checkpoints that were worked out twice before they count, a limit on saved results, commands for branches and old versions, an audit of the whole file, and damage that is refused by name. Gone: the .ktr files, the histories made of them, and Archive. A program converts graphs, histories and repositories of earlier versions. Sessions and archives saved by v0.8 are not converted. Without a limit on saved results, long sessions open and save more slowly than in v0.8.0 and take larger files. Many small commits cost more until they are packed. A call in the library recovers a file that is only out of order. The API and the format on disk may still change before 1.0." },
	{ date: "2026-12-27", text: "v0.8.0. A smaller engine with one way to do each thing, and storage that was tested against failure. Code written for v0.7 needs changes, and the guide to the API of v0.8 shows them side by side. Upgrade if you use a repository or an archive: several faults that are fixed here could lose data. Files that v0.7.7 wrote go on without conversion, except packs of a repository that was opened through a file: URI. New: the command line tool reads experimental repositories, Knotrail can be used from Python, and a published replacement can be asked again after later edits." },
	{ date: "2026-12-27", text: "v0.7.8. The fixes to storage of v0.8.0 for code that still uses the API of v0.7.7. Upgrade if you use a repository or an archive and cannot move to v0.8.0 yet." },
	{ date: "2026-12-27", text: "v0.7.7. A review of the whole engine found mistakes in the experimental parts, and this fixes them. Upgrade if you stop early where answers stay the same, publish or compact experimental graphs, or save into an archive that is full. New pieces keep both directions of a graph, its labels and its names in step. Files move between v0.7.6 and v0.7.7 both ways. The supported files are unchanged. The five settled pieces are now promised for every 0.7 release, not every 0.x." },
	{ date: "2026-12-26", text: "v0.7.6. If a changed step still gives the same answer, Knotrail can stop there and leave everything after it alone. You choose when to use this. Experimental. The supported files and API are unchanged." },
	{ date: "2026-12-26", text: "v0.7.5. Limits can now cover the start too: setting up a running graph, or picking up a saved one. Experimental. The supported files and API are unchanged." },
	{ date: "2026-12-26", text: "v0.7.4. A program can stop a run that uses too much memory, with everything undone. Keeping track of many answers that rest on something missing takes far less memory. Experimental. The supported files and API are unchanged." },
	{ date: "2026-12-26", text: "v0.7.3. See how much a save of a running graph wrote, and set a limit on it. A save that would go over is refused, and the file stays as it was. Experimental. The supported files and API are unchanged." },
	{ date: "2026-12-26", text: "v0.7.2. Five building blocks for programs that keep their own graph are settled: code that uses them will keep working in every 0.x release. The supported files and API are unchanged." },
	{ date: "2026-12-26", text: "v0.7.1. Ask what if on a graph that changes itself, and swap how one step is carried out without redoing the rest. Experimental. The supported files and API are unchanged." },
	{ date: "2026-12-26", text: "v0.7.0. Correct an early step without running everything after it again. Ask what if on a running graph, see every difference and take it back. Results stay when a step never looked at what changed. All experimental. The supported files and API are unchanged." },
	{ date: "2026-12-26", text: "v0.6.1. The Mac app can be downloaded. In experimental runs, a step can depend on nothing being there, and wakes up when something appears. The supported files and API are unchanged." },
	{ date: "2026-12-26", text: "v0.6.0. Experimental runs need less than half the memory to get started, and stop at the first step that fails. One experimental interface changes. The supported files and API are unchanged." },
	{ date: "2026-12-26", text: "v0.5.4. Large experimental runs stop sooner when you ask them to. The supported files and API are unchanged." },
	{ date: "2026-12-26", text: "v0.5.3. Walks through a graph in the experimental format are fast again on a real graph. v0.5.2 had made them 14 to 22% slower there. The supported files and API are unchanged." },
	{ date: "2026-12-26", text: "v0.5.2. Copy a saved history into the experimental format that stores only changes, with every version checked on the way. That format is now described byte by byte and read by a second program. Experimental runs take about 30% less time. The supported files and API are unchanged." },
	{ date: "2026-12-26", text: "v0.5.1. Try another plan on a running graph and see what would change before you save anything, from the command line or the Mac app. Limits now count more of the work. Experimental. The supported files and API are unchanged." },
	{ date: "2026-12-26", text: "v0.5.0. Swap part of a graph for something simpler, keep the evidence and take it back later without losing newer work. All experimental. The supported files and API are unchanged." },
	{ date: "2026-12-26", text: "v0.4.2. The Mac app can run live graphs, and saving a long run no longer slows down as it grows. Saved runs move to a new layout that earlier versions cannot open. All experimental. The supported files and API are unchanged." },
	{ date: "2026-12-26", text: "v0.4.1. Four more pieces for programs that keep their own graph, and a guide to using them. All experimental. Nothing that was there before changes." },
	{ date: "2026-12-26", text: "v0.4.0. Limits on how much work a change may do, results kept when only the reason behind them changed, and faster ways to look up connections. All experimental. The supported files and API are unchanged." },
	{ date: "2026-12-26", text: "v0.3.1. Pages written by knotrail view draw their icons at the right size in Chrome. Nothing else changes." },
	{ date: "2026-12-26", text: "v0.3.0. Experimental graphs that wait for what is missing and change themselves, with knotrail live to try them. The supported files and API are unchanged." },
	{ date: "2026-12-25", text: "v0.2.1. Forty-one operation guides and a guided tour in Workbench. The Rust API and file formats are unchanged. Released on GitHub." },
	{ date: "2026-12-25", text: "v0.2.0. First version on crates.io, with faster hashing and experimental ordered2 storage and incremental execution." },
	{ date: "2026-12-25", text: "v0.1.0. First public engineering preview: ordered traversal, snapshots, the journal, the CLI and Workbench." },
];

export function record(slug: string): CitationRecord {
	const c = chapter(slug);
	return {
		title: c.name, authors: AUTHORS, published: PUBLISHED, version: VERSION, url: SITE + slug, publisher: "Knotrail", kind: "page",
		abstract: c.description, partOf: { title: "Knotrail", url: SOFTWARE.url, version: VERSION }, identifiers: buildIdentifiers(),
	};
}
export const citeMeta = (slug: string) => citationMeta(record(slug));
