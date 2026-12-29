"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import cases from "@/data/zero/cases.json";
import { ask, at as spot, type Board as Position, board as look, type Explained, type Knot, load, type Proof, prove, type Term } from "@/lib/zero/engine";
import { Board, landed } from "./Board";
import { count, Failed, Panel, signed, time } from "./Parts";
import { Pattern } from "./Pattern";

const DIR = "/zero/players/", STUDIED = DIR + "studied.txt", DIRECT = DIR + "direct.txt";
type Case = { at: string; on: string; off: string };
const CHANGED = (cases.removals as Case[]).filter((c) => c.on !== c.off).sort((a, b) => (a.on === b.on ? 0 : a.on === "W" ? -1 : 1));
const TINTS: [string, string] = ["var(--z-amber)", "var(--z-rival)"];
type Effect = { id: number; move: number; proof: string };
const says = (p: Proof | null) => (!p ? "Checking every defence…" : p.status === "W" ? "Wins against every legal defence" : p.status === "F" ? "Can be beaten or held" : "Too large to check here");

export function Inside() {
	const [mode, setMode] = useState<"176" | "free">("176"), [index, setIndex] = useState(0), [moves, setMoves] = useState(""), [gone, setGone] = useState<number[]>([]);
	const [position, setPosition] = useState<Position | null>(null), [whole, setWhole] = useState<Explained | null>(null), [cut, setCut] = useState<Explained | null>(null), [terms, setTerms] = useState<Term[]>([]);
	const [proofs, setProofs] = useState<[Proof | null, Proof | null]>([null, null]), [pick, setPick] = useState<number | null>(null), [knot, setKnot] = useState<Knot | null | "busy">(null), [effects, setEffects] = useState<Effect[] | "busy" | null>(null), [error, setError] = useState("");
	const file = mode === "176" ? STUDIED : DIRECT, root = mode === "176" ? CHANGED[index].at : "", line = root ? root + (moves ? "+" + moves : "") : moves;
	const off = gone.length ? gone.map((i) => "p" + i).join(",") : "-", stones = position ? position.cells.filter(Boolean).length : 0, provable = stones >= 16;
	const fail = (e: Error) => setError(e.message);

	useEffect(() => {
		let on = true;
		setTerms([]);
		load("load", file).then(() => ask<{ policy: Term[] }>("terms " + file)).then((t) => on && setTerms(t.policy), (e) => on && fail(e));
		return () => { on = false; };
	}, [file]);
	useEffect(() => {
		let on = true;
		setKnot(null); setEffects(null); setProofs([null, null]);
		(async () => {
			await load("load", file);
			const b = await look(line);
			if (!on) return;
			setPosition(b);
			if (b.over) { setWhole(null); setCut(null); return; }
			const [all, left] = await Promise.all(["-", off].map((g) => ask<Explained>(`explain ${file} ${g} ${spot(line)}`)));
			if (!on) return;
			setWhole(all); setCut(left);
			if (b.cells.filter(Boolean).length < 16) return;
			const before = await prove(file, line);
			if (on) setProofs([before, null]);
			const after = off === "-" ? before : await prove(file, line, off);
			if (on) setProofs([before, after]);
		})().catch((e) => on && fail(e));
		return () => { on = false; };
	}, [file, line, off]);

	const toggle = (id: number) => setGone((g) => (g.includes(id) ? g.filter((x) => x !== id) : [...g, id]));
	const open = (next: "176" | "free", i = 0) => { setMode(next); setIndex(i); setMoves(""); setGone([]); setPick(null); };
	const step = (more: string) => { setMoves(more); setPick(null); };
	// Without a rival move in between, the side to move at the root is the player.
	const zeroIs = mode === "176" ? (position && moves.length % 2 === 0 ? position.turn : position ? 3 - position.turn : 1) : position?.turn ?? 1;
	const tints: [string, string] = zeroIs === 1 ? TINTS : [TINTS[1], TINTS[0]];
	const now = cut ?? whole, chosen = pick ?? now?.best ?? 0, row = whole?.moves.find((m) => m.move === chosen);
	const fired = useMemo(() => [...(row?.fired ?? [])].sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])), [row]);
	const active = useMemo(() => new Set(whole?.moves.flatMap((m) => m.fired.map((f) => f[0]))), [whole]);
	// A pattern that is silent now can still decide a later move, so a guarantee depends on all of them.
	const trials = useMemo(() => (provable ? terms.map((_, i) => i) : [...active]), [provable, terms, active]);
	const missing = gone.filter((id) => !fired.some((f) => f[0] === id));

	const tryAll = useCallback(async () => {
		if (!whole) return;
		setEffects("busy");
		const found: Effect[] = [], base = provable ? (await prove(file, line)).status : "?";
		for (const id of trials) {
			const e = await ask<Explained>(`explain ${file} p${id} ${spot(line)}`), p = provable ? (await prove(file, line, "p" + id)).status : "?";
			if (e.best !== whole.best || p !== base) found.push({ id, move: e.best, proof: p === base ? "" : p === "W" ? "win gained" : p === "F" ? "win lost" : "unknown" });
		}
		setEffects(found);
	}, [whole, trials, file, line, provable]);
	const inKnotrail = async () => {
		setKnot("busy");
		try { setKnot(await ask<Knot>(`knot ${file} ${off} ${spot(line)}`)); } catch (e) { setKnot(null); fail(e as Error); }
	};
	const lost = proofs[0]?.status === "W" && proofs[1]?.status === "F", won = proofs[0]?.status === "F" && proofs[1]?.status === "W", refuted = proofs[1]?.status === "F" ? proofs[1].line : "";
	const moved = whole && cut && whole.best !== cut.best;
	return (
		<div className="z-play">
			<div className="z-stage">
				<div className="z-tabs" role="tablist" aria-label="Experiment">
					<button type="button" role="tab" aria-selected={mode === "176"} onClick={() => open("176")}>Computation 176</button>
					<button type="button" role="tab" aria-selected={mode === "free"} onClick={() => open("free")}>Your own position</button>
				</div>
				<Board cells={position?.cells ?? Array(42).fill(0)} colours={tints} line={position?.line} legal={position?.legal} last={position && moves ? landed(position.cells, Number(moves.at(-1))) : undefined} lean={now ? new Map(now.moves.map((m) => [m.move, m.share])) : undefined} best={now?.best} onPlay={position && !position.over ? (c) => step(moves + c) : undefined} />
				<div className="z-row">
					<button type="button" className="z-button" disabled={!moves} onClick={() => step(moves.slice(0, -1))}>Take back</button>
					{refuted && <button type="button" className="z-button" onClick={() => step(moves + refuted[0])}>Follow the game that beats it</button>}
					{gone.length > 0 && <button type="button" className="z-button" onClick={() => setGone([])}>Put everything back</button>}
				</div>
				{mode === "176" && <label className="z-field"><span>Position {index + 1} of {CHANGED.length}: removing 176 {CHANGED[index].on === "W" ? "loses" : "restores"} a guaranteed win</span><input type="range" min={0} max={CHANGED.length - 1} value={index} onChange={(e) => open("176", Number(e.target.value))} /></label>}
				<p className="z-note">{mode === "176" ? "These are the 21 positions of the study where removing one computation changed whether the win is guaranteed. It loses 18 and restores 3." : "Press a column to build any position. The larger a dot, the more the player leans to that column. From 16 stones on, the page checks the player against every defence."}</p>
				<Failed why={error} />
			</div>
			<div className="z-side">
				<section className="z-panel" aria-live="polite">
					<h2>What happens</h2>
					<dl className="z-compare">
						<div><dt>With everything it learned</dt><dd>{whole ? `Column ${whole.best + 1}` : "–"}</dd><dd className="z-dim">{provable ? says(proofs[0]) : "Too early to check every defence"}</dd></div>
						<div data-lost={lost || undefined} data-won={won || undefined}><dt>{gone.length ? `Without ${gone.join(", ")}` : "Nothing is switched off"}</dt><dd>{cut ? `Column ${cut.best + 1}` : "–"}</dd><dd className="z-dim">{provable ? says(proofs[1]) : "Too early to check every defence"}</dd></div>
					</dl>
					{mode === "176" && !gone.includes(176) && <button type="button" className="z-button z-primary" onClick={() => toggle(176)}>Remove computation 176</button>}
					{lost && <p className="z-lost">The win is no longer guaranteed. {moved ? "Its first move changed." : "Its first move is the same. A later one is not, and that is enough."}</p>}
					{won && <p className="z-won">Now it wins against every defence. The same removal that ruins other positions repairs this one.</p>}
				</section>
				<Panel title={`What fired for column ${chosen + 1}`} note="A pattern is drawn around the cell the move would fill, the diamond. Amber is its own stone, a filled grey one the opponent's, a ring an empty cell. A dashed ring accepts more than one of these.">
					<div className="z-tabs" role="group" aria-label="Column">{now?.moves.map((m) => <button key={m.move} type="button" aria-pressed={m.move === chosen} onClick={() => setPick(m.move)}>{m.move + 1}<small>{signed(m.score, 1)}</small></button>)}</div>
					<ul className="z-terms">
						{[...fired, ...missing.map((id): [number, number] => [id, terms[id]?.weight ?? 0])].map(([id, weight]) => terms[id] && (
							<li key={id} data-off={gone.includes(id) || undefined}>
								<Pattern term={terms[id]} />
								<div><b>{id}</b><span style={{ color: weight < 0 ? "var(--z-red)" : "var(--z-green)" }}>{signed(weight, 3)}</span><small>learned in generation {terms[id].born}{missing.includes(id) ? ", did not fire here" : ""}</small></div>
								<button type="button" className="z-button" aria-pressed={gone.includes(id)} onClick={() => toggle(id)}>{gone.includes(id) ? "Put back" : "Remove"}</button>
							</li>
						))}
						{whole && fired.length === 0 && missing.length === 0 && <li className="z-dim">Nothing fired. This column scores zero.</li>}
					</ul>
				</Panel>
				<Panel title="Which ones matter here?">
					<button type="button" className="z-button" disabled={!whole || effects === "busy"} onClick={() => void tryAll()}>{effects === "busy" ? "Removing each in turn…" : `Try ${provable ? "all" : "the"} ${trials.length}${provable ? "" : " that fired"}, one at a time`}</button>
					{Array.isArray(effects) && (effects.length ? <ul className="z-list">{effects.map((e) => <li key={e.id}><button type="button" onClick={() => setGone([e.id])}>Without {e.id}: column {e.move + 1}{e.proof && <b className={e.proof === "win lost" ? "z-lost" : "z-won"}>, {e.proof}</b>}</button></li>)}</ul> : <p>No single one changes the decision{provable ? " or the guarantee" : ""}. The others make up for it.</p>)}
				</Panel>
				<Panel title="Run it in Knotrail" note="What was learned is stored as a graph in a Knotrail v0.8.0 repository, in this page's memory, and run there. The provenance names every input and operation that led to the result.">
					<button type="button" className="z-button" disabled={knot === "busy" || !whole} onClick={() => void inKnotrail()}>{knot === "busy" ? "Building the graph…" : "Compute this decision in Knotrail"}</button>
					{knot && knot !== "busy" && <dl className="z-telemetry z-wide">
						<div><dt>Same bits as the fast player</dt><dd>{knot.same ? "yes" : "no"}</dd></div>
						<div><dt>Graph</dt><dd>{count(knot.operations)} operations, {count(knot.uses)} links</dd></div>
						<div><dt>Ran</dt><dd>{count(knot.ran)} in {time(knot.microseconds)}</dd></div>
						<div><dt>Commit</dt><dd>{knot.commit.slice(0, 16)}</dd></div>
						<div><dt>Provenance</dt><dd>{knot.provenance.slice(0, 16)}</dd></div>
					</dl>}
				</Panel>
			</div>
		</div>
	);
}
