"use client";

import { useRef, useState } from "react";
import { swap } from "@chrishayuk/hause/sound";
import runs from "@/data/runs.json";
import { GUIDE } from "@/data/walkthrough";
import { shell as load, split, type Shell } from "@/lib/shell";

const ACCENT = "var(--color-accent)";
const QUIET = "var(--color-mist)";
const short = (s: string) => s.replace(/[0-9a-f]{64}/g, (h) => h.slice(0, 8) + "…");
type Done = { lines: { command: string; reply: string }[]; answer?: string };

/** The commands with one button. Each press runs the command line tool itself, compiled for the browser. */
export function TryIt() {
	const [done, setDone] = useState<Done[]>([]);
	const [busy, setBusy] = useState(false);
	const shell = useRef<Shell | null>(null);
	const [failed, setFailed] = useState(false);
	const n = done.length;
	const now = GUIDE[n - 1];
	const last = done[n - 1];
	const next = GUIDE[n];

	async function press() {
		if (busy) return;
		if (!next) { shell.current = null; setDone([]); return; }
		setBusy(true);
		try { if (!shell.current) { const made = await load(); await made.run(["demo", "grid.db"]); shell.current = made; } } catch { setFailed(true); setBusy(false); return; }
		const out: Done = { lines: [] };
		for (const line of next.run) {
			const r = await shell.current.run(split(line, { base: runs.base }));
			const result = r.value?.result;
			if (Array.isArray(result)) out.answer = result.join(", ");
			out.lines.push({ command: "knotrail " + line.replace("$base", runs.base), reply: r.text });
		}
		setDone([...done, out]);
		setBusy(false);
		swap();
	}

	const moved = now?.moved ?? false;
	const box = (x: number, y: number, name: string, on = false) => <g key={name}><rect x={x} y={y} width={156} height={74} fill="var(--bg)" stroke={on ? ACCENT : QUIET} strokeWidth={on ? 3 : 1.5} /><text x={x + 78} y={y + 45} textAnchor="middle" fill="var(--fg)" fontSize={24} style={{ fontFamily: "var(--font-display)" }}>{name}</text></g>;
	const wire = (y: number, to: number) => `M156 ${y}C290 ${y} 310 ${to} 444 ${to}`;
	return (
		<section className="hause-grid items-center gap-y-10 pt-4 pb-20" aria-label="Try Knotrail">
			<div className="col-span-12 lg:col-span-6 min-w-0">
				<svg viewBox="-3 0 606 300" className="w-full h-auto" role="img" aria-label={"Generator 1 has three wires. " + (moved ? "One goes to Switch 4 and two go to Switch 5." : "Two go to Switch 4 and one goes to Switch 5.")}>
					<path d={wire(130, 45)} fill="none" stroke={QUIET} strokeWidth={2} /><path d={wire(170, 255)} fill="none" stroke={QUIET} strokeWidth={2} />
					<path d={wire(150, moved ? 228 : 72)} fill="none" stroke={ACCENT} strokeWidth={5} />
					{box(0, 113, "Generator 1", true)}{box(444, 16, "Switch 4")}{box(444, 200, "Switch 5")}
				</svg>
			</div>
			<div className="col-span-12 lg:col-start-8 lg:col-span-5 min-w-0">
				<p className="voice-evidence text-sm opacity-70">{n ? `${n} of ${GUIDE.length}` : "Start here"}</p>
				<div aria-live="polite" className="lg:min-h-44">
					<p className="voice-editorial text-4xl sm:text-5xl leading-none mt-3">{last?.answer ?? (now ? now.title : "Three wires.")}</p>
					<p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{now ? now.says : "Generator 1 sends power down three wires. Two go to Switch 4 and one to Switch 5."}</p>
				</div>
				<button onClick={press} aria-disabled={busy} className="voice-system text-lg font-medium min-h-14 px-8 mt-6 w-full sm:w-auto" style={{ background: ACCENT, color: "var(--color-ink)" }}>{busy ? "One moment" : next ? next.button : "Start again"}</button>
				{failed && <p role="alert" className="voice-system text-base mt-4">This browser couldn't load Knotrail. Try again, or try another browser.</p>}
			</div>
			{last && (
				<details className="col-span-12 border-t pt-4" style={{ borderColor: QUIET }}>
					<summary className="voice-system text-base cursor-pointer min-h-11 flex items-center underline underline-offset-4">See the real command</summary>
					<div className="voice-evidence text-sm leading-relaxed mt-3 space-y-4 break-all">{last.lines.map((l) => <div key={l.command}><p style={{ color: ACCENT }}>$ {short(l.command)}</p><p className="opacity-80">{short(l.reply)}</p></div>)}</div>
				</details>
			)}
		</section>
	);
}
