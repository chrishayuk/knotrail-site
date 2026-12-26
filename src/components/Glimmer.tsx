"use client";

import { useMemo, useState, type MouseEvent } from "react";
import { swap, tick } from "@chrishayuk/hause/sound";
import { affected, GLIMMER, LAYERS, RUN, type GlimmerStep } from "@/data/glimmer";

const ACCENT = "var(--color-accent)";
const QUIET = "var(--color-mist)";
const MAIN = "voice-system text-lg font-medium min-h-14 px-8 w-full sm:w-auto";
const COLS = 26, W = 20, H = 12, ROWS = LAYERS + 2;
const TOTAL = GLIMMER.length.toLocaleString("en");

/** Where each step sits: one row for each layer, with a row above for the start and one below for the end. */
const seen: number[] = [];
const SPOTS = GLIMMER.map((s) => { seen[s.layer] = (seen[s.layer] ?? -1) + 1; return [seen[s.layer], s.layer]; });
const where = (s: GlimmerStep) => (s.layer === 0 ? "Start" : s.layer > LAYERS ? "End" : "Layer " + s.layer);
const squares = (keep: (id: number) => boolean) => GLIMMER.filter((s) => keep(s.id)).map((s) => { const [x, y] = SPOTS[s.id - 1]; return `M${x * W + 1.5} ${y * H + 1.5}h${W - 3}v${H - 3}h${3 - W}z`; }).join("");

/** Every step as a small square. Orange squares are lit, and one can stand out. */
function Squares({ lit, at, label, onPick }: { lit: Set<number>; at?: number; label: string; onPick?: (id: number) => void }) {
	const pick = (e: MouseEvent<SVGSVGElement>) => {
		const box = e.currentTarget.getBoundingClientRect();
		const x = Math.floor(((e.clientX - box.left) / box.width) * COLS), y = Math.floor(((e.clientY - box.top) / box.height) * ROWS);
		const row = GLIMMER.filter((s) => s.layer === y);
		if (row.length) onPick?.(row[Math.min(row.length - 1, Math.max(0, x))].id);
	};
	const spot = at ? SPOTS[at - 1] : null;
	return (
		<svg viewBox={`0 0 ${COLS * W} ${ROWS * H}`} className={"w-full h-auto" + (onPick ? " cursor-pointer" : "")} role="img" aria-label={label} onClick={onPick && pick}>
			<path d={squares((id) => !lit.has(id))} fill={QUIET} opacity={0.45} />
			<path d={squares((id) => lit.has(id))} fill={ACCENT} />
			{spot && <rect x={spot[0] * W - 1} y={spot[1] * H - 1} width={W + 2} height={H + 2} fill="var(--fg)" stroke="var(--bg)" strokeWidth={2} />}
		</svg>
	);
}

/** Press a step to see what it reads, what reads it, and everything after it that would change. */
export function GlimmerMap() {
	const [at, setAt] = useState(() => GLIMMER.find((s) => s.layer === 40 && s.name.startsWith("Look back"))!.id);
	const s = GLIMMER[at - 1], lit = useMemo(() => affected(at), [at]);
	const feeds = GLIMMER.filter((x) => x.reads.includes(at));
	const go = (id: number) => { setAt(id); tick(); };
	const wire = (x: GlimmerStep) => <button key={x.id} onClick={() => go(x.id)} className="voice-system text-base min-h-11 px-4 py-2 border text-left" style={{ borderColor: QUIET }}>{x.layer === s.layer ? "" : where(x) + ": "}{x.name}</button>;
	return (
		<div className="hause-grid items-start gap-y-10">
			<div className="col-span-12 lg:col-span-6 min-w-0"><Squares lit={lit} at={at} onPick={go} label={`All ${TOTAL} steps, one row for each layer. ${lit.size} are lit.`} /></div>
			<div className="col-span-12 lg:col-start-8 lg:col-span-5 min-w-0 lg:sticky lg:top-24">
				<div aria-live="polite">
					<p className="voice-system text-base opacity-75">{where(s)} · step {at.toLocaleString("en")}</p>
					<h2 className="voice-editorial text-4xl sm:text-5xl leading-none mt-3">{s.name}</h2>
					<p className="voice-system text-lg leading-relaxed mt-6">Change this step and you would redo <strong style={{ color: ACCENT }}>{lit.size.toLocaleString("en")}</strong> of the {TOTAL}. {lit.size < GLIMMER.length ? `The other ${(GLIMMER.length - lit.size).toLocaleString("en")} are still good.` : "Everything depends on it."}</p>
				</div>
				<p className="voice-system text-base opacity-75 mt-8 mb-3">{s.reads.length ? "It uses the result of" : "It uses only the words you typed."}</p>
				<div className="flex flex-wrap gap-2">{[...new Set(s.reads)].map((r) => wire(GLIMMER[r - 1]))}</div>
				<p className="voice-system text-base opacity-75 mt-6 mb-3">{feeds.length ? "Its own result goes to" : "Nothing comes after it. This is the answer."}</p>
				<div className="flex flex-wrap gap-2">{feeds.map(wire)}</div>
				<label className="voice-system text-base block mt-10">Jump to a layer
					<input type="range" min={1} max={LAYERS} value={Math.min(LAYERS, Math.max(1, s.layer))} onChange={(e) => setAt(GLIMMER.find((x) => x.layer === Number(e.target.value))!.id)} className="block w-full h-11" style={{ accentColor: ACCENT }} />
				</label>
			</div>
		</div>
	);
}

/** Some of a model's pieces are not words. Code 65533 marks half a character. */
const plain = (t: string) => (t.trim() ? (t.charCodeAt(0) === 65533 ? "part of a symbol" : t.trim()) : t.length > 1 ? "an empty line" : "a new line");

/** One recorded change to the real model, and its undo. Orange squares are the steps that ran each time. */
export function GlimmerRun() {
	const [i, setI] = useState(0);
	const lit = useMemo(() => (i === 0 ? affected(1) : i === 1 ? affected(RUN.at) : new Set<number>()), [i]);
	const text = [
		{ title: `To answer, it ran all ${TOTAL} steps.`, says: "We asked it to finish a sentence. Each square is one step, and orange means it just ran. Now let's change one.", next: "Change one step" },
		{ title: `Knotrail ran ${RUN.again} steps, not ${TOTAL}.`, says: "We made one step near the end use the wrong input. Only the orange steps depend on it. Everything above them was still good, so it was kept.", next: "Undo the change" },
		{ title: "Undoing it ran nothing.", says: "Knotrail still had the earlier answers, so it just put them back.", next: "Start again" },
	][i];
	return (
		<div className="hause-grid items-start gap-y-10">
			<div className="col-span-12 lg:col-start-7 lg:col-span-6 lg:row-start-1 min-w-0">
				<div aria-live="polite" className="sm:min-h-56"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">{text.title}</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-5">{text.says}</p></div>
				<button onClick={() => { setI((i + 1) % 3); swap(); }} className={MAIN + " mt-6"} style={{ background: ACCENT, color: "var(--color-ink)" }}>{text.next}</button>
			</div>
			<div className="col-span-12 lg:col-span-5 lg:row-start-1 lg:row-span-2 min-w-0"><Squares lit={lit} label={`${lit.size.toLocaleString("en")} of ${TOTAL} steps ran.`} /></div>
			<div className="col-span-12 lg:col-start-7 lg:col-span-6 min-w-0">
				<p className="voice-system text-base opacity-75">The sentence</p>
				<p className="voice-editorial text-2xl sm:text-3xl leading-snug mt-1">A holds red. B holds green. A holds <span style={{ color: ACCENT }}>…</span></p>
				<p className="voice-system text-base opacity-75 mt-6">What the AI thinks comes next</p>
				<div className="mt-3 space-y-3">
					{(i === 1 ? RUN.after : RUN.before).slice(0, 3).map(([t, p], n) => (
						<div key={n}>
							<p className="flex justify-between voice-system text-lg"><span>{plain(t)}</span><span>{Math.round(p)}%</span></p>
							<div className="h-3 mt-1" style={{ width: p + "%", background: n ? QUIET : ACCENT, transition: "width var(--motion-considered) var(--ease-hause)" }} />
						</div>
					))}
				</div>
				<p className="voice-system text-base leading-relaxed opacity-75 mt-5 sm:min-h-14">{i === 1 ? "The answer got worse. We broke it on purpose, to see what that step was doing." : "The right answer is red, so its best guess is wrong. That is really what it said."}</p>
			</div>
		</div>
	);
}

/** The steps that could be made simpler without changing a wire. */
export function GlimmerSimpler() {
	const [on, setOn] = useState(false);
	const lit = useMemo(() => new Set(GLIMMER.filter((s) => s.simpler).map((s) => s.id)), []);
	return (
		<div>
			<Squares lit={on ? lit : new Set()} label={on ? `${lit.size} steps made simpler, two in every layer.` : "All the steps."} />
			<button aria-pressed={on} onClick={() => { setOn(!on); swap(); }} className={MAIN + " mt-8"} style={{ background: ACCENT, color: "var(--color-ink)" }}>{on ? "Hide them" : `Show me the ${lit.size} steps`}</button>
		</div>
	);
}
