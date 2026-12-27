"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type Key = { key: string; label: string; run: () => void };
const NAMES: Record<string, string> = { " ": "space", ArrowLeft: "←", ArrowRight: "→" };

/** A demo that can fill the screen and be driven by keys, for showing it to others. The keys work while it fills the screen or holds the focus. */
export function Stage({ keys, children }: { keys: Key[]; children: ReactNode }) {
	const box = useRef<HTMLDivElement>(null);
	const [full, setFull] = useState(false);
	const now = useRef(keys);
	now.current = keys;
	useEffect(() => {
		const changed = () => setFull(document.fullscreenElement === box.current);
		const down = (e: KeyboardEvent) => {
			const here = box.current, at = e.target instanceof Element ? e.target : null;
			if (!here || e.metaKey || e.ctrlKey || e.altKey || at?.closest("input, textarea, select")) return;
			if (document.fullscreenElement !== here && !here.contains(document.activeElement)) return;
			if (e.key.toLowerCase() === "f") { e.preventDefault(); if (document.fullscreenElement) void document.exitFullscreen(); else void here.requestFullscreen?.(); return; }
			const hit = now.current.find((k) => k.key.toLowerCase() === e.key.toLowerCase());
			// A focused button would also take the space bar. The key decides, so that the same keys always do the same.
			if (hit) { e.preventDefault(); hit.run(); }
		};
		document.addEventListener("fullscreenchange", changed);
		window.addEventListener("keydown", down);
		return () => { document.removeEventListener("fullscreenchange", changed); window.removeEventListener("keydown", down); };
	}, []);
	return (
		<div ref={box} tabIndex={-1} className={full ? "stage-full" : "outline-none"} style={full ? { background: "var(--bg)", color: "var(--fg)", outline: "none" } : { outline: "none" }}>
			<div className={full ? "stage-inner" : undefined}>{children}</div>
			<p className="voice-evidence text-xs opacity-70 mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
				<button onClick={() => { if (full) void document.exitFullscreen(); else void box.current?.requestFullscreen?.(); }} className="border px-3 min-h-9" style={{ borderColor: "var(--color-mist)" }}>{full ? "LEAVE FULL SCREEN" : "FULL SCREEN"}</button>
				<span>KEYS</span>
				{[...keys.map((k) => [NAMES[k.key] ?? k.key.toUpperCase(), k.label]), ["F", "full screen"]].map(([key, label]) => <span key={key}><span style={{ color: "var(--color-accent)" }}>{key}</span> {label}</span>)}
			</p>
		</div>
	);
}
