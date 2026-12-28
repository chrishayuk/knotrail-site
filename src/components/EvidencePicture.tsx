"use client";

import { useEffect, useRef, useState } from "react";
import { swap } from "@chrishayuk/hause/sound";
import { ShopDays, SQUARES } from "@/components/ShopDays";
import { Stage } from "@/components/Stage";
import { shop, STEP, STEPS_A_DAY, sum, type Shop, type State } from "@/lib/restart";

const A = "var(--color-accent)", QUIET = "var(--color-mist)";
const DAYS = 100, CHECK = 75, FOUND = 1000, CHOICES = [20, 90];
const pounds = (n: number) => "£" + n.toLocaleString("en-GB");
const count = (n: number) => n.toLocaleString("en-GB");
type Fix = { day: number; was: number; now: number };
type Did = { title: string; says: string; ran: number[] };

/** What a saved calculation consists of. The results can be thrown away and are built again before your eyes. */
export function EvidencePicture() {
	const [play, setPlay] = useState<Shop | null>(null);
	const [failed, setFailed] = useState(false);
	const [state, setState] = useState<State | null>(null);
	const [fixes, setFixes] = useState<Fix[]>([]);
	const [did, setDid] = useState<Did | null>(null);
	const [busy, setBusy] = useState(false);
	const alive = useRef(true);
	const begin = async (s: Shop) => { await s.open(); s.days(CHECK); s.checkpoint(); const next = s.days(DAYS - CHECK); s.save(); return next; };
	useEffect(() => {
		alive.current = true;
		shop().then(async (s) => { const next = await begin(s); if (alive.current) { setPlay(s); setState(next); } }).catch(() => alive.current && setFailed(true));
		return () => { alive.current = false; };
	}, []);
	if (failed) return <p className="voice-system text-lg">This browser couldn&apos;t load the demo. Reload the page, or try another browser.</p>;
	const act = async (run: (s: Shop) => Promise<void> | void) => { if (!play || busy) return; setBusy(true); try { swap(); await run(play); } catch { setFailed(true); } if (alive.current) setBusy(false); };
	const lost = state?.lost ?? 0, isVoid = fixes.some((f) => f.day <= CHECK);
	const discard = () => act(async (s) => {
		s.save(); s.forget();
		const file = s.files();
		s.close();
		const next = await s.open(file);
		setState(next);
		setDid({ title: "The results are gone.", says: `The other three are as they were.${next.here ? ` The checkpoint still holds ${next.here} results, those that later days need.` : ""} Knotrail works out nothing until somebody asks.`, ran: [] });
	});
	const rebuild = () => act(async (s) => {
		const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches, ran = Array(DAYS).fill(0) as number[];
		let steps = 0, next: State | null = null;
		for (let day = 0; day < DAYS && alive.current; day++) {
			const one = s.rebuild(day);
			one.work.ran.forEach((n, d) => { ran[d] += n; });
			steps += sum(one.work); next = one;
			if (still) continue;
			setState(one); setDid({ title: `Day ${day + 1}.`, says: `${count(steps)} steps so far.`, ran: [...ran] });
			await new Promise((done) => setTimeout(done, 25));
		}
		if (next && alive.current) { setState(next); setDid({ title: "Everything is back.", says: `${count(steps)} steps, worked out from what the shop was told. All ${count(next.here)} results are here again.`, ran }); }
	});
	const fix = (day: number) => act((s) => {
		const was = s.ask(day - 1).days[day - 1].taken ?? 0, next = s.correct(day - 1, STEP.taken, was + FOUND);
		s.save();
		setState(next); setFixes((all) => [...all, { day, was, now: was + FOUND }]);
		setDid({ title: `Day ${day}, said again.`, says: `First told: ${pounds(was)}. Now: ${pounds(was + FOUND)}. Both are kept. ${count(sum(next.work))} steps ran to follow it.${day <= CHECK && !isVoid ? ` The checkpoint after day ${CHECK} rests on day ${day}, so it no longer counts. Without it, everything has to come from what the shop was told.` : ""}`, ran: next.work.ran });
	});
	const again = () => act(async (s) => { setState(await begin(s)); setFixes([]); setDid(null); });
	const layers: { name: string; has: string; text: string; gone: string; full: number }[] = [
		{ name: "What it was told", has: `${DAYS} days${fixes.length ? `, ${fixes.length} ${fixes.length === 1 ? "correction" : "corrections"}` : ""}`, text: "Everything observed from outside, and every correction beside what was first said.", gone: "Can't be made again. Keep a backup.", full: 1 },
		{ name: "Versions of the graph", has: state ? `1 version, ${state.graph.slice(0, 8)}` : "", text: "Which steps there are and what each one reads. Every version has a fingerprint.", gone: "Can't be made again. Keep a backup.", full: 1 },
		{ name: "Checkpoints", has: isVoid ? `After day ${CHECK}: no longer counts` : `After day ${CHECK}, worked out twice`, text: "A point to go on from. It counts once Knotrail has worked it out again and got the same.", gone: "Can be lost. Then the way back is longer.", full: isVoid ? 0 : 1 },
		{ name: "Results", has: state ? `${count(state.here)} of ${count(DAYS * STEPS_A_DAY)}` : "", text: "What the steps gave. Kept so that nothing has to run twice.", gone: "Can be thrown away and made again.", full: state ? state.here / (DAYS * STEPS_A_DAY) : 0 },
	];
	const button = "voice-system text-lg min-h-14 px-6";
	return (
		<Stage keys={[{ key: " ", label: "throw away, or build again", run: () => void (lost ? rebuild() : discard()) }, { key: "r", label: "start again", run: () => void again() }]}>
			<ol className="grid gap-3">
				{layers.map((l, i) => (
					<li key={l.name} className="border-2 relative overflow-hidden" style={{ borderColor: i === 3 ? A : QUIET, borderStyle: l.full ? "solid" : "dashed" }}>
						<div aria-hidden className="absolute inset-y-0 left-0" style={{ width: `${l.full * 100}%`, background: i === 3 ? A : QUIET, opacity: 0.18, transition: i === 3 && busy ? undefined : "width var(--motion-considered) var(--ease-hause)" }} />
						<div className="relative p-4 sm:p-5 grid gap-x-6 gap-y-1 sm:grid-cols-[1fr_auto]">
							<h3 className="voice-editorial text-2xl sm:text-3xl">{l.name}</h3>
							<p className="voice-evidence text-sm sm:text-right self-center">{l.has}</p>
							<p className="voice-system text-base opacity-85">{l.text}</p>
							<p className="voice-system text-base sm:text-right" style={{ color: i === 3 ? A : undefined, opacity: i === 3 ? 1 : 0.75 }}>{l.gone}</p>
						</div>
					</li>
				))}
			</ol>
			<div className="mt-8"><ShopDays days={state?.days ?? []} span={DAYS} ran={did?.ran} label={state ? `${state.here} results are here and ${state.lost} are not.` : "Loading."} /></div>
			<p className="voice-system text-base opacity-75 mt-3">{SQUARES}</p>
			<div aria-live={busy ? "off" : "polite"} className="sm:min-h-36 mt-6">
				<p className="voice-editorial text-4xl leading-none">{!state ? "One moment." : did ? did.title : "A shop after a hundred days."}</p>
				<p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{did ? did.says : "Four kinds of things are in its file. Only one of them can go without losing anything for good. Try it."}</p>
			</div>
			<div className="flex flex-wrap gap-3 mt-6">
				<button onClick={() => void (lost ? rebuild() : discard())} disabled={!play || busy} className={button + " font-medium"} style={{ background: A, color: "var(--color-ink)" }}>{!play ? "Loading" : busy ? "One moment" : lost ? "Build them again" : "Throw the results away"}</button>
				{CHOICES.map((day) => <button key={day} onClick={() => void fix(day)} disabled={!play || busy || fixes.some((f) => f.day === day)} className={button + " border"} style={{ borderColor: QUIET, opacity: fixes.some((f) => f.day === day) ? 0.4 : 1 }}>Correct day {day}</button>)}
				<button onClick={() => void again()} disabled={!play || busy} className={button + " border"} style={{ borderColor: QUIET }}>Start again</button>
			</div>
		</Stage>
	);
}
