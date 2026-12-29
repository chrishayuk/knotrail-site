"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Game } from "@/lib/zero/miner";
import type { Order, Progress } from "@/lib/zero/miner.worker";

/** The whole search over every candidate, on new random games, in a worker. */
export function useMiner() {
	const [found, setFound] = useState<Progress | null>(null), [busy, setBusy] = useState(false), [error, setError] = useState(""), worker = useRef<Worker | null>(null);
	const clear = useCallback(() => { worker.current?.terminate(); worker.current = null; setFound(null); setBusy(false); setError(""); }, []);
	useEffect(() => () => worker.current?.terminate(), []);
	const run = useCallback(({ w, h, k, gravity }: Game, games: number, seed: number) => {
		clear(); setBusy(true);
		const mine = new Worker(new URL("../../lib/zero/miner.worker.ts", import.meta.url), { type: "module" });
		worker.current = mine;
		mine.onmessage = ({ data }: MessageEvent<Progress>) => { setFound(data); if (data.last) { setBusy(false); mine.terminate(); } };
		mine.onerror = () => { setBusy(false); setError("The search did not start."); };
		mine.postMessage({ game: { w, h, k, gravity }, games, seed } satisfies Order);
	}, [clear]);
	return { found, busy, error, run, clear };
}
