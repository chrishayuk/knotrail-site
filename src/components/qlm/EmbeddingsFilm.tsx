"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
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
	const content = useRef<HTMLDivElement>(null);
	useLayoutEffect(() => {
		const slide = content.current!;
		slide.scrollTop = 0;
		const check = () => {
			if (slide.scrollHeight > slide.clientHeight + 1) slide.tabIndex = 0;
			else slide.removeAttribute("tabindex");
		};
		const observer = new ResizeObserver(check);
		observer.observe(slide);
		for (const child of slide.children) observer.observe(child);
		check();
		return () => observer.disconnect();
	}, [step]);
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
			<div className="qe-scene" ref={content} role="region" aria-labelledby="qe-slide-title" aria-live="polite" aria-atomic="true">
				<h1 id="qe-slide-title">{scene.title}</h1>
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
							←<span className="qe-wide"> Previous</span>
						</button>
						<button disabled={step === last} onClick={() => set((i) => move(i, 1))}>
							<span className="qe-wide">Next </span>→
						</button>
						<button onClick={() => set(0)}>
							<span className="qe-wide">R · </span>Reset
						</button>
						<button onClick={full}>
							<span className="qe-wide">F · Fullscreen</span>
							<svg
								className="qe-expand"
								aria-hidden="true"
								width="20"
								height="20"
								viewBox="0 0 20 20"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
							>
								<path d="M2 8V2h6m4 0h6v6M2 12v6h6m4 0h6v-6" />
							</svg>
						</button>
					</>
				)}
				<button
					className={controls ? undefined : "qe-restore"}
					aria-expanded={controls}
					aria-keyshortcuts="H"
					onClick={() => show((visible) => !visible)}
				>
					{controls ? (
						<>
							<span className="qe-wide">H · </span>Hide
						</>
					) : (
						"Show controls"
					)}
				</button>
			</div>
		</main>
	);
}
