"use client";
import { useMemo, useState } from "react";
import { HIS_TREE } from "@/data/qsystems/story";
import { writeMeaning } from "@/lib/qsystems/engine";
import type { Phase } from "@/lib/qsystems/machine";
import { count, Failed, Next, Words } from "./Parts";

const W = 1000, H = 420, CHOICES = [2, 4, 10, 20, 40];
/** Clauses inside clauses, three deep on both sides: fifteen in all. */
const clause = (d: number, tag = "PH"): string => `${tag}(V(${["CONSTATE", "ETONNE", "DETRUIT", "CONSTATE"][d]}),${d ? clause(d - 1) + "," + clause(d - 1) : "SN(BENOIT),SN(GAETANE)"})`;
const BIG = clause(3, "PI");

/** A place for every point: along by how far it is from the start, and down by which sentences go through it. */
function lay({ kept, entry, exit }: Phase) {
	const out = new Map<number, Phase["kept"]>(), into = new Map<number, number>();
	for (const a of kept) { out.set(a.from, [...(out.get(a.from) ?? []), a]); into.set(a.to, (into.get(a.to) ?? 0) + 1); }
	const order: number[] = [], ready = [entry], left = new Map(into);
	while (ready.length) { const v = ready.pop()!; order.push(v); for (const a of out.get(v) ?? []) { left.set(a.to, left.get(a.to)! - 1); if (!left.get(a.to)) ready.push(a.to); } }
	const ends = new Map([[exit, 1]]), far = new Map([[exit, 0]]), below = new Map([[exit, 0]]), offset = new Map<Phase["kept"][number], number>();
	for (const v of [...order].reverse()) if (v !== exit) {
		let n = 0, sum = 0, long = 0;
		for (const a of out.get(v)!) { const e = ends.get(a.to)!; offset.set(a, n); sum += e * (n + below.get(a.to)!); n += e; long = Math.max(long, 1 + far.get(a.to)!); }
		ends.set(v, n); below.set(v, sum / n); far.set(v, long);
	}
	const starts = new Map([[entry, 1]]), near = new Map([[entry, 0]]), above = new Map([[entry, 0]]);
	for (const v of order) for (const a of out.get(v) ?? []) {
		const s = starts.get(v)!, known = starts.get(a.to) ?? 0;
		above.set(a.to, ((above.get(a.to) ?? 0) * known + s * (above.get(v)! + offset.get(a)!)) / (known + s)); starts.set(a.to, known + s); near.set(a.to, Math.max(near.get(a.to) ?? 0, near.get(v)! + 1));
	}
	const total = ends.get(entry)!;
	const at = new Map(order.map((v) => [v, [20 + (W - 40) * (near.get(v)! / (near.get(v)! + far.get(v)! || 1)), 20 + (H - 40) * ((above.get(v)! + below.get(v)!) / Math.max(1, total - 1))] as const]));
	return { at, out };
}
const line = (at: ReturnType<typeof lay>["at"], arrows: Phase["kept"]) => arrows.map((a) => { const [x, y] = at.get(a.from)!, [u, v] = at.get(a.to)!; return `M${x.toFixed(1)} ${y.toFixed(1)}C${((x + u) / 2).toFixed(1)} ${y.toFixed(1)} ${((x + u) / 2).toFixed(1)} ${v.toFixed(1)} ${u.toFixed(1)} ${v.toFixed(1)}`; }).join("");

/** Choices that share what follows them, then his sentence, then a very large one. */
export function Paths() {
	const [step, setStep] = useState(0), [graph, setGraph] = useState<Phase | null>(null), [turn, setTurn] = useState(1), [why, setWhy] = useState(""), [busy, setBusy] = useState(false);
	const n = CHOICES[step], choosing = step < CHOICES.length;
	const drawn = useMemo(() => graph && lay(graph), [graph]);
	const path = useMemo(() => {
		if (!graph || !drawn) return [];
		const way: Phase["kept"] = [];
		let seed = turn * 7919;
		for (let v = graph.entry; v !== graph.exit;) { const next = drawn.out.get(v)!; seed = (seed * 48271) % 2147483647; const a = next[seed % next.length]; way.push(a); v = a.to; }
		return way;
	}, [graph, drawn, turn]);
	const go = async () => {
		const to = step === CHOICES.length + 1 ? 0 : step + 1;
		if (to >= CHOICES.length) { setBusy(true); try { setGraph(await writeMeaning(to === CHOICES.length ? HIS_TREE : BIG)); setTurn(1); } catch (e) { setWhy((e as Error).message); setBusy(false); return; } setBusy(false); } else setGraph(null);
		setStep(to);
	};
	const gap = n ? (W - 40) / n : 0, high = Math.min(120, gap * 0.9);
	return (
		<div className="q-demo q-paper">
			<svg className="q-paths" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={choosing ? `${n} choices in a row, two arrows each` : "The graph that the 1969 machine made"}>
				{choosing ? <>
					{Array.from({ length: n }, (_, i) => { const x = 20 + i * gap; return <path key={n + "-" + i} d={`M${x} ${H / 2}Q${x + gap / 2} ${H / 2 - high} ${x + gap} ${H / 2}M${x} ${H / 2}Q${x + gap / 2} ${H / 2 + high} ${x + gap} ${H / 2}`} />; })}
					{Array.from({ length: n + 1 }, (_, i) => <circle key={i} cx={20 + i * gap} cy={H / 2} r={n > 20 ? 4 : 6} />)}
				</> : drawn && graph && <><path d={line(drawn.at, graph.kept)} data-many={graph.count > 500 || undefined} /><path className="q-way" d={line(drawn.at, path)} /></>}
			</svg>
			<dl className="q-counts">
				<div><dt>{choosing ? "Different strings" : "Sentences"}</dt><dd>{choosing ? count(2n ** BigInt(n)) : graph && count(BigInt(graph.sentences))}</dd></div>
				<div><dt>Arrows</dt><dd>{choosing ? n * 2 : graph && count(graph.count)}</dd></div>
			</dl>
			<p className="q-says" aria-live="polite">{choosing ? `${n} choices, one after another.` : step === CHOICES.length ? "Now real French. This is his own sentence, in all its forms." : "Fifteen clauses, one inside another. Every path is a French sentence."}</p>
			{!choosing && <p className="q-one"><Words text={path.map((a) => a.tree).join(" ")} /></p>}
			<div className="q-row"><Next onClick={go} off={busy}>{step < CHOICES.length - 1 ? `Make it ${CHOICES[step + 1]} choices` : step === CHOICES.length - 1 ? "Now real sentences" : step === CHOICES.length ? "A much larger one" : "Start again"}</Next>{!choosing && <button type="button" className="q-button" data-key="a" onClick={() => setTurn(turn + 1)}>Another path</button>}</div>
			<Failed why={why} />
		</div>
	);
}
