"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { contender } from "@/data/zero/players";
import { ask, board, type Board, type Budget, think, type Thought } from "@/lib/zero/engine";

export type Seat = "human" | (string & {});
type Options = { seats: [Seat, Seat]; /** One clock for both, one number of simulations for both, or each player's own simulations. */ ms?: number; sims?: number; pace?: number; start?: string; running?: boolean };

/** A match as a line of columns. What is shown can be an earlier moment of it. */
export function useMatch({ seats, ms, sims, pace = 650, start = "", running: begin = false }: Options) {
	const [line, setLine] = useState(start), [at, setAt] = useState(start.length), [running, setRunning] = useState(begin);
	const [shown, setShown] = useState<{ line: string; board: Board } | null>(null);
	const [thoughts, setThoughts] = useState<Record<number, Thought>>({}), [live, setLive] = useState<Thought | null>(null), [error, setError] = useState("");
	const seen = line.slice(0, at), latest = at === line.length, first = seats[0], second = seats[1];
	const game = useRef(0);

	useEffect(() => {
		let on = true;
		board(seen).then((b) => on && setShown({ line: seen, board: b }), (e) => on && setError(String(e.message)));
		return () => { on = false; };
	}, [seen]);
	const ready = shown?.line === line && latest ? shown.board : null;
	const mover = [first, second][line.length % 2];
	useEffect(() => {
		if (!running || !ready || ready.over || mover === "human") return;
		const stop = new AbortController(), who = contender(mover), began = performance.now(), mine = game.current;
		const budget: Budget = ms ? { ms } : { sims: sims ?? who.sims ?? 1 };
		(async () => {
			const thought = await think(who.mind, line, budget, { signal: stop.signal, onProgress: (t) => !stop.signal.aborted && setLive(t) });
			await new Promise((r) => setTimeout(r, Math.max(0, pace - (performance.now() - began))));
			if (stop.signal.aborted || mine !== game.current) return;
			setLive(null);
			setThoughts((t) => ({ ...t, [line.length]: thought }));
			setLine(line + thought.best); setAt(line.length + 1);
		})().catch((e) => { if (!stop.signal.aborted) { setError(String(e.message)); setRunning(false); } });
		return () => { stop.abort(); setLive(null); };
	}, [running, ready, mover, line, ms, sims, pace]);

	const play = useCallback((column: number) => { setLine(line + column); setAt(line.length + 1); setRunning(true); }, [line]);
	const restart = useCallback((from = "", go = true) => { game.current++; setLine(from); setAt(from.length); setThoughts({}); setLive(null); setError(""); setRunning(go); }, []);
	return { line, at, setAt, running, setRunning, board: shown?.board ?? null, shownLine: shown?.line ?? "", ready, thoughts, live, error, mover, play, restart, latest };
}
export type Match = ReturnType<typeof useMatch>;

/** Some legal random moves that leave the game open. */
export async function opening(plies: number): Promise<string> {
	let line = "";
	while (line.length < plies) {
		const b = await board(line);
		if (b.over) { line = ""; continue; }
		line += b.legal[Math.floor(Math.random() * b.legal.length)];
	}
	return (await board(line)).over ? opening(plies) : line;
}
export type Verdict = { ply: number; before: number; after: number; best: number[] };
/** Exact results from the end of a game backwards, until a position is too large to solve in a page. */
export async function judge(line: string, onVerdict: (v: Verdict) => void, stopped: () => boolean) {
	for (let ply = line.length - 1; ply >= 0 && !stopped(); ply--) {
		const all = await ask<{ move: number; value: number | null }[]>(`truth ${line.slice(0, ply) || "-"} 600000`);
		if (all.some((m) => m.value === null)) return;
		const before = Math.max(...all.map((m) => m.value as number)), after = all.find((m) => m.move === Number(line[ply]))?.value;
		if (after === undefined || after === null) return;
		onVerdict({ ply, before, after, best: all.filter((m) => m.value === before).map((m) => m.move) });
	}
}
