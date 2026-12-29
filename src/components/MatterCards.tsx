"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { swap } from "@chrishayuk/hause/sound";

/** Three drawings that react, and the way to the demos that they stand for. The engine is only loaded there. */
const A = "var(--color-accent)", QUIET = "var(--color-mist)";
const EASE = "fill-opacity var(--motion-considered) var(--ease-hause), stroke var(--motion-considered) var(--ease-hause)";
const FONT = { fontFamily: "var(--font-system)" };
const STEPS = 40, ROW = 10, CELL = 30;
const cell = (i: number) => ({ x: (i % ROW) * CELL + 2, y: Math.floor(i / ROW) * CELL + 2 });

function Card({ title, text, href, more, picture, says, children }: { title: string; text: string; href: string; more: string; picture: ReactNode; says: string; children: ReactNode }) {
	return (
		<div className="col-span-12 lg:col-span-4 border p-5 sm:p-6 flex flex-col min-w-0" style={{ borderColor: QUIET }}>
			{picture}
			<p aria-live="polite" className="voice-system text-base leading-relaxed mt-4 sm:min-h-20">{says}</p>
			<div className="flex flex-wrap gap-2 mt-4">{children}</div>
			<h3 className="voice-editorial text-3xl leading-none mt-8">{title}</h3>
			<p className="voice-system text-base leading-relaxed opacity-85 mt-3 mb-6">{text}</p>
			<Link href={href} className="voice-system text-base font-medium min-h-12 inline-flex items-center border-b mt-auto self-start" style={{ borderColor: A }}>{more} →</Link>
		</div>
	);
}
const Press = ({ children, onClick, pressed }: { children: ReactNode; onClick: () => void; pressed?: boolean }) => (
	<button onClick={() => { onClick(); swap(); }} aria-pressed={pressed} className="voice-system text-base min-h-12 px-4 border-2" style={{ borderColor: pressed === false ? QUIET : A }}>{children}</button>
);

/** Forty steps of a run. Filled ones are in memory, and those with a bar are worked out again. */
function Steps({ held, again = 0, wrong, label }: { held: number; again?: number; wrong?: number; label: string }) {
	return (
		<svg viewBox={`0 0 ${ROW * CELL} ${(STEPS / ROW) * CELL}`} className="w-full h-auto" role="img" aria-label={label} fill="none">
			{Array.from({ length: STEPS }, (_, i) => {
				const { x, y } = cell(i), here = i >= STEPS - held, redo = i >= STEPS - again;
				return (
					<g key={i}>
						<rect x={x} y={y} width={CELL - 6} height={CELL - 6} fill={A} fillOpacity={here ? 0.45 : 0} stroke={here || redo ? A : QUIET} strokeWidth={1.5} strokeDasharray={here ? undefined : "3 3"} style={{ transition: EASE }} />
						{redo && <path d={`M${x + 5} ${y + 19}h14`} stroke="var(--fg)" strokeWidth={3} />}
						{i === wrong && <path d={`M${x + 7} ${y + 4}l10 10m0 -10l-10 10`} stroke="var(--fg)" strokeWidth={2.5} />}
					</g>
				);
			})}
		</svg>
	);
}

function LongRun() {
	const [all, setAll] = useState(true);
	const says = all ? "A run of 40 steps. The result of every one is in memory." : "Only the latest eight are in memory. The others can be worked out again if somebody asks.";
	return (
		<Card title="Run for thousands of steps." text="Hold the latest results and let the older ones go. It takes far less memory. Reaching far back then takes longer." href="/long-run" more="Run 20,000 for real" picture={<Steps held={all ? STEPS : 8} label={says} />} says={says}>
			<Press onClick={() => setAll(!all)}>{all ? "Let the old ones go" : "Hold them all"}</Press>
		</Card>
	);
}

const BACK = 5;
function Remember() {
	const [held, setHeld] = useState(2);
	const again = held > BACK ? BACK : STEPS;
	const says = held > BACK ? `Step 36 was wrong. With ${held} held, only the last ${BACK} are worked out again.${held > 10 ? " More memory, and nothing gained." : ""}` : `Step 36 was wrong. With only ${held} held, all ${STEPS} are worked out again.`;
	return (
		<Card title="Choose how much to keep." text="Hold as many results as you usually go back. Then putting a mistake right stays cheap." href="/remember" more="Choose and correct" picture={<Steps held={held} again={again} wrong={STEPS - BACK} label={says} />} says={says}>
			{[2, 8, 20].map((n) => <Press key={n} pressed={held === n} onClick={() => setHeld(n)}>Hold {n}</Press>)}
		</Card>
	);
}

const TOLD = [
	{ says: "Some scales learned from a program with a mistake in it. Nobody has noticed yet.", next: "Check it" },
	{ says: "Learned a second time by a good program, it came out differently. Now it is in doubt, and it learns nothing more.", next: "Learn it again" },
	{ says: "Learned again, from the same baskets. The wrong history is still there, beside the right one.", next: "Start again" },
];
function WentWrong() {
	const [i, setI] = useState(0);
	const s = TOLD[i], doubt = i > 0;
	const line = (y: number, wrong: boolean, says: string, value: string) => (
		<g>
			<path d={`M14 ${y}H176`} stroke={A} strokeWidth={3} strokeDasharray={wrong ? "5 5" : undefined} />
			{[14, 54, 94, 134, 174].map((x) => <circle key={x} cx={x} cy={y} r={9} fill="var(--bg)" stroke={A} strokeWidth={2.5} strokeDasharray={wrong ? "4 3" : undefined} />)}
			<text x={198} y={y - 1} fill="var(--fg)" fontSize={22} style={{ fontFamily: "var(--font-display)" }}>{value}</text>
			<text x={198} y={y + 17} fill="var(--fg)" opacity={0.8} fontSize={13} style={FONT}>{says}</text>
		</g>
	);
	return (
		<Card title="Put wrong learning right." text="Knotrail can't see the mistake by itself. Once a check finds it, the doubt stays, also after a restart, until it is learned again." href="/went-wrong" more="Go wrong, and put it right" says={s.says} picture={
			<svg viewBox="0 0 300 120" className="w-full h-auto" role="img" aria-label={"What a pound coin weighs. " + s.says} fill="none">
				{line(i === 2 ? 34 : 60, doubt, i === 0 ? "for a pound coin" : i === 1 ? "in doubt" : "wrong, and kept", "10.24 g")}
				{i === 2 && line(90, false, "learned again", "8.75 g")}
			</svg>
		}>
			<Press onClick={() => setI((i + 1) % TOLD.length)}>{s.next}</Press>
		</Card>
	);
}

export function MatterCards() {
	return (
		<>
			<LongRun /><Remember /><WentWrong />
			<p className="col-span-12 voice-system text-base opacity-75">These three are drawings. The pages behind them run real Knotrail in your browser.</p>
		</>
	);
}
