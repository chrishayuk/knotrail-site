"use client";

import { useEffect, useState } from "react";
import { swap } from "@chrishayuk/hause/sound";
import { ShopDays, SQUARES } from "@/components/ShopDays";
import { Stage } from "@/components/Stage";
import { shop, STEP, sum, touched, type Shop, type State, type Work } from "@/lib/restart";

const A = "var(--color-accent)", QUIET = "var(--color-mist)";
const DAYS = 100, BROKEN = 5, FOUND = 1000;
const pounds = (n: number) => "£" + n.toLocaleString("en-GB");
const count = (n: number) => n.toLocaleString("en-GB");
const WHAT = {
	broken: { button: `${BROKEN} boxes broke that day`, short: "The broken boxes", step: STEP.broken },
	taken: { button: `The till had ${pounds(FOUND)} more`, short: "The money", step: STEP.taken },
} as const;
type Kind = keyof typeof WHAT;
type Did = { kind: Kind; day: number; work: Work };

/** A hundred days that were saved and opened again, and one of them corrected. Knotrail itself works it out, compiled for the browser. */
export function PastPicture() {
	const [play, setPlay] = useState<Shop | null>(null);
	const [failed, setFailed] = useState(false);
	const [whole, setWhole] = useState<{ state: State; steps: number } | null>(null);
	const [now, setNow] = useState<State | null>(null);
	const [day, setDay] = useState(20);
	const [did, setDid] = useState<Did | null>(null);
	/** What each kind of correction cost on the day that is picked. */
	const [costs, setCosts] = useState<Partial<Record<Kind, Did>>>({});
	useEffect(() => {
		let gone = false;
		(async () => {
			const s = await shop();
			await s.open();
			const steps = sum(s.days(DAYS).work);
			s.save();
			const file = s.files();
			s.close();
			const state = await s.open(file);
			if (gone) return;
			setPlay(s); setWhole({ state, steps }); setNow(state);
		})().catch(() => !gone && setFailed(true));
		return () => { gone = true; };
	}, []);
	if (failed) return <p className="voice-system text-lg">This browser couldn&apos;t load the demo. Reload the page, or try another browser.</p>;
	const back = () => { if (!play || !did) return; setNow(play.restore(did.day - 1, WHAT[did.kind].step)); setDid(null); swap(); };
	const pick = (to: number) => { if (did) back(); setDay(to); setCosts({}); };
	const correct = (kind: Kind) => {
		if (!play || !whole) return;
		// One correction at a time, so that each is compared with the days as they were first told.
		if (did) play.restore(did.day - 1, WHAT[did.kind].step);
		const was = whole.state.days[day - 1], value = kind === "broken" ? BROKEN : (was.taken ?? 0) + FOUND;
		const next = play.correct(day - 1, WHAT[kind].step, value), one = { kind, day, work: next.work };
		setNow(next); setDid(one); setCosts((all) => ({ ...all, [kind]: one })); swap();
	};
	const steps = did ? sum(did.work) : 0, reached = did ? touched(did.work) : [], last = reached.length ? reached[reached.length - 1] + 1 : day;
	const title = !whole ? "One moment." : !did ? "A hundred days, saved and opened again." : reached.length === DAYS - did.day + 1 && did.kind === "taken" ? `${reached.length === 1 ? "Only that day." : "Every day since."}` : `${reached.length} ${reached.length === 1 ? "day" : "days"}. Then it stops.`;
	const says = !whole ? "Running a hundred days, saving them and opening the file." : !did ? `Running them took ${count(whole.steps)} steps. Opening them again took none. Now say that something else happened on day ${day}.`
		: did.kind === "broken" ? `${BROKEN} boxes fewer from day ${did.day} on, until the shelf was filled up again. Knotrail ran ${count(steps)} steps on ${reached.length} ${reached.length === 1 ? "day" : "days"} and found nothing different after day ${last}. The other days were left alone.`
		: `${pounds(FOUND)} more on day ${did.day} is ${pounds(FOUND)} more in the total of each day after it. So Knotrail had to run ${count(steps)} steps on ${reached.length} ${reached.length === 1 ? "day" : "days"}. Nothing can be left out here: every one of those totals was wrong.`;
	const button = "voice-system text-lg min-h-14 px-6";
	const both = costs.broken && costs.taken;
	return (
		<Stage keys={[{ key: "b", label: "boxes broke", run: () => correct("broken") }, { key: "m", label: "more money", run: () => correct("taken") }, { key: "t", label: "take it back", run: back }, { key: "ArrowLeft", label: "a day earlier", run: () => pick(Math.max(1, day - 1)) }, { key: "ArrowRight", label: "a day later", run: () => pick(Math.min(DAYS, day + 1)) }]}>
			<ShopDays days={now?.days ?? []} span={DAYS} ran={did?.work.ran} before={did ? whole?.state.days : []} label={`A hundred days. ${title} ${says}`} />
			<p className="voice-system text-base opacity-75 mt-3">{SQUARES}{did ? " The dashed lines are the days as they were first told." : ""}</p>
			<div aria-live="polite" className="sm:min-h-48 mt-6">
				<p className="voice-evidence text-sm" style={{ color: did ? A : undefined }}>{did ? `${count(steps)} STEPS RAN · ${reached.length} OF ${DAYS} DAYS` : whole ? "NOTHING RAN" : "LOADING"}</p>
				<p className="voice-editorial text-4xl leading-none mt-3">{title}</p>
				<p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{says}</p>
			</div>
			<label className="voice-system text-lg block mt-6">Day {day}<input type="range" min={1} max={DAYS} value={day} disabled={!whole} onChange={(e) => pick(Number(e.target.value))} className="w-full mt-2" style={{ accentColor: A }} aria-label="The day to correct" /></label>
			<div className="flex flex-wrap gap-3 mt-4">
				{(["broken", "taken"] as const).map((kind) => <button key={kind} onClick={() => correct(kind)} disabled={!whole} aria-pressed={did?.kind === kind} className={button + " font-medium border-2"} style={{ borderColor: A, background: did?.kind === kind ? A : "transparent", color: did?.kind === kind ? "var(--color-ink)" : undefined }}>{WHAT[kind].button}</button>)}
				<button onClick={back} disabled={!did} className={button + " border"} style={{ borderColor: QUIET, opacity: did ? 1 : 0.4 }}>Take it back</button>
			</div>
			{both && whole && (
				<table className="voice-system text-base w-full mt-8 text-left">
					<caption className="voice-editorial text-2xl text-left mb-3">The same day, two corrections</caption>
					<thead><tr className="opacity-75"><th className="font-normal py-2 pr-4" scope="col">Correction on day {day}</th><th className="font-normal py-2 pr-4" scope="col">Days reached</th><th className="font-normal py-2" scope="col">Steps run</th></tr></thead>
					<tbody>
						{(["broken", "taken"] as const).map((kind) => <tr key={kind} className="border-t" style={{ borderColor: QUIET }}><th scope="row" className="font-normal py-2 pr-4">{WHAT[kind].short}</th><td className="py-2 pr-4">{touched(costs[kind]!.work).length}</td><td className="py-2">{count(sum(costs[kind]!.work))}</td></tr>)}
						<tr className="border-t" style={{ borderColor: QUIET }}><th scope="row" className="font-normal py-2 pr-4">All {DAYS} days from nothing</th><td className="py-2 pr-4">{DAYS}</td><td className="py-2">{count(whole.steps)}</td></tr>
					</tbody>
				</table>
			)}
		</Stage>
	);
}
