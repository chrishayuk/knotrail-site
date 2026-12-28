import type { Metadata } from "next";
import Link from "next/link";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { FileMap, Fingerprint, type Part } from "@/components/FileMap";
import { Terms } from "@/components/Plain";
import { Stability } from "@/components/Stability";
import { MIGRATED } from "@/data/migrate";
import { ADDED, bytes, FIRST, piece, SECOND, VALUE } from "@/data/stored";

export const metadata: Metadata = { title: "The Knotrail File Format", description: "What is inside a Knotrail repository, in plain words and pictures: small pieces named by what they hold, every version of the graph, and the calculations that run on it.", alternates: { canonical: "/file-format" } };

const n0 = (n: number) => n.toLocaleString("en-GB");
const chunk = (map: string) => piece(FIRST, "T", map);
const PARTS: Part[] = [
	{ name: "Version", bytes: piece(FIRST, "C").bytes, says: "Says which graph this version is, how it came about and which version came before. Knotrail calls it a commit.", real: "the first one, so none came before" },
	{ name: "Graph", bytes: piece(FIRST, "S").bytes, says: "Names the four lists below. Two versions with the same graph share this piece.", real: "four fingerprints" },
	{ name: "Changes", bytes: piece(FIRST, "X").bytes, says: "What was done to get here, so it can be done again and checked.", real: `${chunk("N").entries} things and ${chunk("F").entries} wires were added` },
	{ name: "Things", bytes: chunk("N").bytes, says: "The name of every thing in the graph, and what it holds.", real: `${chunk("N").entries} things, the first is Generator 1 with the value 120` },
	{ name: "Wires out", bytes: chunk("F").bytes, says: "Where each thing's wires go, in order, and how strong each one is.", real: `${chunk("F").entries} wires, 1 goes to 4, 4 and 5` },
	{ name: "Wires in", bytes: chunk("R").bytes, says: "The same wires the other way round, so you can also ask what feeds something.", real: "4 is fed by 1, 1 and 3" },
	{ name: "Wire numbers", bytes: chunk("E").bytes, says: "Every wire has a number of its own, and keeps it when it moves. This list finds a wire by its number.", real: `${chunk("E").entries} wires` },
];
const ROW = "hause-grid items-center gap-y-10 py-20 sm:py-28 border-t";
const LINE = { borderColor: "var(--color-mist)" };
const NAMES: Record<string, string> = { C: "version", S: "graph", X: "changes", N: "things", F: "wires out", R: "wires in", E: "wire numbers" };
const added = new Set(ADDED.map((p) => p.pin));

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-8 sm:pt-14 pb-12">
				<h1 className="col-span-12 voice-editorial text-5xl sm:text-7xl leading-none">One file for all of it.</h1>
				<p className="col-span-12 md:col-span-8 voice-system text-lg sm:text-xl opacity-85">Every version of a graph, its branches and the calculations that run on it are in one file, called a repository. Inside are small pieces. These are the {FIRST.length} that a real one has after its first version. Press one.</p>
			</header>
			<section className="hause-grid pb-20 sm:pb-28" aria-label="Inside the file"><div className="col-span-12"><FileMap parts={PARTS} /></div></section>
			<section className={ROW} style={LINE}>
				<div className="col-span-12 lg:col-span-5"><h2 className="voice-editorial text-4xl sm:text-6xl leading-none">A piece is named by what it holds.</h2><p className="voice-system text-lg opacity-85 mt-6">Its name is a fingerprint of its bytes. Change one number and the name no longer fits. So Knotrail notices a damaged piece as soon as it reads it, and never takes one for another.</p></div>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 min-w-0"><Fingerprint hex={VALUE.hex} at={VALUE.at} root={VALUE.pin} /></div>
			</section>
			<section id="migrate" className={ROW} style={LINE}>
				<div className="col-span-12 lg:col-span-5"><h2 className="voice-editorial text-4xl sm:text-6xl leading-none">Only the change is saved.</h2><p className="voice-system text-lg opacity-85 mt-6">Move one wire, and the new version needs {ADDED.length} new pieces. It shares the others with the version before. The graph here is tiny. A list of a large graph is cut into many pieces, and a change writes the few that it touches.</p></div>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 min-w-0">
					<ul className="grid grid-cols-2 sm:grid-cols-3 gap-2" aria-label={`${SECOND.length} pieces after the change, ${ADDED.length} of them new`}>
						{SECOND.map((p) => <li key={p.pin} className="border p-3" style={{ borderColor: added.has(p.pin) ? "var(--color-accent)" : "var(--color-mist)", background: added.has(p.pin) ? "color-mix(in srgb, var(--color-accent) 18%, var(--bg))" : undefined }}><span className="voice-system text-base block">{NAMES[p.map ?? p.kind]}</span><span className="voice-evidence text-xs opacity-75">{added.has(p.pin) ? "new · " : ""}{n0(p.bytes)} bytes</span></li>)}
					</ul>
					<p className="voice-system text-base opacity-75 mt-5">First version: {n0(bytes(FIRST))} bytes. Second version: {n0(bytes(ADDED))} more.</p>
					<div className="mt-12">
						{([["Every version complete, as v0.8 saved it", MIGRATED.before], ["Only the changes", MIGRATED.after]] as const).map(([name, mb], i) => (
							<div key={name} className={i ? "mt-8" : ""}>
								<p className="flex justify-between items-baseline gap-4"><span className="voice-system text-lg">{name}</span><span className="voice-editorial text-4xl whitespace-nowrap">{mb} MB</span></p>
								<div className="h-12 mt-3" style={{ width: `${(Number(mb) / MIGRATED.before) * 100}%`, background: i ? "var(--color-accent)" : "var(--color-mist)" }} />
							</div>
						))}
						<p className="voice-system text-base opacity-75 mt-6">{MIGRATED.revisions} versions of a graph with {MIGRATED.nodes} things and {MIGRATED.wires} wires, one wire changed each time. Measured for v0.5.2. Bars drawn to scale.</p>
					</div>
				</div>
			</section>
			<section className={ROW} style={LINE}>
				<h2 className="col-span-12 lg:col-span-5 voice-editorial text-4xl sm:text-6xl leading-none">What lies on your disk.</h2>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6"><Terms items={[[".db", "The repository. It is a SQLite file, and Knotrail decides what goes into it. Don't edit it with other tools."], [".pack", "Older pieces, gathered into a file beside it. Large repositories have them. They belong together: copy or move them only together."], ["-wal, -shm", "What SQLite wrote last, while the repository is open or if a program was stopped. Never delete them by hand."], [".html", "A copy to look at in your browser. Knotrail can't read this one back."]]} /><p className="voice-system text-base leading-relaxed opacity-80 mt-8">To copy a repository, let Knotrail make a <Link href="/recovery#backup" className="border-b" style={{ borderColor: "var(--color-accent)" }}>backup</Link>. It takes everything that belongs together, and an interrupted one never looks like a finished one.</p></div>
			</section>
			<section id="size" className={ROW} style={LINE}>
				<div className="col-span-12 lg:col-span-5"><h2 className="voice-editorial text-4xl sm:text-6xl leading-none">Say how much to keep.</h2><p className="voice-system text-lg opacity-85 mt-6">A saved calculation also keeps what it worked out. Without a limit that takes a lot of room, and more than it did in v0.8.0. A limit never changes an answer. What is dropped is worked out again when it is needed.</p></div>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6"><Terms items={[["All files", "One long session took 828 MB without a limit, against 150 in v0.8.0. With a limit of 3 MB it took 8.4."], ["First save", "The first save after a restart reads more, the longer the history is: 47 MB after 200 steps, and 318 MB after 2,000."], ["A late correction", "One save after a change far back wrote 4.23 GB without a limit, and 23 MB with one. v0.8.0 wrote 87.9 MB."], ["Small changes", "Every sixteenth commit joins small pieces, and first looks at all that aren't packed yet. So many small commits cost more, until a compaction packs them."]]} /><Link href="/measurements#kept-results" className="voice-system text-base inline-block border-b pb-1 mt-6" style={{ borderColor: "var(--color-accent)" }}>The figures →</Link></div>
			</section>
			<section id="old-files" className={ROW} style={LINE}>
				<div className="col-span-12 lg:col-span-5"><h2 className="voice-editorial text-4xl sm:text-6xl leading-none">Files from before v0.9.</h2></div>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6"><p className="voice-system text-lg leading-relaxed opacity-85">Up to v0.8 a graph was a .ktr file, and a history was a .db file with a complete copy of each version. Knotrail no longer reads them. A small program of its own turns them into a repository, and leaves the old file as it is.</p><p className="voice-system text-lg leading-relaxed mt-4">Saved sessions and archives are not converted.</p><Link href="/from-0-8" className="voice-system text-base inline-block border-b pb-1 mt-6" style={{ borderColor: "var(--color-accent)" }}>Move from v0.8 →</Link></div>
			</section>
			<Stability guide={false} />
			<Connection text="What if something in the file breaks?" links={[{ href: "/recovery", label: "WHEN SOMETHING GOES WRONG" }, { href: "/bytes", label: "HOW A FILE IS CHECKED" }, { href: "/docs/ordered2-format", label: "THE FULL SPECIFICATION, BYTE BY BYTE" }, { href: "/docs/storage-format", label: "THE OLD FILES, BYTE BY BYTE" }, { href: "/vindex3", label: "COMING FROM VINDEX3?" }]} />
		</main>
	);
}
