import type { Metadata } from "next";
import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { Video } from "@/components/Video";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { FileMap, Fingerprint, type Part } from "@/components/FileMap";
import { Terms } from "@/components/Plain";
import runs from "@/data/runs.json";
import { decode, fromBase64, sections } from "@/lib/snapshot";
import { MIGRATED } from "@/data/migrate";

export const metadata: Metadata = { title: "The Knotrail File Format", description: "What is inside a Knotrail file, in plain words and pictures: six parts, one fingerprint, and a size you can work out in advance.", alternates: { canonical: "/file-format" } };

const bytes = fromBase64(runs.grid);
const { nodes, uses } = decode(bytes);
const at = sections(nodes.length, uses);
if (at.end !== bytes.length) throw new Error("The example file and the format disagree.");
const into = (id: number) => nodes.flatMap((n) => n.edges.filter((e) => e.target === id).map(() => n.id));
const PARTS: Part[] = [
	{ name: "Header", bytes: at.ids, says: "Says what kind of file this is, how much is in it, and which version came before.", real: `${nodes.length} things, ${uses} wires, no version before` },
	{ name: "Things", bytes: at.offsets - at.ids, says: "The number of every thing in the graph, smallest first, so any one is quick to find.", real: nodes.map((n) => n.id).join(", ") },
	{ name: "Signposts", bytes: at.forward - at.offsets, says: "Say where to look in the parts below, so nothing has to be searched from the top.", real: `three lists of ${nodes.length + 1} positions` },
	{ name: "Wires out", bytes: at.inverse - at.forward, says: "Where each thing's wires go, in order.", real: `${nodes[0].id} goes to ${nodes[0].edges.map((e) => e.target).join(", ")}` },
	{ name: "Wires in", bytes: at.records - at.inverse, says: "The same wires the other way round, so you can also ask what feeds something.", real: `4 is fed by ${into(4).join(", ")}` },
	{ name: "Details", bytes: at.end - at.records, says: "The name and value of each thing, and the name and strength of each wire.", real: `${nodes[0].label} ${nodes[0].id}, value ${nodes[0].value}. Its wires: ${nodes[0].edges.map((e) => e.weight).join(", ")}` },
];
const ROW = "hause-grid items-center gap-y-10 py-20 sm:py-28 border-t";
const LINE = { borderColor: "var(--color-mist)" };

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-8 sm:pt-14 pb-12">
				<h1 className="col-span-12 voice-editorial text-5xl sm:text-7xl leading-none">One graph, one file.</h1>
				<p className="col-span-12 md:col-span-8 voice-system text-lg sm:text-xl opacity-85">This is a real Knotrail file, drawn to scale where there is room. It is {bytes.length.toLocaleString("en-GB")} bytes, smaller than this page. Press a part to see what it holds.</p>
			</header>
			<section className="hause-grid pb-20 sm:pb-28" aria-label="Inside the file"><div className="col-span-12"><FileMap parts={PARTS} /></div></section>
			<section className={ROW} style={LINE}>
				<div className="col-span-12 lg:col-span-5"><h2 className="voice-editorial text-4xl sm:text-6xl leading-none">Every file has a fingerprint.</h2><p className="voice-system text-lg opacity-85 mt-6">Change one number and the whole fingerprint changes. That is how you can tell if a file is damaged or not the one you expected. Knotrail calls it the root.</p></div>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 min-w-0"><Fingerprint grid={runs.grid} at={at.records + 40} root={runs.base} /></div>
			</section>
			<section className={ROW} style={LINE}>
				<div className="col-span-12 lg:col-span-5"><h2 className="voice-editorial text-4xl sm:text-6xl leading-none">You can work out the size.</h2><p className="voice-system text-lg opacity-85 mt-6">Every thing takes 68 bytes and every wire takes 64, plus 76 to start. If a file is any other length, Knotrail refuses to open it.</p></div>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 voice-evidence text-base sm:text-lg leading-loose">
					<p>76 to start</p><p>+ {nodes.length} things × 68 = {(nodes.length * 68).toLocaleString("en-GB")}</p><p>+ {uses} wires × 64 = {(uses * 64).toLocaleString("en-GB")}</p>
					<p className="border-t mt-3 pt-3 voice-editorial text-4xl" style={LINE}>{(76 + nodes.length * 68 + uses * 64).toLocaleString("en-GB")} bytes</p>
				</div>
			</section>
			<section className={ROW} style={LINE}>
				<h2 className="col-span-12 lg:col-span-5 voice-editorial text-4xl sm:text-6xl leading-none">Three kinds of file.</h2>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6"><Terms items={[[".ktr", "One version of a graph. This is the file shown above. It is never changed after it is written."], [".db", "A history: many versions in order, each naming the one before. It is an ordinary SQLite file."], [".html", "A copy to look at in your browser. Keep the .ktr, because Knotrail can't read this one back."]]} /></div>
			</section>
			<section id="migrate" className={ROW} style={LINE}>
				<div className="col-span-12 lg:col-span-5"><p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>NEW IN 0.5.2 · EXPERIMENTAL</p><h2 className="voice-editorial text-4xl sm:text-6xl leading-none mt-4">Save only the change.</h2><p className="voice-system text-lg opacity-85 mt-6">Today every version is a full copy. A new format saves only what changed. One command copies your history over and checks that every version comes back the same. Keep the old file, because the new format can still change.</p></div>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 min-w-0">
					{[["Full copies", MIGRATED.before], ["Only the changes", MIGRATED.after]].map(([name, mb], i) => (
						<div key={name} className={i ? "mt-8" : ""}>
							<p className="flex justify-between items-baseline gap-4"><span className="voice-system text-lg">{name}</span><span className="voice-editorial text-4xl">{mb} MB</span></p>
							<div className="h-12 mt-3" style={{ width: `${(Number(mb) / MIGRATED.before) * 100}%`, background: i ? "var(--color-accent)" : "var(--color-mist)" }} />
						</div>
					))}
					<p className="voice-system text-base opacity-75 mt-8">{MIGRATED.revisions} versions of a graph with {MIGRATED.nodes} things and {MIGRATED.wires} wires, one wire changed each time. Bars drawn to scale.</p>
					<CodeBlock kind="shell" code="knotrail migrate grid.db LATEST_ROOT grid.commits" className="mt-6" />
				</div>
				<div className="col-span-12 lg:col-start-3 lg:col-span-8 min-w-0 mt-10"><p className="voice-system text-lg opacity-85 mb-6">Here is a smaller history, copied for real. A very short history can come out bigger, because the new file has some fixed overhead.</p><Video slug="copy-a-history" /></div>
			</section>
			<Connection text="Use .ktr and .db files today, though they can still change before version 1. The format that saves only changes is an experiment." links={[{ href: "/bytes", label: "HOW A FILE IS CHECKED" }, { href: "/docs/storage-format", label: "THE FULL SPECIFICATION" }, { href: "/branches", label: "THE EXPERIMENTAL FORMAT" }, { href: "/docs/ordered2-format", label: "THE EXPERIMENT, BYTE BY BYTE" }, { href: "/vindex3", label: "COMING FROM VINDEX3?" }]} />
		</main>
	);
}
