"use client";

import { useEffect, useState } from "react";
import { swap } from "@chrishayuk/hause/sound";
import { BLOCK, CLOSE, MAZE, SIDE, wall, wayOut } from "@/data/games";
import { games, type Games } from "@/lib/games";

const A = "var(--color-accent)", QUIET = "var(--color-mist)";

/** The shortest way out of a maze. Knotrail itself works it out, compiled for the browser. */
export function MazePicture() {
	const [play, setPlay] = useState<Games | null>(null);
	const [walls, setWalls] = useState(MAZE);
	const [steps, setSteps] = useState<number[] | null>(null);
	const [ran, setRan] = useState<number | null>(null);
	const [failed, setFailed] = useState(false);
	useEffect(() => {
		let gone = false;
		games().then((g) => { if (!gone) { setPlay(g); setSteps(g.maze(MAZE).steps); } }).catch(() => !gone && setFailed(true));
		return () => { gone = true; };
	}, []);
	if (failed) return <p className="voice-system text-lg">This browser couldn&apos;t load the demo. Reload the page, or try another browser.</p>;
	const set = (next: string) => {
		if (!play) return;
		const got = play.maze(next);
		setWalls(next); setSteps(got.steps); setRan(got.ran); swap();
	};
	const path = steps ? wayOut(steps) : [], once = wall(MAZE, BLOCK, true), twice = wall(once, CLOSE, true);
	const [label, next] = walls === MAZE ? (ran === 0 ? ["Block it in two places", twice] : ["Block the way", once]) : walls === once ? ["Take the wall away", MAZE] : ["Start again", MAZE];
	const title = !steps ? "Finding the way out." : path.length ? `${path.length - 1} steps to the way out.` : "There is no way out.";
	const says = ran === null ? "The orange line is the shortest way. Each number says how far that square is from the way out."
		: ran === 0 ? "The old way is back. Knotrail remembered it, so it worked nothing out again."
		: path.length ? "The numbers changed, and the way out changed with them." : "Squares that are cut off have no number. None of them hangs on to an old answer.";
	return (
		<div>
			<div className="grid grid-cols-9 gap-px border-2 max-w-[34rem]" style={{ borderColor: "var(--fg)" }} role="group" aria-label="Maze">
				{[...walls].map((w, at) => {
					const up = w === "1", on = path.includes(at), end = at === 0 || at === SIDE * SIDE - 1, far = steps?.[at] ?? -1;
					const place = `row ${Math.floor(at / SIDE) + 1}, column ${(at % SIDE) + 1}`;
					return (
						<button key={at} disabled={!play || end} aria-pressed={up} onClick={() => set(wall(walls, at, !up))} aria-label={at === 0 ? "Start" : end ? "Way out" : `${place}: ${up ? "wall" : far < 0 ? "cut off" : far + " steps" + (on ? ", on the way" : "")}`}
							className="aspect-square min-w-0 flex items-center justify-center voice-system text-sm sm:text-lg leading-none" style={{ background: up ? QUIET : on ? A : "color-mix(in srgb, var(--fg) 7%, var(--bg))", color: on && !up ? "var(--color-ink)" : "var(--fg)", fontWeight: end ? 700 : undefined }}>
							{up ? "" : at === 0 ? "You" : end ? "Out" : far < 0 ? "" : <span style={{ opacity: on ? 1 : 0.75 }}>{far}</span>}
						</button>
					);
				})}
			</div>
			<div aria-live="polite" className="sm:min-h-28"><p className="voice-editorial text-4xl leading-none mt-8">{title}</p><p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{says}</p></div>
			<button onClick={() => set(next)} disabled={!play} className="voice-system text-lg font-medium min-h-14 px-8 mt-5 w-full sm:w-auto" style={{ background: A, color: "var(--color-ink)" }}>{play ? label : "Loading"}</button>
			<p className="voice-system text-base opacity-75 mt-5">Press any square to put up a wall or take one down.</p>
		</div>
	);
}
