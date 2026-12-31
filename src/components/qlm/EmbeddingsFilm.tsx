"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { EvidenceMap, Plot } from "./Similarity";
import { RecordedAnswer } from "./RelationalLab";

const scenes = [
	{ title: "What makes two words similar?", note: "A dax drinks milk. What might it chase?" },
	{ title: "Place each word on a map.", note: "Two numbers give each word a position. Why are cat and kitten close together?", drawing: "plot" },
	{ title: "What do they share?", note: "We saw a cat chase a mouse. Nobody has seen the dax give chase.", drawing: "milk" },
	{ title: "Follow the milk.", note: "Both the cat and the kitten drink milk. Both chase a mouse.", run: "dax" },
	{ title: "Withdraw one observation.", note: "Set aside “dax drinks milk”. Which experience can we still borrow?", run: "withdrawn" },
	{ title: "Bring the clue back.", note: "The same animals can offer evidence again.", run: "restored" },
	{
		title: "Five independent reports?",
		note: "Four reports say kite. One says ball. Start by treating each as a separate source.",
		run: "independent",
	},
	{ title: "Three were copies.", note: "One original report for kite. One for ball. The words stayed the same.", run: "witnesses" },
	{ title: "What if the origin is missing?", note: "We no longer know whether one of those reports is independent.", run: "unknown" },
	{ title: "A new lesson. One hop.", note: "Dax and the kitten drink milk. The kitten has no chase to report.", run: "short" },
	{ title: "Allow a second hop.", note: "Milk links Dax to the kitten. A basket links the kitten to the cat.", run: "transfer" },
	{ title: "How far should we trust a resemblance?", note: "These clues explain a guess. We still need to watch what the dax actually does." },
] as const;
const last = scenes.length - 1;
function move(current: number, delta: number) {
	return Math.max(0, Math.min(last, current + delta));
}

export function EmbeddingsFilm() {
	const [step, set] = useState(0);
	const [controls, show] = useState(true);
	const screen = useRef<HTMLElement>(null);
	const full = () => {
		if (document.fullscreenElement) void document.exitFullscreen();
		else void screen.current?.requestFullscreen?.().catch(() => {});
	};
	useEffect(() => {
		const key = (e: KeyboardEvent) => {
			if (e.ctrlKey || e.metaKey || e.altKey) return;
			const actions: Record<string, () => void> = {
				arrowright: () => set((i) => move(i, 1)),
				arrowleft: () => set((i) => move(i, -1)),
				home: () => set(0),
				r: () => set(0),
				h: () => show((s) => !s),
				f: full,
			};
			const action = actions[e.key.toLowerCase()];
			if (action) {
				e.preventDefault();
				if (!e.repeat) action();
			}
		};
		const reset = () => {
			set(0);
			show(true);
		};
		window.addEventListener("keydown", key);
		window.addEventListener("pageshow", reset);
		return () => {
			window.removeEventListener("keydown", key);
			window.removeEventListener("pageshow", reset);
		};
	}, []);
	const scene = scenes[step];
	return (
		<main className="qe qe-film" ref={screen} data-step={step}>
			<div className="qe-frame">
				<span>QLM · Embeddings</span>
				<span>
					{step} / {last}
				</span>
			</div>
			<div className="qe-scene" aria-live="polite" aria-atomic="true">
				<h1>{scene.title}</h1>
				{"drawing" in scene && (
					<div className="qe-drawing">
						{scene.drawing === "plot" ? <Plot /> : <EvidenceMap view={scene.drawing} />}
						<small>Illustration</small>
					</div>
				)}
				{"run" in scene && <RecordedAnswer run={scene.run} />}
				<p>{scene.note}</p>
			</div>
			<div className="qe-controls">
				{controls && (
					<>
						<Link href="/qlm/embeddings">Exit</Link>
						<button disabled={step === 0} onClick={() => set((i) => move(i, -1))}>
							← Previous
						</button>
						<button disabled={step === last} onClick={() => set((i) => move(i, 1))}>
							Next →
						</button>
						<button onClick={() => set(0)}>R · Reset</button>
						<button onClick={full}>F · Fullscreen</button>
					</>
				)}
				<button
					className={controls ? undefined : "qe-restore"}
					aria-expanded={controls}
					aria-keyshortcuts="H"
					onClick={() => show((visible) => !visible)}
				>
					{controls ? "H · Hide" : "Show controls"}
				</button>
			</div>
		</main>
	);
}
