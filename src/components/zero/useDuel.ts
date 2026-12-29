"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DEFEAT, WITNESS } from "@/data/zero/witness";
import { choose } from "@/lib/zero/engine";
import { replay } from "@/lib/zero/replay";

/** Zero to move at 17 stones, against a visitor, from the same position every time. Zero's moves are always computed here. */
export function useDuel() {
	const [after, setAfter] = useState(false), [line, setLine] = useState(WITNESS), [recorded, setRecorded] = useState(false), [tried, setTried] = useState<Record<number, number>>({}), [error, setError] = useState("");
	const board = useMemo(() => replay(line), [line]), done = line.slice(WITNESS.length), over = board.line.length > 0 || line.length === 42, won = board.line.length > 0 ? (line.length % 2 === 0 ? "zero" : "you") : null;
	const zeros = line.length % 2 === 1 && !over, yours = !zeros && !over;
	const reset = useCallback(() => { setLine(WITNESS); setRecorded(false); }, []);
	/** The other player sits down at the same position. */
	const seat = useCallback((next: boolean) => { setAfter(next); reset(); }, [reset]);
	const play = useCallback((column: number) => setLine((l) => l + column), []);
	const legal = useMemo(() => [0, 1, 2, 3, 4, 5, 6].filter((c) => !over && !board.cells[35 + c]), [board, over]);
	useEffect(() => {
		if (!zeros) return;
		let on = true;
		const wait = new Promise((r) => setTimeout(r, 550));
		choose(after ? "direct" : "filter", line).then(async ({ column }) => { await wait; if (on) setLine(line + column); }, (e) => on && setError(e.message));
		return () => { on = false; };
	}, [zeros, line, after]);
	// The recorded defence goes on for as long as Zero answers as it did in the record.
	useEffect(() => {
		if (!recorded || !yours) return;
		if (!DEFEAT.startsWith(done) || !DEFEAT[done.length]) { setRecorded(false); return; }
		const next = setTimeout(() => play(Number(DEFEAT[done.length])), 1100);
		return () => clearTimeout(next);
	}, [recorded, yours, done, play]);
	// The new player wins at once against every defence, so three moves say it all.
	useEffect(() => { if (after && won === "zero" && done.length === 3) setTried((t) => ({ ...t, [Number(done[1])]: Number(done[2]) })); }, [after, won, done]);
	return { after, seat, line, done, board, over, won, zeros, yours, legal, play, reset, tried, forget: () => setTried({}), recorded, replayDefeat: () => { seat(false); setRecorded(true); }, error };
}
export type DuelState = ReturnType<typeof useDuel>;
