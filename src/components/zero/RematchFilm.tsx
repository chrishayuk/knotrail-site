"use client";

import { useEffect, useRef, useState } from "react";
import { clocks, checks } from "@/data/zero/rematch.json";
import { match } from "@/data/zero/editions";
import { Ladder, Score } from "./Rematch";

const titles = [
	"The Native Rematch",
	"The result we had",
	"Was that a fair fight?",
	"Same weights. Faster search.",
	"How far does plain search get?",
	"100 milliseconds",
	"250 milliseconds",
	"500 milliseconds",
	"One second per move",
	"Did the result clear 50%?",
	"How big was the score gap?",
];
const prior = match("ii", "1000");
const [python, native, ratio] = checks[0];
function Opening({ step }: { step: number }) {
	switch (step) {
		case 0:
			return <p>Zero Guided against ARENA</p>;
		case 1:
			return (
				<>
					<strong>{prior.score.toFixed(2)}%</strong>
					<p>Championship II · One CPU second per move</p>
					<p>
						{prior.wins} wins · {prior.draws} draws · {prior.losses} losses
					</p>
				</>
			);
		case 2:
			return (
				<div className="rf-versus">
					<div>
						Zero Guided<b>Rust</b>
					</div>
					<div>
						ARENA<b>Python &amp; PyTorch</b>
					</div>
				</div>
			);
		case 3:
			return (
				<>
					<strong>{ratio.toFixed(2)}×</strong>
					<p>
						100 simulations · {python.toFixed(2)} ms → {native.toFixed(2)} ms
					</p>
					<p>Same choices · 6,705 / 6,705 direct · 96 / 96 at both 16 and 100 simulations</p>
				</>
			);
		default:
			return (
				<>
					<div className="rf-versus">
						<div>
							Zero Guided<b>Learned guidance</b>
						</div>
						<div className="rm-uct">
							Plain UCT<b>Search alone</b>
						</div>
					</div>
					<p>Each plays native ARENA from both sides of the same 512 openings.</p>
				</>
			);
	}
}

/** The opening slate contains no result. Only mounted scenes can expose scores. */
export function RematchFilm() {
	const [step, set] = useState(0),
		[help, show] = useState(true);
	const screen = useRef<HTMLElement>(null);
	const move = (by: number) => set((i) => Math.max(0, Math.min(10, i + by)));
	const full = () => {
		if (document.fullscreenElement) void document.exitFullscreen();
		else void screen.current?.requestFullscreen?.().catch(() => {});
	};
	useEffect(() => {
		const key = (e: KeyboardEvent) => {
			if (e.metaKey || e.ctrlKey || e.altKey) return;
			const actions: Record<string, () => void> = {
				arrowright: () => move(1),
				arrowleft: () => move(-1),
				r: () => set(0),
				home: () => set(0),
				f: full,
				h: () => show((h) => !h),
			};
			const action = actions[e.key.toLowerCase()];
			if (!action) return;
			e.preventDefault();
			if (!e.repeat) action();
		};
		const reset = () => set(0);
		window.addEventListener("keydown", key);
		window.addEventListener("pageshow", reset);
		return () => {
			window.removeEventListener("keydown", key);
			window.removeEventListener("pageshow", reset);
		};
	}, []);
	const index = Math.min(3, step - 5),
		row = clocks[index],
		intervals = step >= 9;
	return (
		<main ref={screen} className="rf-screen" data-step={step}>
			<div className="rf-meta">
				<span>KNOTRAIL ZERO · CHAMPIONSHIP III</span>
				<span>{step} / 10</span>
			</div>
			<div className="rf-scene" aria-live="polite" aria-atomic="true">
				<h1>{titles[step]}</h1>
				{step < 5 ? (
					<div className="rf-open">
						<Opening step={step} />
					</div>
				) : (
					<div className="rf-results">
						<div>
							<Ladder visible={index + 1} focus={index} intervals={intervals} />
							<p className="rf-parity">50% · Level with ARENA</p>
						</div>
						<div className="rf-scores" key={step}>
							<Score name="Zero Guided" score={row.guided.score} intervals={intervals} />
							<Score name="Plain UCT" score={row.uct.score} uct intervals={intervals} />
						</div>
						<div className="rf-caption">
							{step === 10 ? (
								<>
									<b>+{row.difference[0].toFixed(2)} percentage points</b> for Guided · Paired 95% CI {row.difference[1].toFixed(2)}–
									{row.difference[2].toFixed(2)}
								</>
							) : step === 9 ? (
								"Guided’s paired 95% interval lies entirely above 50%."
							) : step === 8 ? (
								"Zero Guided · 509 wins · 86 draws · 429 losses"
							) : (
								"Share of points against native ARENA · 1,024 games per player at this clock"
							)}
						</div>
					</div>
				)}
			</div>
			<div className="rf-controls">
				{help && (
					<>
						<button disabled={!step} onClick={() => move(-1)}>
							← Previous
						</button>
						<button disabled={step === 10} onClick={() => move(1)}>
							Next →
						</button>
						<button onClick={() => set(0)}>R · Reset</button>
						<button onClick={full}>F · Fullscreen</button>
						<button onClick={() => show(false)}>H · Hide controls</button>
					</>
				)}
			</div>
		</main>
	);
}
