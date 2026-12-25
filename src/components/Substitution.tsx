"use client";

import { useState } from "react";
import { refuse, settle, tick } from "@chrishayuk/hause/sound";

/** One cell, two candidate formulas, and the edits that tell them apart. An instrument. */
const CANDIDATES = [{ name: "= A1", run: (x: number) => x }, { name: "= 2 × A1", run: (x: number) => 2 * x }];
const PANEL = [0, 7, -4];

export function Substitution() {
	const [pick, setPick] = useState(0);
	const [shown, setShown] = useState(1);
	const c = CANDIDATES[pick];
	const failed = PANEL.slice(0, shown).some((x) => c.run(x) !== x + x);
	const cell = "voice-evidence py-3 pr-4 text-left font-normal border-b";
	return (
		<div>
			<div className="flex flex-wrap gap-2 mb-8" role="group" aria-label="Candidate formula">
				{CANDIDATES.map((k, i) => <button key={k.name} aria-pressed={i === pick} onClick={() => { setPick(i); setShown(1); tick(); }} className="voice-evidence text-sm border min-h-11 px-4" style={{ borderColor: i === pick ? "var(--color-accent)" : "var(--color-mist)", color: i === pick ? "var(--color-accent)" : undefined }}>{k.name}</button>)}
			</div>
			<table className="w-full border-collapse">
				<caption className="sr-only">The original formula and the candidate for each edit to A1</caption>
				<thead><tr className="text-xs opacity-60">{["A1", "= A1 + A1", c.name, ""].map((h) => <th key={h} scope="col" className={cell} style={{ borderColor: "var(--color-mist)" }}>{h || <span className="sr-only">Agree</span>}</th>)}</tr></thead>
				<tbody>{PANEL.map((x, i) => {
					const on = i < shown, same = c.run(x) === x + x;
					return <tr key={x} className="text-base sm:text-xl" style={{ opacity: on ? 1 : 0.25 }}>{[x, on ? x + x : "·", on ? c.run(x) : "·"].map((v, j) => <td key={j} className={cell} style={{ borderColor: "var(--color-mist)" }}>{String(v).replace("-", "−")}</td>)}<td className={cell + " text-xs sm:text-sm"} style={{ borderColor: "var(--color-mist)", color: on ? `var(--color-status-${same ? "supported" : "refuted"})` : undefined }}>{on ? (same ? "equal" : "different") : "not tried"}</td></tr>;
				})}</tbody>
			</table>
			<div className="flex flex-wrap items-center gap-6 mt-8">
				<button disabled={shown === PANEL.length} onClick={() => { const n = shown + 1; setShown(n); if (c.run(PANEL[n - 1]) !== 2 * PANEL[n - 1]) refuse(); else settle(); }} className="voice-evidence text-sm border min-h-11 px-4 disabled:opacity-40" style={{ borderColor: "var(--color-accent)", color: "var(--color-accent)" }}>{shown < PANEL.length ? `Set A1 to ${String(PANEL[shown]).replace("-", "−")}` : "All three edits tried"}</button>
				<p aria-live="polite" className="voice-system text-sm opacity-80">{failed ? "Refused. The candidate answered once and then did not." : shown === PANEL.length ? "It held for these three edits. That is evidence for them, not a proof for all." : "Equal so far."}</p>
			</div>
			<p className="voice-evidence text-xs opacity-50 leading-relaxed max-w-2xl mt-8">Both candidates equal A1 + A1 when A1 is 0. Set A1 to 7 and = A1 gives 7 where the original gives 14. Doubling A1 holds for 0, 7 and −4.</p>
		</div>
	);
}
