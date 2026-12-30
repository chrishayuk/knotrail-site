"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FOUND, TRAPS } from "@/data/zero/tactic";
import { replay } from "@/lib/zero/replay";
import type { Tactic } from "@/lib/zero/tactic";
import { Board } from "./Board";
import { More } from "./More";
import { count, Failed } from "./Parts";
import { Shape } from "./Shape";

const list = (names: string[]) => (names.length < 2 ? names[0] ?? "" : names.slice(0, -1).join(", ") + " and " + names.at(-1));
const Y = [46, 150, 254];
/** The part of the stored graph that matters for this move. Everything drawn comes from what the graph holds now. */
function Picture({ now, move }: { now: Tactic; move: number }) {
	const lines = now.tactic ? now.columns[now.prefers?.[0] ?? move].lines : [], speaks = Boolean(now.prefers?.length), rows = lines.length === 1 ? [150] : lines.map((_, i) => 80 + (140 * i) / (lines.length - 1));
	const wire = (x1: number, y1: number, x2: number, y2: number, on: boolean, key: string) => <path key={key} className="z-wire" data-on={on || undefined} d={`M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`} />;
	const box = (x: number, y: number, w: number, on: boolean, text: string[], key: string) => <g key={key} className="z-knot" data-on={on || undefined}><rect x={x} y={y - 27} width={w} height="54" rx="10" />{text.map((t, i) => <text key={t} x={x + w / 2} y={y + 6 + (i - (text.length - 1) / 2) * 20}>{t}</text>)}</g>;
	return (
		<svg className="z-graph" viewBox="0 0 640 300" role="img" aria-label={speaks ? `The tactic uses ${list(lines.map((l) => `a ${FOUND[l.pattern].name.toLowerCase()} line that would be finished in column ${(l.finish % 7) + 1}`))}, and asks for column ${move + 1}.` : "The tactic has nothing to say, so Zero plays as it did before."}>
			{lines.map((l, i) => [wire(130, Y[l.pattern], 176, rows[i], true, "p" + i), wire(326, rows[i], 372, 150, speaks, "t" + i)])}
			{wire(502, 150, 540, 150, speaks, "m")}
			{FOUND.map((f, k) => box(4, Y[k], 126, now.patterns[k], [f.name], f.name))}
			{lines.map((l, i) => box(176, rows[i], 150, true, ["Can finish in", "column " + ((l.finish % 7) + 1)], "l" + i))}
			{box(372, 150, 130, now.tactic && speaks, now.tactic ? ["Two places", "to win"] : ["Taken out"], "tactic")}
			{box(540, 150, 96, true, ["Column", String(move + 1)], "move")}
		</svg>
	);
}
/** Three patterns and the tactic that was built from them, stored in Knotrail. Take any of them out. */
export function TacticGraph({ small = false }: { small?: boolean }) {
	const [trap, setTrap] = useState(0), [now, setNow] = useState<Tactic | null>(null), [busy, setBusy] = useState(true), [error, setError] = useState(""), [did, setDid] = useState(""), worker = useRef<Worker | null>(null), room = useRef<HTMLDivElement>(null);
	const { moves, needs } = TRAPS[trap], board = useMemo(() => replay(moves), [moves]), turn = 1 + (moves.length % 2), tints: [string, string] = turn === 1 ? ["var(--z-amber)", "var(--z-rival)"] : ["var(--z-rival)", "var(--z-amber)"];
	const ask = useCallback((requests: string[], what: string) => { setBusy(true); setDid(what); worker.current?.postMessage(requests); }, []);
	useEffect(() => {
		// The program is a megabyte. Fetch it when the reader comes near.
		const near = new IntersectionObserver((seen) => {
			if (!seen.some((s) => s.isIntersecting)) return;
			near.disconnect();
			const w = new Worker(new URL("../../lib/zero/tactic.worker.ts", import.meta.url), { type: "module" });
			worker.current = w;
			w.onmessage = ({ data }) => { setBusy(false); if (data.error) setError(data.error); else setNow(data.said); };
			w.onerror = () => { setBusy(false); setError("The graph did not start."); };
			w.postMessage(["look " + TRAPS[0].moves]);
		}, { rootMargin: small ? "0px" : "400px" });
		near.observe(room.current!);
		return () => { near.disconnect(); worker.current?.terminate(); worker.current = null; };
	}, [small]);
	const out = now ? [...now.patterns.flatMap((on, k) => (on ? [] : [String(k)])), ...(now.tactic ? [] : ["tactic"])] : [];
	const names = out.map((k) => (k === "tactic" ? "the tactic" : `the ${FOUND[Number(k)].name.toLowerCase()} pattern`));
	const open = (i: number) => { setTrap(i); ask([...out.map((k) => "switch " + k), "look " + TRAPS[i].moves], ""); };
	const speaks = Boolean(now?.prefers?.length), shown = now?.columns[now.after], cell = now ? board.cells.findIndex((v, i) => !v && i % 7 === now.after) : -1, cells = [...board.cells];
	if (cell >= 0) cells[cell] = turn;
	const button = (key: string, on: boolean, name: string, what: React.ReactNode) => <button key={key} type="button" className="z-part" aria-pressed={on} disabled={!now || busy} onClick={() => ask(["switch " + key], on ? `Took out ${name}` : `Put back ${name}`)}>{what}<small>{on ? "Take out" : "Put back"}</small></button>;
	return (
		<div className="z-play" ref={room}>
			<div className="z-stage">
				<Board cells={cells} colours={tints} ring={cell >= 0 ? [cell] : []} links={speaks ? shown?.lines.map((l) => ({ cells: l.cells })) : []} targets={speaks ? shown?.cells : []} label={now ? `Zero plays column ${now.after + 1}.` : "A position"} />
				<p className="z-status" aria-live="polite">{!now ? "Building the graph…" : speaks ? "Two ways to win. You can block one." : `Without ${list(names)}, it plays column ${now.after + 1}.`}</p>
				{!small && <div className="z-tabs" role="group" aria-label="Position">{TRAPS.map((t, i) => <button key={t.name} type="button" aria-pressed={i === trap} disabled={busy} onClick={() => open(i)}>{t.name}</button>)}</div>}
				<Failed why={error} />
			</div>
			<div className="z-side">
				<section className="z-panel">
					{now ? <Picture now={now} move={now.after} /> : <div className="z-graph" />}
					<div className="z-take" role="group" aria-label="Parts of the graph">
						{FOUND.map((f, k) => button(String(k), now?.patterns[k] ?? true, `the ${f.name.toLowerCase()} pattern`, <><Shape cells={f.cells} size={40} /><b>{f.name}</b></>))}
						{button("tactic", now?.tactic ?? true, "the tactic", <b>The tactic, built from them</b>)}
					</div>
					<p className="z-large">{!now ? " " : speaks ? (out.length ? "It still works." : "Take out a pattern.") : now.tactic ? "The tactic has nothing left to stand on." : "Back to the earlier Zero."}</p>
					<p>{!now ? " " : speaks ? (out.length ? `The tactic does not need ${list(names)} here.` : `Here the tactic stands on ${list(needs.map((k) => FOUND[k].name.toLowerCase() + "s"))}. With it, Zero wins against every defence.`) : `So Zero plays column ${now.before + 1}, the move of the earlier player, which let this win slip.`}</p>
				</section>
				<section className="z-panel" aria-label="What Knotrail did">
					<dl className="z-telemetry z-wide">
						<div><dt>{did || "First look"}</dt><dd>{now ? (now.ran ? `${count(now.ran)} of ${count(now.operations)} operations ran` : "nothing had to run") : "–"}</dd></div>
						<div><dt>Commit {now?.history.length ?? ""}</dt><dd>{now?.history.at(-1)?.commit.slice(0, 16) ?? "–"}</dd></div>
					</dl>
					{!small && <p className="z-note">Everything here is stored in Knotrail. It knows what depends on what, so a change runs only the part that it reaches, and every change can be taken back.</p>}
				</section>
				{!small && <><More title="Its history">
					<ol className="z-history">{now?.history.map((h) => <li key={h.commit}><code>{h.commit.slice(0, 10)}</code> {h.why}</li>)}</ol>
					<p className="z-note">Taking out the tactic is Knotrail&apos;s revert of the commit that added it. Putting it back reverts the revert.</p>
				</More>
				<More title="What is in this graph, and what is not">
					<p>42 cells, 3 patterns, the 69 places where they fit on the board, and the tactic. They live in a Knotrail 0.8.0 repository in this page&apos;s memory.</p>
					<p>The search that found the patterns and chose the tactic ran before, outside Knotrail. This graph holds its result.</p>
					<p>Zero III scores its moves, and applies an earlier filter, in ordinary Rust. The filter also uses the three patterns, and it stays as it is whatever you take out here. With nothing taken out, the graph gives exactly the scores of the frozen Zero III{now && !out.length && <>: {now.same ? "checked just now for this position" : <b className="z-lost">but not here</b>}</>}. It did so in all 99,248 open positions of its championship games and proofs.</p>
				</More></>}
			</div>
		</div>
	);
}