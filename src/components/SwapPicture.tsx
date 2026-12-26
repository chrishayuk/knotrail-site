"use client";

import { useState } from "react";
import { refuse, swap as sound } from "@chrishayuk/hause/sound";

const ACCENT = "var(--color-accent)";
const QUIET = "var(--color-mist)";
const FADE = "opacity var(--motion-considered) var(--ease-hause)";
/** The cells of Knotrail's own example, examples/substitute.rs: total = amount + amount + discount. */
const STORY = [
	{ short: false, discount: 0, changed: false, title: "Total: 14", says: "Two steps work out the total. Double the amount, then take off the discount. Could one step do it?", next: "Try one step" },
	{ short: true, discount: 0, changed: false, title: "14 both ways.", says: "Knotrail runs both versions on three amounts. The totals match, so the swap is accepted. The test is kept with it.", next: "Give a discount of 1" },
	{ short: true, discount: 1, changed: true, title: "14. It should be 13.", says: "Nobody had tried a discount. Run the kept test again with one added, and the swap fails.", next: "Take it back" },
	{ short: false, discount: 1, changed: true, title: "Total: 13", says: "The two steps are back. The note was changed after the swap, and that change is still there.", next: "Start again" },
];

/** Two steps swapped for one, found out, and taken back. */
export function SwapPicture() {
	const [i, setI] = useState(0);
	const s = STORY[i], wrong = i === 2;
	const box = (x: number, y: number, label: string, small: string, hot = false, gone = false) => (
		<g key={x + "-" + y} transform={`translate(${x} ${y})`} style={{ opacity: gone ? 0 : 1, transition: FADE }}>
			<rect width={130} height={72} fill="var(--bg)" stroke={hot ? ACCENT : QUIET} strokeWidth={hot ? 3 : 1.5} />
			{hot && <rect width={130} height={72} fill={ACCENT} opacity={0.16} />}
			<text x={12} y={32} fill="var(--fg)" fontSize={24} style={{ fontFamily: "var(--font-display)" }}>{label}</text>
			<text x={12} y={57} fill="var(--fg)" opacity={0.8} fontSize={16} style={{ fontFamily: "var(--font-system)" }}>{small}</text>
		</g>
	);
	const line = (d: string, shown = true) => <path key={d} d={d} stroke={QUIET} strokeWidth={2} style={{ opacity: shown ? 1 : 0, transition: FADE }} />;
	const total = 14 - (s.short ? 0 : s.discount);
	return (
		<div>
			<svg viewBox="-3 -3 610 226" className="w-full h-auto" role="img" aria-label={`${s.short ? "One step: double the amount" : "Two steps: double the amount, then take off the discount"}. Discount ${s.discount}. Total ${total}${wrong ? ", which is wrong" : ""}.`} fill="none">
				{line("M130 46H158", !s.short)}{line("M288 46H316", !s.short)}{line("M130 46H316", s.short)}
				{line("M130 184H381V82", !s.short)}
				{line("M446 46H474")}{line("M539 82V148")}
				{box(0, 10, "Amount", "7")}
				{box(0, 148, "Discount", String(s.discount), wrong)}
				{box(158, 10, "Double it", "step 1", i === 3, s.short)}
				{box(316, 10, s.short ? "Double it" : "Take off", s.short ? "the only step" : "the discount", i > 0)}
				{box(474, 10, "Total", String(total), wrong)}
				{box(474, 148, "Note", s.changed ? "changed since" : "about the total")}
			</svg>
			<div aria-live="polite" className="sm:min-h-44"><p className="voice-editorial text-4xl leading-none mt-6">{s.title}</p><p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{s.says}</p></div>
			<button onClick={() => { const n = (i + 1) % STORY.length; setI(n); if (n === 2) refuse(); else sound(); }} className="voice-system text-lg font-medium min-h-14 px-8 mt-6 w-full sm:w-auto" style={{ background: ACCENT, color: "var(--color-ink)" }}>{s.next}</button>
		</div>
	);
}
