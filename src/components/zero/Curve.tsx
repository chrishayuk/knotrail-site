"use client";
import { useState } from "react";
import { type Edition, EDITIONS, match } from "@/data/zero/editions";
import { budget } from "@/lib/zero/replay";

const ROWS = ["direct", "25", "100", "250", "500", "1000"], COLOUR: Record<Edition, string> = { i: "var(--z-purple)", ii: "var(--z-amber)" };
const X = (i: number) => 90 + i * 160 + (i ? 40 : 0), Y = (v: number) => 300 - ((v - 18) / 46) * 285, pct = (v: number) => v.toFixed(2) + "%";

/** Zero's score by time to think. Either championship, or both. */
export function Curve({ id }: { id: Edition }) {
	const [on, setOn] = useState<Edition[]>([id]), both = on.length > 1;
	const flip = (e: Edition) => setOn((l) => (l.includes(e) ? (l.length > 1 ? l.filter((v) => v !== e) : l) : (["i", "ii"] as const).filter((v) => v === e || l.includes(v))));
	return (
		<section className="z-panel">
			<h2>Give them time, and the balance turns</h2>
			<div className="z-tabs" role="group" aria-label="Championships in the chart">{(["ii", "i"] as const).map((e) => <button key={e} type="button" aria-pressed={on.includes(e)} onClick={() => flip(e)}><i className="z-dot" style={{ background: COLOUR[e] }} />{EDITIONS[e].name}</button>)}</div>
			<svg className="z-chart" viewBox="0 0 1040 345" role="img" aria-label={on.map((e) => `${EDITIONS[e].name}, Zero's score. ` + ROWS.map((r) => { const m = match(e, r); return `${budget(r)}: ${pct(m.score)}, from ${m.low.toFixed(1)} to ${m.high.toFixed(1)}`; }).join(". ")).join(". ")}>
				<line x1="0" x2="1040" y1={Y(50)} y2={Y(50)} stroke="var(--z-dim)" /><text x="0" y={Y(50) - 9}>50%, even</text>
				{ROWS.map((r, i) => <text key={r} x={X(i)} y="336" textAnchor="middle">{budget(r)}</text>)}
				{on.map((e) => { const shift = both ? (e === "i" ? -9 : 9) : 0, all = ROWS.map((r) => match(e, r)); return <g key={e} stroke={COLOUR[e]} fill={COLOUR[e]}>
					<polyline points={all.slice(1).map((m, i) => `${X(i + 1) + shift},${Y(m.score)}`).join(" ")} fill="none" strokeWidth="1.5" opacity=".45" />
					{all.map((m, i) => <g key={m.id}><title>{`${EDITIONS[e].name}, ${budget(m.id)}: ${pct(m.score)}, range ${m.low.toFixed(2)} to ${m.high.toFixed(2)}`}</title><rect x={X(i) + shift - (both ? 9 : 60)} width={both ? 18 : 120} y="0" height="310" fill="transparent" stroke="none" /><line x1={X(i) + shift} x2={X(i) + shift} y1={Y(m.low)} y2={Y(m.high)} strokeWidth="3" strokeLinecap="round" /><circle cx={X(i) + shift} cy={Y(m.score)} r="5.5" stroke="var(--z-panel)" strokeWidth="2" /><text x={X(i) + shift} y={both && e === "i" ? Y(m.low) + 22 : Y(m.high) - 12} textAnchor="middle" className="z-value" stroke="none">{pct(m.score)}</text></g>)}
				</g>; })}
			</svg>
			<p className="z-note">{both ? "The two were played from different openings, so this is not a fair race. At one second the difference is far too small to call Zero III the better player there." : "Zero's share of the points, by time for each move. The bars are 95% ranges."}</p>
		</section>
	);
}
