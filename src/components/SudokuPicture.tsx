"use client";

import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "@chrishayuk/hause/figure";
import { refuse, swap, tick } from "@chrishayuk/hause/sound";
import { Behind, Dots, timed, type Dot, type Version, type Wire } from "@/components/Behind";
import { load, type Reply, type Square } from "@/lib/sudoku";
import { inGroup, put, PUZZLE, RIGHT, SPOT, squareName, WRONG } from "@/data/sudoku";

const ACCENT = "var(--color-accent)", QUIET = "var(--color-mist)";
type Done = "start" | "added" | "back" | "refused" | "own";
/** Each cell reads its row, column and box. The box stands beside the middle cell. */
const place = (c: number) => ({ x: 20 + (c % 9) * 38, y: 20 + Math.floor(c / 9) * 38 });
const GROUPS: Dot[] = Array.from({ length: 27 }, (_, g): Dot => ({ id: 101 + g, shape: "round", ...(g < 9 ? { x: 372, y: 20 + g * 38 } : g < 18 ? { x: 20 + (g - 9) * 38, y: 372 } : { x: 77 + ((g - 18) % 3) * 114, y: 77 + Math.floor((g - 18) / 3) * 114 }) }));
const WIRES: Wire[] = Array.from({ length: 81 }, (_, c) => c).flatMap((c): Wire[] => { const y = Math.floor(c / 9), x = c % 9; return [[c + 1, 101 + y], [c + 1, 110 + x], [c + 1, 119 + Math.floor(y / 3) * 3 + Math.floor(x / 3)]]; });
const filled = (cells: Square[]) => cells.filter((c) => c.digit).length;
const a = (d: number) => (d === 8 ? "an 8" : "a " + d);

function clashText(r: Extract<Reply, { clash: string }>): string {
	const group = r.node > 100 ? r.node - 101 : 0;
	if (r.clash === "twice") return `There would be two ${r.digit}s ${inGroup(group)}.`;
	if (r.clash === "nowhere") return `There would be nowhere left ${inGroup(group)} for ${a(r.digit)}.`;
	return `No number would fit in ${squareName(r.node - 1)}.`;
}

/** A Sudoku solved by Knotrail itself, compiled for the browser. Every number shown comes from it. */
export function SudokuPicture() {
	const engine = useRef<((board: string) => Reply) | null>(null);
	const [board, setBoard] = useState(PUZZLE);
	const [cells, setCells] = useState<Square[] | null>(null);
	const [ran, setRan] = useState(0);
	const [step, setStep] = useState(Infinity);
	const [picked, setPicked] = useState<number | null>(null);
	const [done, setDone] = useState<Done>("start");
	const [news, setNews] = useState({ title: "", says: "" });
	const [nodes, setNodes] = useState<number[]>([]);
	const [versions, setVersions] = useState<Version[]>([]);
	const [failed, setFailed] = useState(false);
	const [before, setBefore] = useState<number>(0);

	useEffect(() => {
		let gone = false;
		(async () => {
			const file = await fetch("/sudoku.wasm");
			if (!file.ok) throw new Error("missing");
			const play = await load(await file.arrayBuffer());
			const [first, ms] = timed(() => play(PUZZLE));
			if (gone || !("cells" in first)) return;
			engine.current = play;
			setCells(first.cells);
			setVersions([{ name: `${filled(first.cells)} squares filled`, ran: null, kept: 0, ms }]);
		})().catch(() => !gone && setFailed(true));
		return () => { gone = true; };
	}, []);

	const last = cells ? Math.max(...cells.map((c) => c.at)) : 0;
	useEffect(() => {
		if (step >= last) return;
		const id = setTimeout(() => setStep(step + 1), 260);
		return () => clearTimeout(id);
	}, [step, last]);

	function play(next: string, how: Done, start?: string) {
		if (!engine.current || !cells) return;
		const run = engine.current, [reply, ms] = timed(() => run(next));
		if ("cells" in reply) {
			const was = cells.filter((c) => c.digit).length, now = reply.cells.filter((c) => c.digit).length;
			setNodes(reply.nodes); setVersions((v) => [...v, { name: `${now} squares filled`, ran: reply.ran, kept: reply.kept, ms }]);
			setBefore(was); setCells(reply.cells); setBoard(next); setRan(reply.ran); setDone(how);
			setStep(now > was && !reducedMotion() ? 0 : Infinity);
			const more = now - was - (how === "added" || how === "own" ? 1 : 0);
			setNews(
				how === "start" ? { title: "", says: "" }
				: how === "back" ? { title: "Back to where it was.", says: reply.ran === 0 ? "Every number that came from yours has gone. Knotrail remembered the earlier board, so it ran nothing." : "Every number that came from yours has gone." }
				: more > 0 ? { title: now === 81 ? "Solved." : `${more} more filled in.`, says: `Your one number settled ${more} other${more === 1 ? "" : "s"}. Press any orange number to see why it has to be there.` }
				: { title: "It fits, for now.", says: "Nothing else follows from it yet. Knotrail doesn't guess, so it waits for another number." });
			swap();
			return;
		}
		refuse();
		// The engine has already gone back. Show the board it kept.
		if (start) engine.current(start);
		setDone(how === "own" ? "own" : "refused");
		setStep(Infinity);
		setNews("clash" in reply ? { title: "That can't be right.", says: clashText(reply) + " So Knotrail refused it, and nothing on the board changed." } : { title: "Something went wrong.", says: "The board was not changed." });
	}

	if (failed) return <p className="voice-system text-lg">This browser couldn&apos;t load the puzzle. Try another one, or reload the page.</p>;

	const shown = (c: Square) => c.digit !== 0 && c.at <= step;
	const picks = picked !== null ? cells?.[picked] : undefined;
	const given = (c: number) => board[c] !== "0";
	const mine = (c: number) => given(c) && PUZZLE[c] === "0";
	const because = picks && picked !== null && !given(picked) && picks.digit ? picks.by : [];
	const settling = step < last;

	const guide = {
		start: { title: "This Sudoku is stuck.", says: "Every row, column and box needs the numbers 1 to 9, once each. Knotrail filled in the two orange numbers. Without guessing, it can't go further. Give it one more.", next: `Put ${a(RIGHT)} in the marked square`, go: () => play(put(PUZZLE, SPOT, RIGHT), "added") },
		added: { ...news, next: "Take it out again", go: () => play(PUZZLE, "back") },
		back: { ...news, next: `Now try ${a(WRONG)}, which is wrong`, go: () => play(put(PUZZLE, SPOT, WRONG), "refused", PUZZLE) },
		refused: { ...news, next: "Start again", go: () => play(PUZZLE, "start") },
		own: { ...news, next: "Start again", go: () => play(PUZZLE, "start") },
	}[done];
	const why = picks && picked !== null && !given(picked) && picks.digit
		? picks.why === -3 ? `It's ${a(picks.digit)} because the other eight numbers are already used in its row, column or box. The shaded squares show where.`
			: `It's ${a(picks.digit)} because no other square ${inGroup(picks.why)} can be ${a(picks.digit)}. The shaded squares rule the others out.`
		: null;

	return (
		<div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-10 lg:gap-16 items-start">
			<div className="grid grid-cols-9 w-full max-w-[34rem] border-2" style={{ borderColor: "var(--fg)" }} role="group" aria-label="Sudoku board" aria-busy={!cells}>
				{Array.from({ length: 81 }, (_, c) => {
					const cell = cells?.[c], on = given(c) || (cell ? shown(cell) : false), digit = given(c) ? board[c] : on ? cell!.digit : "";
					const spot = c === SPOT && !on && done !== "own", x = c % 9, y = Math.floor(c / 9);
					const tone = picked === c ? "color-mix(in srgb, var(--fg) 26%, var(--bg))" : because.includes(c) ? "color-mix(in srgb, var(--color-accent) 34%, var(--bg))" : "transparent";
					return (
						<button key={c} onClick={() => { setPicked(picked === c ? null : c); tick(); }} disabled={!cells} aria-pressed={picked === c}
							aria-label={`${squareName(c)}: ${digit === "" ? "empty" : digit + (given(c) ? (mine(c) ? ", yours" : ", given") : ", worked out")}`}
							className={`aspect-square min-w-0 flex items-center justify-center text-xl sm:text-3xl leading-none ${given(c) ? "voice-system font-semibold" : "voice-system"}`}
							style={{ background: tone, color: given(c) && !mine(c) ? "var(--fg)" : ACCENT, fontWeight: mine(c) ? 700 : undefined, boxShadow: spot || mine(c) ? `inset 0 0 0 2px ${ACCENT}` : undefined, borderRight: x === 8 ? 0 : x % 3 === 2 ? "2px solid var(--fg)" : `1px solid color-mix(in srgb, ${QUIET} 55%, transparent)`, borderBottom: y === 8 ? 0 : y % 3 === 2 ? "2px solid var(--fg)" : `1px solid color-mix(in srgb, ${QUIET} 55%, transparent)` }}>
							{digit === "" && spot ? <span aria-hidden="true">?</span> : digit}
						</button>
					);
				})}
			</div>
			<div>
				<div aria-live="polite" className="lg:min-h-52">
					<h2 className="voice-editorial text-4xl sm:text-5xl leading-none">{settling ? "It follows, and follows." : guide.title}</h2>
					<p className="voice-system text-lg leading-relaxed opacity-85 mt-5">{settling ? `Step ${step} of ${last}. Each new number helps to settle the next.` : guide.says}</p>
				</div>
				<button onClick={() => { setPicked(null); guide.go(); }} disabled={!cells || settling} className="voice-system text-lg font-medium min-h-14 px-8 py-3 mt-6 w-full sm:w-auto disabled:opacity-60" style={{ background: ACCENT, color: "var(--color-ink)" }}>{cells ? guide.next : "Loading the puzzle"}</button>
				{!settling && last > 0 && done === "added" && <button onClick={() => { setPicked(null); setStep(0); }} className="voice-system text-lg min-h-14 px-6 mt-3 sm:mt-6 sm:ml-3 w-full sm:w-auto border" style={{ borderColor: QUIET }}>Watch it again</button>}
				<div className="border-t mt-10 pt-6 min-h-52" style={{ borderColor: QUIET }}>
					{picked === null ? <p className="voice-system text-lg leading-relaxed opacity-75">Or play it yourself. Press any square.</p>
						: why ? <p className="voice-system text-lg leading-relaxed" aria-live="polite">{why}</p>
						: given(picked) && !mine(picked) ? <p className="voice-system text-lg leading-relaxed">This number came with the puzzle.</p>
						: <>
							<p className="voice-system text-lg leading-relaxed">{mine(picked) ? "You put this here. Change it, or take it out." : "Which number goes here?"}</p>
							<div className="grid grid-cols-5 gap-2 mt-4 max-w-sm">
								{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <button key={d} disabled={settling || board[picked] === String(d)} onClick={() => play(put(board, picked, d), "own", board)} aria-label={`Put ${a(d)} in ${squareName(picked)}`} className="voice-system text-xl min-h-12 border disabled:opacity-40" style={{ borderColor: QUIET }}>{d}</button>)}
								{mine(picked) && <button disabled={settling} onClick={() => play(put(board, picked, 0), "back")} className="voice-system text-base min-h-12 border" style={{ borderColor: QUIET }}>Clear</button>}
							</div>
						</>}
				</div>
				{done !== "start" && !settling && ran > 0 && before < 81 && <p className="voice-system text-base opacity-70">For that, Knotrail ran {ran.toLocaleString("en-GB")} small checks in your browser.</p>}
			</div>
			<div className="lg:col-span-2">
				<Behind things={108} links={486} code="sudoku/src/lib.rs" versions={versions} waiting={cells ? `${81 - filled(cells)} squares` : undefined} says="Small squares are the board. Round ones are its rows, columns and boxes. Squares and groups read each other, so each line is two links. A square with too little to go on waits until something it reads changes.">
					<Dots width={392} height={392} r={7} label="81 squares joined to 9 rows, 9 columns and 9 boxes" wires={WIRES} dots={[...Array.from({ length: 81 }, (_, c): Dot => ({ id: c + 1, ...place(c), ran: nodes.includes(c + 1), on: Boolean(cells?.[c].digit) })), ...GROUPS.map((g) => ({ ...g, ran: nodes.includes(g.id) }))]} />
				</Behind>
			</div>
		</div>
	);
}
