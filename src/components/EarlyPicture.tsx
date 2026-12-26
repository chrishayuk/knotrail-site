"use client";

import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { useId, useState } from "react";
import { swap } from "@chrishayuk/hause/sound";

const ACCENT = "var(--color-accent)";
const QUIET = "var(--color-mist)";
const MOVE = "var(--motion-considered) var(--ease-hause)";
type Early = { behind: number; all: number; early: number; audit: number };
const count = (n: number) => n.toLocaleString("en-GB");

/** A total with a million steps behind it. Orange marks what Knotrail looked at. The counts are from the recorded example. */
export function EarlyPicture({ run }: { run: Early }) {
	const [i, setI] = useState(0);
	const dots = useId();
	const steps = [
		{ looked: 0, title: "1 + 2 = 3", says: "A million more steps rest on this total. Swap the two numbers. How many need another look?", next: "Swap them" },
		{ looked: run.early, title: "Still 3. So it stops.", says: "The total is the same, so nothing after it can be different. Knotrail leaves the whole million alone.", next: "What if it didn't stop?" },
		{ looked: run.all, title: "A lot of looking.", says: "It would go through every step, only to find that nothing had changed.", next: "Now add an audit" },
		{ looked: run.audit, title: "One step asks why.", says: "The audit needs to know how the total was made, so it is told. The million are still left alone.", next: "Start again" },
	];
	const s = steps[i], swapped = i > 0, all = i === 2, audit = i === 3;
	const number = (value: string, y: number) => (
		<g style={{ transform: `translate(0px, ${y}px)`, transition: "transform " + MOVE }}>
			<rect width={84} height={72} fill="var(--bg)" stroke={QUIET} strokeWidth={1.5} />
			<text x={42} y={48} textAnchor="middle" fill="var(--fg)" fontSize={34} style={{ fontFamily: "var(--font-display)" }}>{value}</text>
		</g>
	);
	return (
		<div>
			<svg viewBox="-3 -3 606 306" className="w-full h-auto" role="img" aria-label={`${swapped ? "2 + 1" : "1 + 2"} = 3, with ${count(run.behind)} steps after it. Steps looked at: ${count(s.looked)}.`} fill="none">
				<defs>
					{[["quiet", "var(--fg)", 0.28], ["lit", ACCENT, 1]].map(([name, fill, opacity]) => (
						<pattern key={name} id={dots + name} width={7.5} height={8} patternUnits="userSpaceOnUse"><circle cx={3.75} cy={4} r={2.2} fill={String(fill)} opacity={opacity} /></pattern>
					))}
				</defs>
				<path d="M84 39C112 39 104 102 132 102M84 165C112 165 104 102 132 102" stroke={QUIET} strokeWidth={2} />
				<path d="M252 102H294" stroke={all ? ACCENT : QUIET} strokeWidth={all ? 5 : 2} />
				{number("1", swapped ? 129 : 3)}
				{number("2", swapped ? 3 : 129)}
				<rect x={132} y={66} width={120} height={72} fill="var(--bg)" stroke={swapped ? ACCENT : QUIET} strokeWidth={swapped ? 3 : 1.5} />
				{swapped && <rect x={132} y={66} width={120} height={72} fill={ACCENT} opacity={0.16} />}
				<text x={146} y={98} fill="var(--fg)" fontSize={25} style={{ fontFamily: "var(--font-display)" }}>Total</text>
				<text x={146} y={123} fill="var(--fg)" opacity={0.8} fontSize={17} style={{ fontFamily: "var(--font-system)" }}>3</text>
				<rect x={300} y={0} width={300} height={200} fill={`url(#${dots}quiet)`} />
				<rect x={300} y={0} width={300} height={200} fill={`url(#${dots}lit)`} style={{ clipPath: all ? "inset(0 0 0 0)" : "inset(0 100% 0 0)", transition: "clip-path " + MOVE }} />
				<text x={300} y={226} fill="var(--fg)" opacity={0.8} fontSize={17} style={{ fontFamily: "var(--font-system)" }}>Each dot is 1,000 steps</text>
				<g style={{ opacity: audit ? 1 : 0, transition: "opacity " + MOVE }}>
					<path d="M192 138V228" stroke={ACCENT} strokeWidth={5} />
					<rect x={132} y={228} width={120} height={72} fill="var(--bg)" stroke={ACCENT} strokeWidth={3} />
					<rect x={132} y={228} width={120} height={72} fill={ACCENT} opacity={0.16} />
					<text x={146} y={260} fill="var(--fg)" fontSize={25} style={{ fontFamily: "var(--font-display)" }}>Audit</text>
					<text x={146} y={285} fill="var(--fg)" opacity={0.8} fontSize={17} style={{ fontFamily: "var(--font-system)" }}>asks why</text>
				</g>
			</svg>
			<div aria-live="polite" className="sm:min-h-52 mt-6">
				<p className="voice-evidence text-sm" style={{ color: i ? ACCENT : undefined }}>{i ? `${count(s.looked)} ${s.looked === 1 ? "STEP" : "STEPS"} LOOKED AT` : `${count(run.behind)} STEPS WAITING`}</p>
				<p className="voice-editorial text-4xl leading-none mt-3">{s.title}</p>
				<p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{s.says}</p>
			</div>
			<button onClick={() => { setI((i + 1) % steps.length); swap(); }} className="voice-system text-lg font-medium min-h-14 px-8 mt-6 w-full sm:w-auto" style={{ background: ACCENT, color: "var(--color-ink)" }}>{s.next}</button>
			<details className="border-t pt-4 mt-8" style={{ borderColor: QUIET }}>
				<summary className="voice-system text-base cursor-pointer min-h-11 flex items-center underline underline-offset-4">See the real command</summary>
				<CodeBlock kind="shell" code="cargo run --release --locked -p knotrail --example propagation --features compute -- 1000000" className="mt-3" />
			</details>
		</div>
	);
}
