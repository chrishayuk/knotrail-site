"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import records from "@/data/zero/discovery.json";
import { OPENED } from "@/data/zero/witness";
import { Observations, random, read, unfinished } from "@/lib/zero/miner";
import { replay } from "@/lib/zero/replay";
import { opened } from "@/lib/zero/rule";
import { Board } from "./Board";
import { Defences, first } from "./Duel";
import { count, Failed } from "./Parts";
import { Shape } from "./Shape";
import { useDuel } from "./useDuel";

const RECORD = records.find((r) => r.id === "7x6-k4-gravity") as (typeof records)[number], KEPT = RECORD.runs[RECORD.runs.length - 1].shapes;
const GAME = { w: 7, h: 6, k: 4, gravity: true }, SHARED = replay(OPENED), OPTIONS = opened(SHARED.cells, 1);
const PLAIN: [string, string] = ["var(--z-amber)", "var(--z-rival)"], YOURS: [string, string] = ["var(--z-human)", "var(--z-amber)"];
/** What each scene says before and after it is asked for more. Nothing of the second part is drawn before that. */
const SCENES = [
	{ id: "seen", title: "An unfinished game", more: "The next move ended it. Zero never sees that move." },
	{ id: "shapes", title: "What is always missing?", more: "Three shapes. Nobody told it about lines." },
	{ id: "shared", title: "Two lines. How many answers?", more: "One. A single stone stops both." },
	{ id: "apart", title: "The same position, another move", more: "Two cells. One stone cannot fill both." },
	{ id: "duel", title: "Can you stop it?", more: "It left two cells to finish in." },
] as const;

/** The discovery, for a room or a camera. Every step waits to be asked for. */
export function Stage() {
	const [at, setAt] = useState(0), [told, setTold] = useState(false), [game, setGame] = useState(0), [help, setHelp] = useState(true), box = useRef<HTMLDivElement>(null), duel = useDuel();
	const seen = useMemo(() => { const next = random(1); return new Observations(7, 6, Array.from({ length: 24 }, () => unfinished(GAME, next))); }, []);
	const scene = SCENES[at], isDuel = scene.id === "duel", { seat, reset, replayDefeat, play, yours, recorded, after, done } = duel;
	const go = useCallback((to: number) => { if (to < 0 || to >= SCENES.length) return; setAt(to); setTold(false); if (SCENES[to].id === "duel") seat(false); }, [seat]);
	const next = useCallback(() => { if (!told && !isDuel) setTold(true); else go(at + 1); }, [told, isDuel, go, at]);
	const back = useCallback(() => { if (told && !isDuel) setTold(false); else go(at - 1); }, [told, isDuel, go, at]);
	const full = useCallback(() => { if (document.fullscreenElement) void document.exitFullscreen(); else box.current?.requestFullscreen?.().catch(() => {}); }, []);
	useEffect(() => {
		const press = (e: KeyboardEvent) => {
			if (e.metaKey || e.ctrlKey || e.altKey) return;
			const key = e.key.toLowerCase(), onButton = e.target instanceof HTMLButtonElement;
			const act: Record<string, () => void> = {
				arrowright: next, arrowleft: back, f: full, h: () => setHelp((v) => !v), c: () => setTold((v) => !v),
				...(onButton ? {} : { " ": next }),
				...(scene.id === "seen" ? { n: () => setGame((g) => (g + 1) % 24) } : {}),
				...(isDuel ? { r: reset, d: () => { setTold(false); replayDefeat(); }, s: () => { setTold(false); seat(!after); }, x: duel.forget } : {}),
			};
			if (isDuel && yours && !recorded && /^[1-7]$/.test(key) && duel.legal.includes(Number(key) - 1)) { e.preventDefault(); play(Number(key) - 1); return; }
			if (act[key]) { e.preventDefault(); act[key](); }
		};
		addEventListener("keydown", press);
		return () => removeEventListener("keydown", press);
	}, [next, back, full, scene.id, isDuel, reset, replayDefeat, seat, after, yours, recorded, play, duel]);

	let picture;
	if (scene.id === "seen") picture = <Board cells={seen.boards[game]} colours={PLAIN} label="An unfinished game" />;
	else if (scene.id === "shapes") picture = <div className="z-found">{told ? KEPT.map((m) => <Shape key={m} cells={read(m)} size={120} />) : <p className="z-score">{count(RECORD.candidates)}<small>candidates</small></p>}</div>;
	else if (scene.id === "duel") {
		const start = done.length === 1 ? first(done) : null, show = told && start;
		picture = <Board cells={duel.board.cells} colours={YOURS} line={duel.board.line} last={done ? duel.board.last : undefined} legal={duel.legal} links={show ? show.threats.map((t) => ({ cells: t.line })) : []} targets={show ? show.cells : []} onPlay={yours && !recorded ? play : undefined} label="Zero, in amber, against you" />;
	} else {
		const o = OPTIONS.find((v) => v.column === (scene.id === "shared" ? 2 : 3))!, cells = [...SHARED.cells];
		cells[o.cell] = 1;
		picture = <Board cells={cells} colours={PLAIN} last={o.cell} links={o.threats.map((t) => ({ cells: t.line }))} targets={told ? o.cells : []} label="A position from the experiment" />;
	}
	const ended = duel.won === "zero" ? "Zero wins." : duel.won === "you" ? "Zero is beaten." : duel.over ? "A draw." : null;
	return (
		<div className="z-theatre" ref={box}>
			<div className="z-screen" key={scene.id}>
				<div className="z-picture">{picture}</div>
				<div className="z-words" aria-live="polite">
					<h1>{isDuel && ended ? ended : scene.title}</h1>
					{isDuel ? <>
						<p className="z-who"><i style={{ background: "var(--z-amber)" }} />{after ? "Zero, with the new computation" : "Zero, the earlier player"}</p>
						{recorded && <p className="z-dim">Recorded defence</p>}
						{told && done.length > 0 && <p className="z-lede">{(first(done)?.cells.length ?? 0) > 1 ? scene.more : "It left a single cell to finish in."}</p>}
						{after && <Defences tried={duel.tried} />}
					</> : told && <p className="z-lede">{scene.more}</p>}
					<Failed why={duel.error} />
				</div>
			</div>
			{help && <div className="z-keys">
				<button type="button" onClick={back}><kbd>←</kbd> Back</button><button type="button" onClick={next}><kbd>→</kbd> Next</button>
				{scene.id === "seen" && <button type="button" onClick={() => setGame((g) => (g + 1) % 24)}><kbd>N</kbd> Another game</button>}
				{isDuel && <><span><kbd>1</kbd> to <kbd>7</kbd> Defend</span><button type="button" onClick={() => { setTold(false); seat(!after); }}><kbd>S</kbd> Switch player</button><button type="button" onClick={reset}><kbd>R</kbd> Same position</button><button type="button" onClick={() => { setTold(false); replayDefeat(); }}><kbd>D</kbd> Recorded defeat</button><button type="button" onClick={() => setTold(!told)}><kbd>C</kbd> {told ? "Hide" : "Show"} the computation</button><button type="button" onClick={duel.forget}><kbd>X</kbd> Forget tried</button></>}
				<button type="button" onClick={full}><kbd>F</kbd> Full screen</button><button type="button" onClick={() => setHelp(false)}><kbd>H</kbd> Hide keys</button>
			</div>}
		</div>
	);
}
