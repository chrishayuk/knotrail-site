"use client";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { Analogy } from "./Analogy";
import { Deeper } from "./Deeper";
import { Lessons } from "./Lessons";
import { Listing } from "./Listing";
import { Marker } from "./Marker";
import { Meant } from "./Meant";
import { OneAtATime } from "./OneAtATime";
import { Paths } from "./Paths";
import { Speaks } from "./Speaks";
import { ThreeQuestions } from "./ThreeQuestions";
import { TwoMachines } from "./TwoMachines";
import { Withdraw } from "./Withdraw";
import { YourThree } from "./YourThree";

const SCENES: { id: string; title: string; show: ReactNode }[] = [
	{ id: "three", title: "Three questions", show: <ThreeQuestions /> },
	{ id: "two", title: "Two machines", show: <TwoMachines /> },
	{ id: "graph", title: "Every sentence at once", show: <Paths /> },
	{ id: "rules", title: "Sixteen rules", show: <Listing /> },
	{ id: "lessons", title: "158 lessons", show: <Lessons /> },
	{ id: "deeper", title: "Deeper than any lesson", show: <Deeper /> },
	{ id: "speaks", title: "It understands. Can it speak?", show: <Speaks /> },
	{ id: "analogy", title: "What nobody showed it", show: <Analogy /> },
	{ id: "evidence", title: "Take a lesson back", show: <Withdraw /> },
	{ id: "single", title: "One reply at a time", show: <OneAtATime /> },
	{ id: "yours", title: "Which three would you ask?", show: <YourThree /> },
	{ id: "marker", title: "Three small words", show: <Marker /> },
	{ id: "meant", title: "What did you mean?", show: <Meant /> },
];
/** The demos for a room or a camera, at any size of screen. Right presses what a visitor would press. */
export function Stage() {
	const [at, setAt] = useState(0), [take, setTake] = useState(0), [help, setHelp] = useState(true), box = useRef<HTMLDivElement>(null), scene = useRef<HTMLDivElement>(null);
	const go = useCallback((to: number) => { if (to >= 0 && to < SCENES.length) { setAt(to); setTake((t) => t + 1); } }, []);
	const full = useCallback(() => { if (document.fullscreenElement) void document.exitFullscreen(); else box.current?.requestFullscreen?.().catch(() => {}); }, []);
	useEffect(() => {
		const press = (e: KeyboardEvent) => {
			const key = e.key.toLowerCase(), t = e.target as HTMLElement;
			if (e.metaKey || e.ctrlKey || e.altKey || t instanceof HTMLInputElement) return;
			const click = (what: string) => box.current?.querySelector<HTMLButtonElement>(what)?.click();
			const act: Record<string, () => void> = { arrowright: () => click("[data-next]"), ...(t instanceof HTMLButtonElement ? {} : { " ": () => click("[data-next]") }), arrowdown: () => go(at + 1), pagedown: () => go(at + 1), arrowup: () => go(at - 1), pageup: () => go(at - 1), r: () => go(at), f: full, h: () => setHelp((v) => !v), a: () => click('[data-key="a"]'), y: () => click('[data-key="y"]'), n: () => click('[data-key="n"]'), e: () => click('[data-key="e"]') };
			if (/^[0-9]$/.test(key)) act[key] = () => go(key === "0" ? 9 : Number(key) - 1);
			if (act[key]) { e.preventDefault(); act[key](); }
		};
		addEventListener("keydown", press);
		return () => removeEventListener("keydown", press);
	}, [at, go, full]);
	// In full screen a scene never leaves the screen. It only shrinks, so the picture does not jump back and forth in a take.
	useEffect(() => {
		const stage = box.current, el = scene.current;
		if (!stage || !el) return;
		let zoom = 1;
		const fit = () => {
			if (document.fullscreenElement !== stage) return;
			const over = stage.scrollHeight - stage.clientHeight, height = el.getBoundingClientRect().height;
			if (over > 0 && height > over && zoom > .5) { zoom = Math.max(.5, zoom * (height - over) / height * .995); el.style.setProperty("zoom", String(zoom)); }
		};
		const start = () => { zoom = 1; el.style.removeProperty("zoom"); fit(); };
		const watch = new ResizeObserver(fit);
		watch.observe(el); document.addEventListener("fullscreenchange", start); addEventListener("resize", start);
		return () => { watch.disconnect(); document.removeEventListener("fullscreenchange", start); removeEventListener("resize", start); };
	}, [at, take]);
	return (
		<div className="q-theatre" ref={box} data-bare={!help || undefined}>
			<h1>{SCENES[at].title}</h1>
			<div className="q-scene" ref={scene} key={SCENES[at].id + take}>{SCENES[at].show}</div>
			{help && <div className="q-keys">
				<span><kbd>→</kbd> Next step</span><button type="button" onClick={() => go(at - 1)}><kbd>↑</kbd> Scene before</button><button type="button" onClick={() => go(at + 1)}><kbd>↓</kbd> Next scene</button><span><kbd>1</kbd> to <kbd>0</kbd> Scene</span>
				<button type="button" onClick={() => go(at)}><kbd>R</kbd> Again</button><span><kbd>A</kbd> Another</span><span><kbd>E</kbd> To the end</span><button type="button" onClick={full}><kbd>F</kbd> Full screen</button><button type="button" onClick={() => setHelp(false)}><kbd>H</kbd> Hide keys and buttons</button>
			</div>}
		</div>
	);
}
