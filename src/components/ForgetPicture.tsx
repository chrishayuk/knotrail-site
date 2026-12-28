"use client";

import { useEffect, useState } from "react";
import { swap } from "@chrishayuk/hause/sound";
import { ShopDays, SQUARES } from "@/components/ShopDays";
import { Stage } from "@/components/Stage";
import { shop, STEPS_A_DAY, sum, touched, type Answer, type Shop, type State, type Work } from "@/lib/restart";

const A = "var(--color-accent)", QUIET = "var(--color-mist)";
const DAYS = 100, CHECK = 75;
const pounds = (n: number) => "£" + n.toLocaleString("en-GB");
const count = (n: number) => n.toLocaleString("en-GB");
type Side = { state: State; ran: number[]; asked?: { answer: Answer; work: Work } };
type Phase = "start" | "run" | "forgot" | "asked";

/** Two shops with the same days. One never stops. The other one loses every result it kept. */
export function ForgetPicture() {
	const [play, setPlay] = useState<[Shop, Shop] | null>(null);
	const [failed, setFailed] = useState(false);
	const [phase, setPhase] = useState<Phase>("start");
	const [sides, setSides] = useState<[Side, Side] | null>(null);
	const [marked, setMarked] = useState(false);
	const [busy, setBusy] = useState(false);
	/** What the question took without and with a checkpoint, once both were tried. */
	const [costs, setCosts] = useState<{ without?: number; with?: number }>({});
	useEffect(() => {
		let gone = false;
		Promise.all([shop(), shop()]).then((both) => !gone && setPlay(both)).catch(() => !gone && setFailed(true));
		return () => { gone = true; };
	}, []);
	if (failed) return <p className="voice-system text-lg">This browser couldn&apos;t load the demo. Reload the page, or try another browser.</p>;
	const act = async (run: (never: Shop, other: Shop) => Promise<void> | void) => {
		if (!play || busy) return;
		setBusy(true);
		try { await run(...play); swap(); } catch { setFailed(true); }
		setBusy(false);
	};
	const begin = () => act(async (never, other) => {
		await never.open(); await other.open();
		const one = never.days(DAYS);
		let two: State & { work: Work };
		if (marked) { other.days(CHECK); other.checkpoint(); two = other.days(DAYS - CHECK); } else two = other.days(DAYS);
		setSides([{ state: one, ran: one.work.ran }, { state: two, ran: one.work.ran }]); setPhase("run");
	});
	const forget = () => act(async (_, other) => {
		other.save(); other.forget();
		const file = other.files();
		other.close();
		const state = await other.open(file);
		setSides((all) => all && [{ ...all[0], ran: [] }, { state, ran: [] }]); setPhase("forgot");
	});
	const ask = () => act((never, other) => {
		const one = never.ask(DAYS - 1), two = other.ask(DAYS - 1);
		setSides([{ state: one, ran: one.work.ran, asked: one }, { state: two, ran: two.work.ran, asked: two }]);
		setCosts((all) => ({ ...all, [marked ? "with" : "without"]: sum(two.work) })); setPhase("asked");
	});
	const again = () => { setSides(null); setPhase("start"); };
	const next = phase === "start" ? { label: `Run both for ${DAYS} days`, run: begin } : phase === "run" ? { label: "Make the second one forget", run: forget } : phase === "forgot" ? { label: "Ask both the same question", run: ask } : { label: "Start again", run: again };
	const [one, two] = sides ?? [], same = one?.asked && two?.asked && one.asked.answer.provenance === two.asked.answer.provenance && one.asked.answer.total === two.asked.answer.total && one.asked.answer.shelf === two.asked.answer.shelf && one.state.graph === two.state.graph;
	const title = phase === "start" ? "Two shops, the same days." : phase === "run" ? "So far they are the same." : phase === "forgot" ? (two!.state.here ? "Nearly everything is gone." : "Everything is gone.") : same ? "The same answer. It cost more." : "They differ.";
	const says = phase === "start" ? "Both are told what happened on each day. The first keeps running. The second will be stopped, and every result it has kept will be thrown away."
		: phase === "run" ? `Each has ${count(DAYS * STEPS_A_DAY)} results.${marked ? ` The second one also wrote a checkpoint after day ${CHECK}, and worked it out again to make sure of it.` : ""}`
		: phase === "forgot" ? `The second shop was saved and robbed of every result, closed, and opened again. It knows what it was told and which graph it ran on${two!.state.here ? `, and has ${two!.state.here} results from its checkpoint` : ""}. Its numbers are not there. Knotrail doesn't work them out by itself. It waits until somebody asks.`
		: same ? `How much money has the shop taken, and what is on the shelf? The first one had the answer. The second one ran ${count(sum(two!.asked!.work))} steps${marked ? ` from day ${touched(two!.asked!.work)[0] + 1} on` : ""} to find it again, from what it was told.` : "That should never happen. Please report it.";
	const side = (i: 0 | 1) => {
		const s = sides?.[i];
		return (
			<section className="min-w-0" aria-label={i ? "The shop that was stopped" : "The shop that never stopped"}>
				<p className="voice-evidence text-sm" style={{ color: i ? A : undefined }}>{i ? "STOPPED AND ROBBED" : "NEVER STOPPED"}</p>
				<div className="mt-4"><ShopDays days={s?.state.days ?? []} span={DAYS} ran={s?.ran} label={s ? `${s.state.here} results are here and ${s.state.lost} are not.` : "No days yet."} /></div>
				<dl className="grid grid-cols-2 gap-px mt-4 border" style={{ borderColor: QUIET, background: QUIET }}>
					{([["Money taken", s?.asked ? pounds(s.asked.answer.total) : "–"], ["On the shelf", s?.asked ? s.asked.answer.shelf + " boxes" : "–"], ["Steps for the answer", s?.asked ? count(sum(s.asked.work)) : "–"], ["Fingerprint", s?.asked ? s.asked.answer.provenance.slice(0, 8) : "–"]] as const).map(([name, value]) => <div key={name} className="p-4" style={{ background: "var(--bg)" }}><dt className="voice-system text-base opacity-75">{name}</dt><dd className="voice-editorial text-2xl mt-1">{value}</dd></div>)}
				</dl>
			</section>
		);
	};
	return (
		<Stage keys={[{ key: " ", label: "next", run: () => void next.run() }]}>
			<div className="grid gap-10 md:grid-cols-2">{side(0)}{side(1)}</div>
			<p className="voice-system text-base opacity-75 mt-4">{SQUARES}</p>
			<div aria-live="polite" className="sm:min-h-40 mt-6">
				<p className="voice-editorial text-4xl leading-none">{title}</p>
				<p className="voice-system text-lg leading-relaxed opacity-85 mt-4 max-w-3xl">{says}</p>
			</div>
			<div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-6">
				<button onClick={() => void next.run()} disabled={!play || busy} className="voice-system text-lg font-medium min-h-14 px-6" style={{ background: A, color: "var(--color-ink)" }}>{!play ? "Loading" : next.label}</button>
				<label className="voice-system text-base min-h-12 inline-flex items-center gap-3" style={{ opacity: phase === "start" || phase === "asked" ? 1 : 0.5 }}><input type="checkbox" checked={marked} disabled={phase !== "start" && phase !== "asked"} onChange={(e) => { setMarked(e.target.checked); again(); }} className="w-5 h-5" style={{ accentColor: A }} />Write a checkpoint after day {CHECK} first</label>
			</div>
			{costs.without !== undefined && costs.with !== undefined && <p className="voice-system text-lg leading-relaxed mt-6">Without a checkpoint the question took {count(costs.without)} steps. With one, {count(costs.with)}.</p>}
			{phase === "asked" && costs.with === undefined && <p className="voice-system text-lg leading-relaxed mt-6">Now tick the box and try again. How many steps does a checkpoint save?</p>}
		</Stage>
	);
}
