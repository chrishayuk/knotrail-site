"use client";

import { useEffect, useState } from "react";
import { swap as sound } from "@chrishayuk/hause/sound";
import { Stage } from "@/components/Stage";
import { scales, type Build, type Learned, type Scales, type State } from "@/lib/doubt";

const A = "var(--color-accent)", QUIET = "var(--color-mist)", FG = "var(--fg)";
const SYSTEM = { fontFamily: "var(--font-system)" };
const FIRST = 12, MOST = 24, GRAMS = 8.75;
const W = 600, H = 250, TOP = 12;
const grams = (n: number) => n.toFixed(2) + " g";
type Phase = "start" | "taught" | "fine" | "found" | "opened" | "again" | "end";

/** Scales that learn what a coin weighs from a program with a mistake, and what Knotrail does about it. */
export function WentWrongPicture() {
	const [play, setPlay] = useState<Scales | null>(null);
	const [failed, setFailed] = useState(false);
	const [build, setBuild] = useState<Build>("bad");
	const [phase, setPhase] = useState<Phase>("start");
	const [state, setState] = useState<State | null>(null);
	/** What came of the last basket that was weighed by hand. */
	const [one, setOne] = useState<"taken" | "refused" | null>(null);
	const [busy, setBusy] = useState(false);
	useEffect(() => {
		let gone = false;
		scales().then((s) => !gone && setPlay(s)).catch(() => !gone && setFailed(true));
		return () => { gone = true; };
	}, []);
	if (failed) return <p className="voice-system text-lg">This browser couldn&apos;t load the demo. Reload the page, or try another browser.</p>;
	const act = async (run: (s: Scales) => Promise<State> | State, to?: (s: State) => Phase) => {
		if (!play || busy) return;
		setBusy(true);
		try { const next = await run(play); setState(next); setOne(null); if (to) setPhase(to(next)); sound(); } catch { setFailed(true); }
		setBusy(false);
	};
	const teach = () => act(async (s) => { await s.open(build); s.weigh(FIRST); return s.save(); }, () => "taught");
	const check = () => act((s) => s.check(), (s) => (s.trust === "doubtful" ? "found" : "fine"));
	// From here on the program is the one that was built well.
	const reopen = (to: Phase) => act(async (s) => { s.save(); return s.open("good", s.files()); }, () => to);
	const learn = () => act((s) => s.again(), () => "again");
	const weigh = async () => {
		if (!state || phase === "start" || state.baskets.length >= MOST) return;
		let refused = false;
		await act((s) => { const did = s.weigh(1); refused = did.refused; return did; });
		setOne(refused ? "refused" : "taken");
	};
	const restart = () => { setPhase("start"); setState(null); setOne(null); };
	const next = { start: { label: `Weigh ${FIRST} baskets`, run: teach }, taught: { label: "Check what it learned", run: check }, fine: { label: "Start again", run: restart }, found: { label: "Repair it, and open it again", run: () => reopen("opened") }, opened: { label: "Let it learn again", run: learn }, again: { label: "Close it and open it again", run: () => reopen("end") }, end: { label: "Start again", run: restart } }[phase];
	const doubtful = state?.trust === "doubtful", now = state?.learned.at(-1), old = state?.replaced[0]?.learned, basket = state?.baskets.at(-1);
	const title = one === "refused" ? "It takes nothing in." : one === "taken" ? "One more basket." : { start: "Teach the scales.", taught: `A coin weighs ${now ? grams(now[1]) : ""}?`, fine: "Both learned the same.", found: "It learned something wrong.", opened: "Still in doubt.", again: "Learned again.", end: "Both histories are there." }[phase];
	const says = one === "refused" ? "Knotrail refused the basket. What it would add to is in doubt, so nothing may be built on it."
		: one === "taken" ? `${basket?.[0]} coins, ${basket?.[1]} grams. The scales learned from it, and that made a new version of the graph.`
		: { start: "Each basket has some pound coins in it. The scales know how many, and what they weigh together. From that they learn what one coin weighs. Each basket changes the graph a little.",
			taught: `A pound coin weighs ${GRAMS} grams. Knotrail doesn't know that, and has no reason to doubt anything. Somebody has to check.`,
			fine: "A program that was built well learned everything a second time, from the same baskets. It came to the same graphs, so there is no doubt. Start again with the mistake.",
			found: "A program that was built well learned everything a second time, from the same baskets, and came to something else. Now every graph that was learned is in doubt. Try to weigh one more basket.",
			opened: "The program is repaired, and the file was closed and opened by a new engine. The doubt is in the file, so it is still there. The graph has learned from wrong results, and a good program doesn't change that.",
			again: `The good program went through all ${state?.baskets.length ?? FIRST} baskets again, from what the scales were told. Now a coin weighs ${now ? grams(now[1]) : ""}, and the doubt is over.`,
			end: "What was learned from the mistake stays in the file, on a branch of its own, so anyone can see what happened. The graph that counts is the one that was learned again." }[phase];
	const most = Math.max(FIRST, state?.baskets.length ?? 0);
	const line = (all: Learned[]) => all.map(([, g], i) => `${i ? "L" : "M"}${(i / most) * W} ${H - (g / TOP) * H}`).join("");
	const facts: [string, string][] = [["One coin", now ? grams(now[1]) : "–"], ["Graph", now?.[0] ?? "–"], ["In doubt", !state ? "–" : doubtful ? "Yes" : "No"], ["Kept beside it", state ? (old ? `${old.length} graphs` : "Nothing") : "–"]];
	const button = "voice-system text-lg min-h-14 px-6";
	return (
		<Stage keys={[{ key: " ", label: "next", run: () => void next.run() }, { key: "w", label: "weigh one more", run: () => void weigh() }]}>
			<svg viewBox={`-4 -4 ${W + 8} ${H + 40}`} className="w-full h-auto" role="img" fill="none" aria-label={now ? `After ${state!.baskets.length} baskets the graph says that a coin weighs ${grams(now[1])}.${doubtful ? " It is in doubt." : ""}${old ? ` The graphs that were replaced ended at ${grams(old.at(-1)![1])}.` : ""}` : "Nothing was learned yet."}>
				<path d={`M0 ${H}H${W}`} stroke={FG} strokeWidth={1.5} />
				<path d={`M0 ${H - (GRAMS / TOP) * H}H${W}`} stroke={QUIET} strokeWidth={2} strokeDasharray="3 7" />
				<text x={W} y={H - (GRAMS / TOP) * H + 26} textAnchor="end" fill={FG} opacity={0.75} fontSize={20} style={SYSTEM}>a real coin, {GRAMS} g</text>
				<text x={0} y={H + 28} fill={FG} opacity={0.75} fontSize={20} style={SYSTEM}>0</text>
				<text x={W} y={H + 28} textAnchor="end" fill={FG} opacity={0.75} fontSize={20} style={SYSTEM}>{most} baskets</text>
				{old && <path d={line(old)} stroke={A} strokeWidth={3} strokeDasharray="8 7" />}
				{state && <path d={line(state.learned)} stroke={doubtful ? A : FG} strokeWidth={4} />}
				{state?.learned.map(([id, g], i) => <circle key={id} cx={(i / most) * W} cy={H - (g / TOP) * H} r={4.5} fill={doubtful ? A : FG} />)}
			</svg>
			<p className="voice-system text-base opacity-75 mt-3">What the graph says one coin weighs, after each basket. Orange: in doubt. Orange and broken: replaced, and kept.</p>
			<dl className="grid grid-cols-2 sm:grid-cols-4 gap-px mt-6 border" style={{ borderColor: QUIET, background: QUIET }}>
				{facts.map(([name, value]) => <div key={name} className="p-4" style={{ background: "var(--bg)" }}><dt className="voice-system text-base opacity-75">{name}</dt><dd className="voice-editorial text-2xl mt-1" style={name === "In doubt" && doubtful ? { color: A } : undefined}>{value}</dd></div>)}
			</dl>
			<div aria-live="polite" className="sm:min-h-44 mt-8">
				<p className="voice-editorial text-4xl leading-none">{title}</p>
				<p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{says}</p>
			</div>
			<div className="flex flex-wrap gap-3 mt-6">
				<button onClick={() => void next.run()} disabled={!play || busy} className={button + " font-medium"} style={{ background: A, color: "var(--color-ink)" }}>{!play ? "Loading" : next.label}</button>
				{phase !== "start" && <button onClick={() => void weigh()} disabled={busy || (state?.baskets.length ?? 0) >= MOST} className={button + " border"} style={{ borderColor: QUIET }}>Weigh one more basket</button>}
			</div>
			{phase === "start" && (
				<div className="flex flex-wrap items-center gap-2 mt-5" role="group" aria-label="Which program the scales run">
					{([["bad", "The program counts one coin too few"], ["good", "The program is right"]] as const).map(([to, label]) => <button key={to} onClick={() => setBuild(to)} aria-pressed={build === to} className="voice-system text-base min-h-12 px-4 border-2" style={{ borderColor: build === to ? A : QUIET, background: build === to ? A : "transparent", color: build === to ? "var(--color-ink)" : undefined }}>{label}</button>)}
				</div>
			)}
		</Stage>
	);
}
