import type { ReactNode } from "react";
import runs from "@/data/runs.json";
import seg from "@/data/ordered2-bytes.json";
import { decode, fromBase64, hex, sections } from "@/lib/snapshot";
import { Bytes } from "./Bytes";

/** Pictures for the long guides, by guide and by the heading they follow. */
const A = "var(--color-accent)", LINE = { borderColor: "var(--color-mist)" };
const HOT = { stroke: A, strokeWidth: 3 }, DASH = "5 5";
const n0 = (n: number) => n.toLocaleString("en-GB");

/* A small drawing on a 200 by 100 sheet, with what it means beside it. */
function Sketch({ says, children }: { says: string; children: ReactNode }) {
	return (
		<figure className="guide-figure flex flex-col sm:flex-row gap-5 sm:gap-8 sm:items-center">
			<svg viewBox="0 0 200 100" className="w-64 max-w-full shrink-0 h-auto" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true">{children}</svg>
			<figcaption className="voice-system text-lg leading-relaxed">{says}</figcaption>
		</figure>
	);
}
const Box = ({ x, y, w = 30, h = 22, on, dash, t }: { x: number; y: number; w?: number; h?: number; on?: boolean; dash?: boolean; t?: string }) => (
	<g><rect x={x} y={y} width={w} height={h} fill="var(--bg)" strokeDasharray={dash ? DASH : undefined} {...(on ? HOT : {})} />{t && <T x={x + w / 2} y={y + h / 2 + 4.5}>{t}</T>}</g>
);
const T = ({ x, y, at = "middle", on, children }: { x: number; y: number; at?: "start" | "middle" | "end"; on?: boolean; children: ReactNode }) => <text x={x} y={y} textAnchor={at} fill={on ? A : "currentColor"} stroke="none" fontSize={13} style={{ fontFamily: "var(--font-system)" }}>{children}</text>;
const Go = ({ d, on, dash }: { d: string; on?: boolean; dash?: boolean }) => <path d={d} markerEnd={undefined} strokeDasharray={dash ? DASH : undefined} {...(on ? HOT : {})} />;

type Row = { at: string; name: string; size: string; says: string; tall?: number; on?: boolean };
/* A file from its first byte to its last, the way it lies on the disk. */
function Layout({ title, rows, end }: { title: string; rows: Row[]; end?: string }) {
	return (
		<figure className="guide-figure">
			<figcaption className="voice-system text-lg font-medium mb-4">{title}</figcaption>
			<ol className="layout">
				{rows.map((r) => (
					<li key={r.name} style={{ minHeight: r.tall }}>
						<span className="voice-evidence text-sm opacity-75 pt-3">{r.at}</span>
						<div className="border px-4 py-3" style={r.on ? { borderColor: A, background: "color-mix(in srgb, var(--color-accent) 14%, var(--bg))" } : LINE}>
							<span className="flex flex-wrap items-baseline justify-between gap-x-4"><span className="voice-editorial text-xl">{r.name}</span><span className="voice-evidence text-sm">{r.size}</span></span>
							<span className="voice-system text-base opacity-80 block mt-1">{r.says}</span>
						</div>
					</li>
				))}
			</ol>
			{end && <p className="voice-evidence text-sm opacity-75 mt-2">{end}</p>}
		</figure>
	);
}
function Bars({ title, rows }: { title: string; rows: [name: string, value: number, label: string, on?: boolean][] }) {
	const top = Math.max(...rows.map((r) => r[1]));
	return (
		<figure className="guide-figure">
			<figcaption className="voice-system text-lg font-medium mb-4">{title}</figcaption>
			{rows.map(([name, value, label, on]) => <div key={name} className="mb-4"><span className="flex justify-between gap-4 voice-system text-base"><span>{name}</span><span>{label}</span></span><span className="block h-5 mt-1" style={{ width: `max(3px, ${(value / top) * 100}%)`, background: on ? A : "var(--color-mist)" }} /></div>)}
		</figure>
	);
}
function Flow({ title, steps }: { title: string; steps: [name: string, text: string][] }) {
	return (
		<figure className="guide-figure">
			<figcaption className="voice-system text-lg font-medium mb-4">{title}</figcaption>
			<ol className="flow">{steps.map(([name, text], i) => <li key={name} className="border p-4" style={i === steps.length - 1 ? { borderColor: A } : LINE}><span className="voice-editorial text-xl block">{name}</span><span className="voice-system text-base opacity-80 block mt-1">{text}</span></li>)}</ol>
		</figure>
	);
}

/** The architecture guide's one diagram. */
export const Views = () => (
	<Flow title="From stored rows to an answer" steps={[
		["1. Pin a view", "Your program picks one file, or rows it already holds in memory."],
		["2. Check", "Stored bytes are checked in full first. Rows in memory are yours to vouch for."],
		["3. Visit", "Knotrail follows the connections in order. Nothing is sorted or merged."],
		["4. Get each step", "Your program receives every connection that was followed, one at a time."],
	]} />
);

/* ---- The real grid.ktr ---- */
const grid = fromBase64(runs.grid), file = decode(grid), N = file.nodes.length, E = file.uses, at = sections(N, E);
const view = new DataView(grid.buffer);
const u32 = (o: number) => view.getUint32(o, true);
const cut = (a: number, b: number) => hex(grid.slice(a, b));
if (at.end !== grid.length) throw new Error("The snapshot does not have the documented size.");
const first = file.nodes[0], use = first.edges[0], SLOT = 2, third = first.edges[SLOT];
const pair = at.forward + 8 * (u32(at.offsets + 4 * (N + 1)) + SLOT), targetRow = u32(pair);
const record = at.records + u32(at.offsets) + 48 * (1 + SLOT);
if (file.nodes[targetRow].id !== third.target) throw new Error("The guide's example does not lead where it says.");

/* ---- The real ordered2 example ---- */
const word = (s: string, o: number) => { let n = 0n; for (let i = 7; i >= 0; i--) n = n * 256n + BigInt(parseInt(s.slice(2 * (o + i), 2 * (o + i) + 2), 16)); return n; };
const big = (n: bigint) => n.toLocaleString("en-GB");
const E5 = [0, 1, 2, 3, 4], base = word(seg.edges, 16), keys = E5.map((i) => base + word(seg.edges, 24 + 8 * i)), owners = E5.map((i) => word(seg.edges, 64 + 8 * i));
const TOP = 2n ** 64n - 2n;
const near = (n: bigint) => (n >= TOP ? "a very large number" : big(n));

const Tree = () => (
	<figure className="guide-figure">
		<figcaption className="voice-system text-lg font-medium mb-4">What one commit points to</figcaption>
		<svg viewBox="0 0 440 330" className="w-full max-w-[36rem] h-auto" fill="none" stroke="currentColor" strokeWidth={1.75} role="img" aria-label="A commit points to its parent commits, its list of edits and one state. The state points to four maps called N, F, R and E. Each map is a tree of chunks.">
			<path d="M130 32H170M270 32H310M220 52V92M190 130L65 178M208 130L168 178M232 130L272 178M250 130L375 178" /><path d="M65 214L40 262M65 214L92 262" />
			{([[10, 12, 120, "Parents"], [310, 12, 120, "Edits made"], [165, 92, 110, "State"]] as const).map(([x, y, w, t]) => <g key={t}><rect x={x} y={y} width={w} height={40} fill="var(--bg)" /><text x={x + w / 2} y={y + 25} textAnchor="middle" fill="currentColor" stroke="none" fontSize={16} style={{ fontFamily: "var(--font-system)" }}>{t}</text></g>)}
			<rect x={170} y={12} width={100} height={40} fill="var(--bg)" {...HOT} /><text x={220} y={37} textAnchor="middle" fill="currentColor" stroke="none" fontSize={16} style={{ fontFamily: "var(--font-system)" }}>Commit</text>
			{([[20, "N", "things"], [123, "F", "uses"], [227, "R", "used by"], [330, "E", "use IDs"]] as const).map(([x, k, t]) => <g key={k}><rect x={x} y={178} width={90} height={36} fill="var(--bg)" /><text x={x + 45} y={201} textAnchor="middle" fill="currentColor" stroke="none" fontSize={15} style={{ fontFamily: "var(--font-system)" }}>{k}: {t}</text></g>)}
			{[18, 72].map((x) => <rect key={x} x={x} y={262} width={44} height={28} fill="var(--bg)" />)}
			<text x={130} y={281} fill="currentColor" stroke="none" fontSize={15} style={{ fontFamily: "var(--font-system)" }}>chunks of up to 128 entries</text>
		</svg>
		<p className="voice-system text-base opacity-80">Every line is a SHA-256 fingerprint of what it points to. So one commit&apos;s fingerprint covers all of it.</p>
	</figure>
);
const ChunkLayout = ({ title }: { title: string }) => (
	<Layout title={title} rows={[
		{ at: "0", name: "What it is", size: "8 bytes", says: "KTR2, the letter T, which map it belongs to, its level and the encoding." },
		{ at: "8", name: "How many", size: "4 bytes", says: "The number of entries, up to 128." },
		{ at: "12", name: "Column widths", size: "4 bytes", says: "How many bytes each number needs in each of the four columns." },
		{ at: "16", name: "Bases", size: "8 bytes for each word of the key", says: "The smallest number in each key column." },
		{ at: "then", name: "Columns", size: "entries × width", says: "Each key, as its distance from the base. Then where each value ends.", tall: 90 },
		{ at: "then", name: "Values", size: "the rest", says: "One after the other.", tall: 130, on: true },
	]} />
);
const Share = () => (
	<Sketch says="Change one thing. The new revision writes only the parts that changed (orange) and points at the old ones for the rest."><T x={30} y={14}>Before</T><T x={30} y={92}>After</T>{[70, 102, 134, 166].map((x, i) => <Box key={x} x={x} y={2} w={26} on={false} />)}<path d="M83 24V76M115 24V76M179 24V76" strokeDasharray="3 4" />{[70, 102, 166].map((x) => <Box key={x} x={x} y={76} w={26} dash />)}<Box x={134} y={76} w={26} on /></Sketch>
);

export const FIGURES: Record<string, Record<string, ReactNode>> = {
	architecture: {
		"three-structural-concepts": <Sketch says="A box is an occurrence: one particular thing. 120 is a typed value it holds. Each line is a directed use, and its slot number (0, 1, 2) says which line it is. Two lines to the same box are still two lines."><Go d="M62 38C95 38 95 18 138 18" /><Go d="M62 50C95 50 95 30 138 30" on /><Go d="M62 62C95 62 95 80 138 80" /><Box x={12} y={28} w={50} h={44} t="120" /><Box x={138} y={10} w={50} h={28} /><Box x={138} y={66} w={50} h={28} /><T x={72} y={33}>0</T><T x={116} y={49} on>1</T><T x={72} y={78}>2</T></Sketch>,
		embedding: <Sketch says="Two ways to supply rows, one visitor. Your program can hand over its own rows, or rows borrowed from a checked file."><Go d="M60 24C90 24 90 50 118 50M60 76C90 76 90 50 118 50" /><Box x={6} y={10} w={54} h={28} t="Yours" /><Box x={6} y={62} w={54} h={28} t="File" /><Box x={118} y={32} w={72} h={36} on t="visit" /></Sketch>,
		"two-ways-to-compute": <div className="grid xl:grid-cols-2 gap-x-10"><Sketch says="The visitor: you ask, it follows one or two steps."><Go d="M40 50H80M110 50H150" on /><Box x={10} y={39} on /><Box x={80} y={39} /><Box x={150} y={39} /></Sketch><Sketch says="The engine: you change something, it finds everything affected."><Go d="M40 50C60 50 60 22 80 22M110 22H150" on /><Go d="M40 50C60 50 60 78 80 78M110 78H150" /><Box x={10} y={39} on /><Box x={80} y={11} on /><Box x={150} y={11} on /><Box x={80} y={67} /><Box x={150} y={67} /></Sketch></div>,
		"five-orders": <Sketch says="The same three uses can lie in one order in the row and in another on the disk. If your answer needs a particular order, know which of the five it is."><path d="M85 28L165 72M125 28L85 72M165 28L125 72" /><T x={32} y={22}>In the row</T><T x={32} y={88}>On disk</T>{["A", "B", "C"].map((t, i) => <Box key={t} x={70 + 40 * i} y={6} t={t} />)}{["B", "C", "A"].map((t, i) => <Box key={t} x={70 + 40 * i} y={72} t={t} />)}</Sketch>,
		"uses-in-order-of-arrival": <Sketch says="Like lorries at a warehouse: who came first, second and third."><Go d="M132 50H150" on />{["3", "2", "1"].map((t, i) => <Box key={t} x={10 + 42 * i} y={39} w={34} t={t} on={i === 2} />)}<path d="M150 80V36L172 20L194 36V80Z" fill="var(--bg)" /></Sketch>,
		"outgoing-uses-by-relationship": <Sketch says="Pick out one kind of use without looking at the others. Their places in the row stay the same.">{[0, 1, 2, 3, 4].map((i) => <g key={i}><Box x={8 + 38 * i} y={36} w={32} h={28} on={i === 1 || i === 3} /><T x={24 + 38 * i} y={84} on={i === 1 || i === 3}>{i}</T></g>)}</Sketch>,
		"owners-of-a-value": <Sketch says="Ask for a value and get everyone who holds it."><Go d="M66 50C90 50 90 18 118 18M66 50C90 50 90 82 118 82" on /><Box x={6} y={36} w={60} h={28} on t="blue" /><Box x={118} y={7} w={40} on /><Box x={118} y={39} w={40} /><Box x={118} y={71} w={40} on /></Sketch>,
		"edits-in-place-that-can-be-taken-back": <Sketch says="Try a few edits. If one fails, all of them are taken back, the latest first."><Go d="M40 34H64M94 34H118" /><Go d="M133 46C133 84 25 84 25 50" on /><path d="M18 58L25 48L33 57" {...HOT} /><Box x={10} y={22} t="1" /><Box x={64} y={22} t="2" /><Box x={118} y={22} t="3" dash /><path d="M160 24L180 44M180 24L160 44" {...HOT} /></Sketch>,
		"one-line-in-the-order-of-its-links": <Sketch says="Things stored in any order, put in line by following their links. A loop or a fork is refused."><path d="M25 38C25 66 105 66 105 38M105 16C105 0 65 0 65 16M65 38C65 58 145 58 145 38" /><Box x={10} y={16} t="A" /><Box x={50} y={16} t="C" /><Box x={90} y={16} t="B" /><Box x={130} y={16} t="D" />{["A", "B", "C", "D"].map((t, i) => <Box key={t} x={10 + 40 * i} y={74} t={t} on />)}</Sketch>,
		"keep-part-of-the-newest-nodes": <Sketch says="Drop the temporary ones and close the gaps. The order stays."><path d="M22 30V68M54 30V68M118 30L88 68M182 30L122 68" strokeDasharray="3 4" />{[0, 1, 2, 3, 4, 5].map((i) => <Box key={i} x={8 + 32 * i} y={8} w={26} dash={i === 2 || i === 4} t={i === 2 || i === 4 ? undefined : String([1, 2, 0, 3, 0, 4][i])} />)}{[1, 2, 3, 4].map((t, i) => <Box key={t} x={8 + 32 * i} y={68} w={26} on={i > 1} t={String(t)} />)}</Sketch>,
		"what-a-conclusion-rests-on": <Sketch says="A conclusion says what it rests on. When that changes, the conclusion stops holding. Others aren't touched."><Go d="M60 26H120" on /><Go d="M60 76H120" /><Box x={8} y={13} w={52} h={26} on t="topic" /><Box x={8} y={63} w={52} h={26} t="topic" /><Box x={120} y={13} w={70} h={26} dash on /><Box x={120} y={63} w={70} h={26} /><path d="M147 18L163 34M163 18L147 34" {...HOT} /></Sketch>,
		"one-row-of-values-per-owner": <Sketch says="Each owner has a row of numbers, and all rows are the same width.">{[0, 1, 2].map((r) => <g key={r}><T x={14} y={27 + 30 * r}>{["A", "B", "C"][r]}</T>{[0, 1, 2, 3].map((c) => <Box key={c} x={34 + 38 * c} y={10 + 30 * r} w={38} h={24} on={false} />)}</g>)}<rect x={34} y={40} width={152} height={24} {...HOT} /></Sketch>,
		"values-in-order-of-arrival": <Sketch says="Each value remembers when it first came, and who holds it now."><Go d="M54 21H112M54 50H112M54 50C84 50 84 79 112 79" />{["1st", "2nd", "3rd"].map((t, i) => <Box key={t} x={10} y={10 + 29 * i} w={44} t={t} dash={i === 2} />)}{[0, 1, 2].map((i) => <Box key={i} x={112} y={10 + 29 * i} w={44} on={i > 0} />)}</Sketch>,
		"numbers-for-names": <Sketch says="A long name gets a short number, in the order that names arrive.">{["feeds", "owns", "needs"].map((t, i) => <g key={t}><Go d={`M76 ${21 + 29 * i}H130`} /><Box x={10} y={10 + 29 * i} w={66} t={t} /><Box x={130} y={10 + 29 * i} on t={String(i)} /></g>)}</Sketch>,
		"would-a-plan-close-a-cycle": <Sketch says="Before anything is written: would the new link (orange) make things wait for each other in a circle?"><Go d="M55 30H85M115 30H145" /><Go d="M160 42C160 88 40 88 40 46" on dash /><path d="M33 54L40 44L48 53" {...HOT} /><Box x={25} y={19} t="A" /><Box x={85} y={19} t="B" /><Box x={145} y={19} t="C" /></Sketch>,
		"indexes-evidence-and-reuse": <Sketch says="Each use is also listed at the far end. So you can ask what a thing uses, and what uses it."><Go d="M50 42H146" on /><Go d="M150 62H54" dash /><path d="M137 35L147 42L137 49" {...HOT} /><path d="M63 55L53 62L63 69" /><Box x={8} y={32} w={42} h={40} /><Box x={150} y={32} w={42} h={40} /></Sketch>,
	},
	"storage-format": {
		"knotrail-file-formats": <Flow title="Three kinds of file" steps={[[".ktr", "One graph, complete. It never changes."], [".db", "A history: one complete graph for each revision."], [".html", "A page to look at in a browser. Not a copy to keep."]]} />,
		"snapshot-layout": <>
			<Layout title={`A whole file: grid.ktr, ${n0(at.end)} bytes`} end={`${n0(at.end)}: the end. That is 76 + 68 × ${N} things + 64 × ${E} uses.`} rows={[
				{ at: "0", name: "Header", size: "64 bytes", says: "What this is, how much is in it, and which graph came before." },
				{ at: String(at.ids), name: "IDs", size: `${at.offsets - at.ids} bytes · 8 × ${N}`, says: "The ID of each thing, smallest first." },
				{ at: String(at.offsets), name: "Offsets", size: `${at.forward - at.offsets} bytes · 12 × ${N + 1}`, says: "Where each thing's part of the next three sections starts.", tall: 90 },
				{ at: String(at.forward), name: "Forward", size: `${at.inverse - at.forward} bytes · 8 × ${E}`, says: "Where each use leads, in slot order." },
				{ at: String(at.inverse), name: "Inverse", size: `${at.records - at.inverse} bytes · 8 × ${E}`, says: "The same uses, looked up from the other end." },
				{ at: String(at.records), name: "Records", size: `${n0(at.end - at.records)} bytes · 48 × ${N + E}`, says: "Each thing, followed by its own uses: a name, an origin and a number.", tall: 260, on: true },
			]} />
			<Bytes title="The first 64 bytes of that file" hex={cut(0, 64)} fields={[
				{ name: "Format", bytes: 8, says: "Eight letters that say what the file is.", holds: "QLMCSR01" },
				{ name: "Things", bytes: 4, says: "How many things there are. The smallest byte comes first.", holds: String(u32(8)) },
				{ name: "Uses", bytes: 4, says: "How many uses there are.", holds: String(u32(12)) },
				{ name: "Extra header", bytes: 4, says: "The length of the last two parts below.", holds: u32(16) + " bytes" },
				{ name: "Records", bytes: 4, says: "The length of the records at the end of the file.", holds: n0(u32(20)) + " bytes" },
				{ name: "Profile", bytes: 8, says: "Which rules the file follows.", holds: "ordered1" },
				{ name: "Parent", bytes: 32, says: "The fingerprint of the revision before this one.", holds: "all zero, because this is the first" },
			]} />
			<Bytes title="One thing, then its first use" from={at.records} hex={cut(at.records, at.records + 96)} fields={[
				{ name: "Label", bytes: 32, says: "What kind of thing it is, filled up with zeros.", holds: first.label },
				{ name: "Origin", bytes: 8, says: "Which source record it came from.", holds: String(first.origin) },
				{ name: "Value", bytes: 8, says: "A whole number.", holds: String(first.value) },
				{ name: "Role", bytes: 32, says: "What kind of use it is.", holds: use.role },
				{ name: "Use's origin", bytes: 8, says: "Which source record the use came from.", holds: String(use.origin) },
				{ name: "Weight", bytes: 8, says: "A number that can have a fraction.", holds: String(use.weight) },
			]} />
			<Flow title={`Follow one use: what does ${first.label} ${first.id} lead to in slot ${SLOT}?`} steps={[
				["Offsets", `Its uses start at pair ${u32(at.offsets + 4 * (N + 1))}. Slot ${SLOT} is ${SLOT} further on.`],
				["Forward", `Byte ${pair} says row ${targetRow}, port ${u32(pair + 4)}.`],
				["IDs", `Row ${targetRow} has ID ${third.target}.`],
				["Records", `Byte ${record} says ${third.role}, with weight ${third.weight}.`],
			]} />
		</>,
		"journal-layout": <Sketch says="Each row holds a complete graph and its fingerprint. Inside, each graph names the fingerprint of the one before."><path d="M72 50H60M138 50H126" {...HOT} /><path d="M66 44L58 50L66 56M132 44L124 50L132 56" {...HOT} />{[1, 2, 3].map((r, i) => <g key={r}><Box x={6 + 66 * i} y={24} w={52} h={52} t={String(r)} /></g>)}</Sketch>,
		compatibility: <Sketch says="The program and the file format have separate version numbers. A new program doesn't mean a new format."><path d="M12 30H188M12 72H188" />{[20, 60, 100, 140, 180].map((x) => <circle key={x} cx={x} cy={30} r={6} fill="var(--bg)" />)}<circle cx={20} cy={72} r={7} fill="var(--bg)" {...HOT} /><T x={12} y={14} at="start">program</T><T x={34} y={92} at="start" on>format</T></Sketch>,
	},
	ordered2: {
		"what-it-must-provide": <Share />,
		identities: <Sketch says="Two histories can end in the same graph. The state is the same, and the commits are still two."><Go d="M70 24C100 24 100 50 128 50M70 76C100 76 100 50 128 50" /><Box x={6} y={11} w={64} h={26} t="commit" /><Box x={6} y={63} w={64} h={26} t="commit" /><Box x={128} y={36} w={60} h={28} on t="state" /></Sketch>,
		layout: <><Tree /><ChunkLayout title="Inside a chunk" /></>,
		checks: <Sketch says="Every piece is named by its fingerprint. Change one byte and the name no longer fits, so it's refused."><Go d="M84 32H108" /><Go d="M84 74H108" on /><Box x={10} y={20} w={74} h={24} t="7f83…18b0" /><Box x={108} y={20} w={40} h={24} /><path d="M164 32l7 7 13-15" /><Box x={10} y={62} w={74} h={24} t="2284…c5fd" /><Box x={108} y={62} w={40} h={24} on /><path d="M165 66L183 84M183 66L165 84" {...HOT} /></Sketch>,
		"edits-branches-and-merges": <Sketch says="Two people change different things on two branches. A merge puts both changes together. If both changed the same row, it stops and tells you."><path d="M20 50C50 50 44 22 70 22H124C152 22 148 50 176 50" /><path d="M20 50C50 50 44 78 70 78H124C152 78 148 50 176 50" />{[[20, 50], [72, 22], [120, 22], [96, 78]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={7} fill="var(--bg)" />)}<circle cx={176} cy={50} r={9} fill="var(--bg)" {...HOT} /></Sketch>,
		"repository-packs-and-recovery": <Sketch says="New revisions go into a database, a little at a time. Compaction gathers them into one pack file."><Go d="M66 50H116" on /><path d="M106 42L117 50L106 58" {...HOT} />{[12, 34, 56, 78].map((y) => <Box key={y} x={14} y={y - 4} w={44} h={14} />)}<Box x={126} y={14} w={56} h={72} on t="pack" /></Sketch>,
		"carry-a-history-over": <Bars title="200 revisions of one graph, each with one changed connection" rows={[["ordered1 journal", 521, "521 MB"], ["ordered2", 5.9, "5.9 MB", true]]} />,
		measurements: <Bars title="Save one changed connection in a graph of a million nodes" rows={[["ordered1 writes the whole graph", 1030, "about 1,030 ms"], ["ordered2 writes what changed", 4.6, "4.6 ms", true]]} />,
		"why-32-entries-per-chunk": <Bars title="Bytes written for each revision of the real graph" rows={[["16 entries", 8221, "8,221"], ["32 entries, chosen", 10587, "10,587", true], ["64 entries", 17957, "17,957"], ["128 entries", 30899, "30,899"]]} />,
	},
	"ordered2-format": {
		segments: <Layout title={`The pinned example: ${n0(seg.bytes)} bytes`} end={`${n0(seg.bytes)}: the end.`} rows={[
			{ at: "0", name: "Header", size: "32 bytes", says: "KTSEG003, how many objects, the whole length, and a zero." },
			{ at: "32", name: "Directory", size: `${n0(48 * seg.objects)} bytes · 48 × ${seg.objects}`, says: "For each object: its fingerprint, where it starts and how long it is.", tall: 100 },
			{ at: n0(32 + 48 * seg.objects), name: "Objects", size: `${n0(seg.bytes - 32 - 48 * seg.objects)} bytes`, says: "Commits, states, edits and chunks, one after the other. Each starts at a multiple of eight.", tall: 260, on: true },
		]} />,
		objects: <><Tree /><Bytes title="A real commit, all 112 bytes" hex={seg.commit} fields={[
			{ name: "What it is", bytes: 8, says: "KTR2, then C for commit. The other three bytes are zero.", holds: "KTR2 C" },
			{ name: "Parents", bytes: 8, says: "How many commits came directly before.", holds: String(word(seg.commit, 8)) },
			{ name: "The parent", bytes: 32, says: "The fingerprint of that commit.", holds: seg.commit.slice(32, 96) },
			{ name: "The state", bytes: 32, says: "The fingerprint of the graph after this commit.", holds: seg.commit.slice(96, 160) },
			{ name: "The changes", bytes: 32, says: "The fingerprint of the list of edits.", holds: seg.commit.slice(160) },
		]} /></>,
		declarations: <Layout title="A stored use" rows={[
			{ at: "0", name: "Edge ID", size: "8 bytes", says: "The use's own ID. It keeps this when it moves." },
			{ at: "8", name: "Target", size: "8 bytes", says: "The ID of the thing it leads to." },
			{ at: "16", name: "Weight", size: "8 bytes", says: "A number that can have a fraction." },
			{ at: "24", name: "Port", size: "4 bytes", says: "Which output of the target it reads." },
			{ at: "28", name: "Declaration", size: "up to 65,536 bytes", says: "Its origin, its role, then any properties.", tall: 110, on: true },
		]} />,
		maps: <Sketch says="Four lists of the same graph. N has the things, and F has their uses. R and E are worked out from F, so that you can look up a use from its target or by its ID."><Go d="M118 37H138M118 37C130 37 126 77 138 77" dash /><Box x={8} y={22} w={44} h={30} on t="N" /><Box x={74} y={22} w={44} h={30} on t="F" /><Box x={138} y={22} w={44} h={30} t="R" /><Box x={138} y={62} w={44} h={30} t="E" /></Sketch>,
		chunks: <><ChunkLayout title="A chunk, from first byte to last" /><Bytes title="A real chunk: which owner has each use" hex={seg.edges} fields={[
			{ name: "What it is", bytes: 8, says: "KTR2, T for chunk, E for the map of use IDs, level 0, encoding 1.", holds: "KTR2 T E 0 1" },
			{ name: "Entries", bytes: 4, says: "How many entries the chunk has.", holds: String(parseInt(seg.edges.slice(16, 18), 16)) },
			{ name: "Widths", bytes: 4, says: "The key needs eight bytes, because one ID is very large. The other columns need none.", holds: "8, 0, 0, 0" },
			{ name: "Base", bytes: 8, says: "The smallest use ID in the chunk.", holds: near(base) },
			{ name: "Use IDs", bytes: 40, says: "Five IDs, each stored as its distance from the base.", holds: keys.map(near).join(", ") },
			{ name: "Owners", bytes: 40, says: "The owner of each of those uses.", holds: owners.map(near).join(", ") },
		]} /></>,
		"where-a-chunk-ends": <Sketch says="The keys decide where a chunk ends. So the same graph is always cut in the same places, and a change to one part leaves the other chunks as they were.">{Array.from({ length: 12 }, (_, i) => <rect key={i} x={8 + 15.500 * i} y={34} width={12} height={30} fill={i === 3 || i === 8 ? A : "var(--bg)"} />)}<path d="M8 76H66M70 76H144M148 76H190" strokeWidth={3} /></Sketch>,
		edits: <Sketch says="Put a new use in slot 1, and the later ones move up. They keep their own IDs."><path d="M25 32V66M65 32L105 66M105 32L145 66" strokeDasharray="3 4" />{["A", "B", "C"].map((t, i) => <Box key={t} x={10 + 40 * i} y={10} t={t} />)}{["A", "", "B", "C"].map((t, i) => <Box key={i} x={10 + 40 * i} y={66} t={t || "+"} on={!t} />)}</Sketch>,
		"what-a-complete-check-does": <Flow title="A complete check" steps={[["1. The file", "Check its fingerprint and that of every object."], ["2. The history", "Follow every parent."], ["3. The graphs", "Build each graph's four maps again and compare."], ["4. The edits", "Make every edit again and compare."]]} />,
	},
};
