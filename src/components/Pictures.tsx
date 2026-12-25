"use client";

import { useState, type KeyboardEvent } from "react";
import { swap, tick } from "@chrishayuk/hause/sound";
import type { Step } from "./RunTrace";

/** The home page's three pictures. Each one is a drawing, one line of text and one thing to press. */
const ACCENT = "var(--color-accent)";
const QUIET = "var(--color-mist)";
const EASE = "stroke var(--motion-considered) var(--ease-hause), opacity var(--motion-considered) var(--ease-hause)";

type Place = { id: number; name: string; what: string; x: number; y: number };
const PLACES: Place[] = [
	{ id: 3, name: "Spare", what: "plant", x: 0, y: 10 }, { id: 1, name: "North", what: "plant", x: 0, y: 150 }, { id: 2, name: "South", what: "plant", x: 0, y: 290 },
	{ id: 4, name: "East", what: "junction", x: 225, y: 80 }, { id: 5, name: "West", what: "junction", x: 225, y: 290 }, { id: 6, name: "Town", what: "homes", x: 450, y: 185 },
];
const LINES: [from: number, to: number][] = [[3, 4], [1, 4], [2, 5], [4, 6], [5, 6]];
const W = 150, H = 84;
const at = (id: number) => PLACES.find((p) => p.id === id)!;
const curve = (a: Place, b: Place) => `M${a.x + W} ${a.y + H / 2}C${a.x + W + 40} ${a.y + H / 2} ${b.x - 40} ${b.y + H / 2} ${b.x} ${b.y + H / 2}`;

function Grid({ lit, wires, label, town, dashed = false, onPick, picked }: { lit: number[]; wires: string[]; label: string; town?: string; dashed?: boolean; onPick?: (id: number) => void; picked?: number }) {
	return (
		<svg viewBox="-3 0 606 384" className="w-full h-auto" role={onPick ? "group" : "img"} aria-label={label}>
			{LINES.map(([a, b]) => {
				const on = wires.includes(a + "-" + b);
				return <path key={a + "-" + b} d={curve(at(a), at(b))} fill="none" stroke={on ? ACCENT : QUIET} strokeWidth={on ? 5 : 2} strokeDasharray={dashed && a === 3 && !on ? "6 7" : undefined} style={{ transition: EASE }} />;
			})}
			{PLACES.map((p) => {
				const on = lit.includes(p.id);
				const press = onPick && {
					role: "button", tabIndex: 0, "aria-pressed": picked === p.id, "aria-label": p.name, onClick: () => onPick(p.id), style: { cursor: "pointer" },
					onKeyDown: (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(p.id); } },
				};
				return (
					<g key={p.id} {...press}>
						<rect x={p.x} y={p.y} width={W} height={H} fill="var(--bg)" stroke={on ? ACCENT : QUIET} strokeWidth={on ? 3 : 1.5} style={{ transition: EASE }} />
						{on && <rect x={p.x} y={p.y} width={W} height={H} fill={ACCENT} opacity={0.16} />}
						<text x={p.x + 16} y={p.y + 38} fill="var(--fg)" fontSize={27} style={{ fontFamily: "var(--font-display)" }}>{p.name}</text>
						<text x={p.x + 16} y={p.y + 64} fill="var(--fg)" opacity={0.7} fontSize={18} style={{ fontFamily: "var(--font-system)" }}>{p.id === 6 && town ? "gets " + town : p.what}</text>
					</g>
				);
			})}
		</svg>
	);
}

function Press({ children, onClick }: { children: string; onClick: () => void }) {
	return <button onClick={onClick} className="voice-system text-base font-medium min-h-12 px-6" style={{ background: ACCENT, color: "var(--color-ink)" }}>{children}</button>;
}

/** Change: the recorded run, one press at a time. */
const STORY = [
	{ says: "Two junctions send power to a town.", next: "Improve one line", wires: [] as string[] },
	{ says: "Only the town is affected. Nothing else is worked out again.", next: "Now break a plant", wires: ["4-6"] },
	{ says: "Every plant is checked. The spare one steps in. West is left alone.", next: "Start again", wires: ["1-4", "3-4", "4-6"] },
];
export function ChangePicture({ steps }: { steps: Step[] }) {
	const [i, setI] = useState(0);
	const s = STORY[i];
	return (
		<div>
			<Grid lit={i ? steps[i].ran : []} wires={s.wires} town={steps[i].town} dashed label={s.says + (i ? " Worked out again: " + PLACES.filter((p) => steps[i].ran.includes(p.id)).map((p) => p.name).join(", ") + "." : "")} />
			<div className="flex flex-wrap items-center gap-x-6 gap-y-4 mt-6 sm:min-h-14">
				<Press onClick={() => { setI((i + 1) % STORY.length); swap(); }}>{s.next}</Press>
				<p aria-live="polite" className="voice-system text-base opacity-85 flex-1 basis-56">{s.says}</p>
			</div>
		</div>
	);
}

/** Follow: press a place and everything it can reach lights up. */
export function FollowPicture() {
	const [from, setFrom] = useState(1);
	const reached = [from], wires: string[] = [];
	for (let i = 0; i < reached.length; i++) for (const [a, b] of LINES) if (a === reached[i]) { wires.push(a + "-" + b); if (!reached.includes(b)) reached.push(b); }
	const names = reached.slice(1).map((id) => at(id).name);
	return (
		<div>
			<Grid lit={reached} wires={wires} picked={from} onPick={(id) => { setFrom(id); tick(); }} label="A power grid. Press a place to see what it reaches." />
			<p aria-live="polite" className="voice-system text-base opacity-85 mt-6">{names.length ? `${at(from).name} reaches ${names.join(" and ")}.` : "Nothing depends on Town."}</p>
		</div>
	);
}

/** Go back: move a wire, then return. Both versions stay. */
export function BackPicture() {
	const [moved, setMoved] = useState(false);
	const box = (x: number, y: number, name: string) => <g key={name}><rect x={x} y={y} width={W} height={H} fill="var(--bg)" stroke={QUIET} strokeWidth={1.5} /><text x={x + 16} y={y + 51} fill="var(--fg)" fontSize={24} style={{ fontFamily: "var(--font-display)" }}>{name}</text></g>;
	const wire = (y: number, to: number) => `M150 ${y}C290 ${y} 310 ${to} 450 ${to}`;
	return (
		<div>
			<svg viewBox="-3 0 606 300" className="w-full h-auto" role="img" aria-label={moved ? "New version: the second wire goes to Switch B" : "First version: the second wire goes to Switch A"}>
				<path d={wire(130, 45)} fill="none" stroke={QUIET} strokeWidth={2} /><path d={wire(170, 245)} fill="none" stroke={QUIET} strokeWidth={2} />
				<path d={wire(150, moved ? 220 : 72)} fill="none" stroke={ACCENT} strokeWidth={5} />
				{box(0, 108, "Generator")}{box(450, 16, "Switch A")}{box(450, 190, "Switch B")}
			</svg>
			<div className="flex flex-wrap items-center gap-x-6 gap-y-4 mt-6">
				<Press onClick={() => { setMoved(!moved); swap(); }}>{moved ? "Go back" : "Move the wire"}</Press>
				<p aria-live="polite" className="voice-system text-base opacity-85 flex-1 basis-56">{moved ? "This is a new version. The first is still saved." : "This is the first version."}</p>
			</div>
		</div>
	);
}
