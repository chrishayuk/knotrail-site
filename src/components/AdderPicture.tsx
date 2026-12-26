"use client";

import { useEffect, useState } from "react";
import { swap } from "@chrishayuk/hause/sound";
import { Behind, Dots, timed, type Dot, type Version, type Wire } from "@/components/Behind";
import { DRAWN } from "@/data/games";
import { games, type Added, type Games } from "@/lib/games";

const A = "var(--color-accent)", QUIET = "var(--color-mist)";
const GATES = [[10, 11], [20, 21, 22, 23, 24], [30, 31, 32, 33, 34], [40, 41, 42, 43, 44]];
const SUM = [10, 22, 32, 42, 44], WORTH = [1, 2, 4, 8, 16];
const WIRES: Wire[] = DRAWN.flatMap(([id, , reads]) => reads.map((from): Wire => [from, id]));

/** Two numbers added by 17 gates. Knotrail itself runs them, compiled for the browser. */
export function AdderPicture() {
	const [play, setPlay] = useState<Games | null>(null);
	const [now, setNow] = useState<{ a: number; b: number; got: Added; said: string } | null>(null);
	const [versions, setVersions] = useState<Version[]>([]);
	const [failed, setFailed] = useState(false);
	useEffect(() => {
		let gone = false;
		games().then((g) => { if (gone) return;
			const [got, ms] = timed(() => g.add(7, 0));
			setPlay(g); setNow({ a: 7, b: 0, got: { ...got, ran: [] }, said: "" }); setVersions([{ name: "7 + 0", ran: null, kept: 0, ms }]);
		 }).catch(() => !gone && setFailed(true));
		return () => { gone = true; };
	}, []);
	if (failed) return <p className="voice-system text-lg">This browser couldn&apos;t load the demo. Reload the page, or try another browser.</p>;
	const { a, b, got, said } = now ?? { a: 7, b: 0, got: { on: [], ran: [], kept: 0 }, said: "" };
	const set = (x: number, y: number) => {
		if (!play) return;
		const [next, ms] = timed(() => play.add(x, y)), n = next.ran.length;
		setVersions((v) => [...v, { name: `${x} + ${y}`, ran: n, kept: next.kept, ms }]);
		setNow({ a: x, b: y, got: next, said: n === 0 ? "Knotrail remembered this one, so no gate ran." : `${n} of the 17 gates ran. The rest kept their answers.` });
		swap();
	};
	const sum = SUM.reduce((n, id, i) => n + (got.on.includes(id) ? WORTH[i] : 0), 0);
	const row = (name: string, value: number, flip: (next: number) => void) => (
		<>
			<span className="voice-editorial text-2xl sm:text-4xl self-center">{value}</span><span />
			{[3, 2, 1, 0].map((i) => {
				const on = ((value >> i) & 1) === 1;
				return <button key={i} disabled={!play} onClick={() => flip(value ^ (1 << i))} aria-pressed={on} aria-label={`${name}, switch worth ${WORTH[i]}`} className="voice-system text-lg sm:text-xl min-h-12 border-2" style={{ borderColor: on ? A : QUIET, background: on ? A : "transparent", color: on ? "var(--color-ink)" : undefined }}>{WORTH[i]}</button>;
			})}
		</>
	);
	const [label, go] = a === 7 && b === 0 ? ["Add 1", () => set(7, 1)] as const : a === 7 && b === 1 ? ["Take the 1 away again", () => set(7, 0)] as const : ["Back to 7 + 0", () => set(7, 0)] as const;
	return (
		<div>
			<div className="grid grid-cols-[2.2rem_minmax(0,1fr)_repeat(4,minmax(0,1fr))] sm:grid-cols-[4rem_repeat(5,minmax(0,1fr))] gap-2 sm:gap-3">
				{row("First number", a, (n) => set(n, b))}
				{row("Second number", b, (n) => set(a, n))}
				<span className="voice-system text-sm self-center opacity-80">gates</span><span />
				{[3, 2, 1, 0].map((i) => (
					<div key={i} className="border flex flex-wrap content-center justify-center gap-1.5 p-2 min-h-24" style={{ borderColor: QUIET }} aria-hidden="true">
						{GATES[i].map((id) => { const ran = got.ran.includes(id), on = got.on.includes(id); return <span key={id} className="w-4 h-4 sm:w-6 sm:h-6 border-2" style={{ borderColor: ran ? A : QUIET, background: ran ? A : on ? QUIET : "transparent" }} />; })}
					</div>
				))}
				<span className="voice-editorial text-2xl sm:text-4xl self-center" style={{ color: A }}>{sum}</span>
				{[4, 3, 2, 1, 0].map((i) => { const on = got.on.includes(SUM[i]); return <span key={i} className="min-h-12 flex items-center justify-center border-2 rounded-full voice-system text-lg sm:text-xl" style={{ borderColor: on ? "var(--fg)" : QUIET, background: on ? "var(--fg)" : "transparent", color: on ? "var(--bg)" : undefined }}>{WORTH[i]}</span>; })}
			</div>
			<div aria-live="polite" className="sm:min-h-28"><p className="voice-editorial text-4xl leading-none mt-8">{a} + {b} = {sum}</p><p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{said || "The filled circles are worth " + sum + " together. Now add 1 and watch the gates."}</p></div>
			<button onClick={go} disabled={!play} className="voice-system text-lg font-medium min-h-14 px-8 mt-5 w-full sm:w-auto" style={{ background: A, color: "var(--color-ink)" }}>{play ? label : "Loading"}</button>
			<p className="voice-system text-base opacity-75 mt-5">Orange squares just ran. Grey ones are on. Press any switch to try other numbers.</p>
			<Behind things={25} links={34} code="games/src/adder.rs" versions={versions.map((v) => ({ ...v, back: () => { const [x, y] = v.name.split(" + ").map(Number); set(x, y); } }))} says="The switches are at the top. Lines lead down to the gates that read them. A gate runs again only if something it reads has changed.">
				<Dots width={400} height={285} r={13} label="8 switches and 17 gates, joined by 34 lines" wires={WIRES} dots={[
					...[0, 1, 2, 3].flatMap((i): Dot[] => [[a, 1, 28], [b, 5, 74]].map(([value, id, dx]) => ({ id: id + i, x: (3 - i) * 100 + dx, y: 24, label: String(WORTH[i]), shape: "round", on: ((value >> i) & 1) === 1 }))),
					...DRAWN.map(([id, kind, , x, y]): Dot => ({ id, x, y, label: kind, ran: got.ran.includes(id), on: got.on.includes(id) })),
				]} />
			</Behind>
		</div>
	);
}
