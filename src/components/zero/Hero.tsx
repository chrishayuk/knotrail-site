"use client";
import { useEffect, useRef, useState } from "react";
import { Board, landed } from "./Board";
import { colours, Failed, lean, nameOf, SeatCard } from "./Parts";
import { opening, type Seat, useMatch } from "./useMatch";

const SEATS: [Seat, Seat] = ["iii-guided", "neural-s"];
/** A real game, computed while it is watched. It plays only while it is on the screen. */
export function Hero() {
	const [seats, setSeats] = useState(SEATS), [visible, setVisible] = useState(false), [wanted, setWanted] = useState<boolean | null>(null), box = useRef<HTMLDivElement>(null);
	const match = useMatch({ seats, pace: 1000 }), { board, line, thoughts, live, running, ready } = match;
	const over = Boolean(ready?.over);
	useEffect(() => {
		setWanted(!matchMedia("(prefers-reduced-motion: reduce)").matches);
		const watch = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
		if (box.current) watch.observe(box.current);
		return () => watch.disconnect();
	}, []);
	const { setRunning, restart } = match;
	useEffect(() => { setRunning(Boolean(wanted && visible)); }, [wanted, visible, setRunning]);
	useEffect(() => {
		if (!over || !wanted || !visible) return;
		const next = setTimeout(async () => { const from = await opening(2); setSeats(([a, b]) => [b, a]); restart(from); }, 5000);
		return () => clearTimeout(next);
	}, [over, wanted, visible, restart]);
	const tints = colours(seats), turn = board && !board.over ? board.turn - 1 : -1;
	const last = (seat: number) => { for (let p = line.length - 1; p >= 0; p--) if (p % 2 === seat && thoughts[p]) return thoughts[p]; };
	return (
		<div ref={box} className="z-hero-match">
			<p className="z-live"><b>Live demonstration</b> Zero III against Neural S, a small network trained here. Not the championship opponent.</p>
			<Board cells={board?.cells ?? Array(42).fill(0)} colours={tints} line={board?.line} legal={board?.legal} last={board && line ? landed(board.cells, Number(line.at(-1))) : undefined} lean={turn >= 0 ? lean(live) : undefined} best={turn >= 0 ? live?.best : undefined} tint={tints[Math.max(0, turn)]} label="A live game between Zero III Guided and a neural network" />
			<div className="z-seats">{seats.map((s, i) => <SeatCard key={i} seat={s} colour={tints[i]} turn={turn === i} thinking={turn === i && running} thought={(turn === i && live) || last(i)} />)}</div>
			<div className="z-row">
				<button type="button" className="z-button" onClick={() => setWanted(!wanted)}>{wanted ? "Pause" : "Play"}</button>
				<p className="z-dim" aria-live="polite">{over && board ? (board.winner ? `${nameOf(seats[board.winner - 1])} wins.` : "A draw.") : "Both are thinking in your browser, 100 simulations a move."}</p>
			</div>
			<Failed why={match.error} />
		</div>
	);
}