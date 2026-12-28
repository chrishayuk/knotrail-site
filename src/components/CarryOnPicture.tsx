"use client";

import { useEffect, useRef, useState } from "react";
import { swap } from "@chrishayuk/hause/sound";
import { ShopDays, SQUARES } from "@/components/ShopDays";
import { Stage } from "@/components/Stage";
import { shop, sum, type Answer, type Shop, type State } from "@/lib/restart";

const A = "var(--color-accent)", QUIET = "var(--color-mist)";
const SPAN = 100, STEP = 10;
const pounds = (n: number) => "£" + n.toLocaleString("en-GB");
type Now = { state: State | null; ran: number[]; title: string; says: string };
const FIRST: Now = { state: null, ran: [], title: "A small shop.", says: "Every evening it counts the boxes on its shelf and the money it has taken. Run a few days. Then save them, close the engine and see what is left." };
const CLOSED: State = { graph: "", here: 0, lost: 0, days: [] };

/** A shop that is run, saved, closed and opened again. Knotrail itself does all of it, compiled for the browser. */
export function CarryOnPicture({ short = false }: { short?: boolean }) {
	const [now, setNow] = useState<Now>(FIRST);
	const [busy, setBusy] = useState(false);
	const [failed, setFailed] = useState(false);
	/** Bytes of the closed file, or null while the shop is open. */
	const [closed, setClosed] = useState<{ days: number; size: number } | null>(null);
	const [saved, setSaved] = useState(0);
	const [proof, setProof] = useState<{ one: Answer; other: Answer } | null>(null);
	const play = useRef<Shop | null>(null), file = useRef<Uint8Array | undefined>(undefined), stops = useRef(0);
	const gone = useRef(false);
	useEffect(() => { gone.current = false; return () => { gone.current = true; }; }, []);
	const act = async (run: (s: Shop) => Promise<void> | void) => {
		if (busy) return;
		setBusy(true);
		try {
			// The engine is loaded with the first press, so a page that only shows this costs nothing.
			if (!play.current) { const s = await shop(); await s.open(); play.current = s; }
			await run(play.current);
			swap();
		} catch { if (!gone.current) setFailed(true); }
		if (!gone.current) setBusy(false);
	};
	const days = now.state?.days.length ?? 0, full = days >= SPAN;
	const go = () => act(async (s) => {
		const next = s.days(STEP), at = next.days.length, last = next.days[at - 1];
		let one: { one: Answer; other: Answer } | null = null;
		if (at >= SPAN) { const whole = await shop(); await whole.open(); whole.days(SPAN); one = { one: s.ask(SPAN - 1).answer, other: whole.ask(SPAN - 1).answer }; whole.close(); }
		setProof(one);
		setNow({ state: next, ran: next.work.ran, title: `Day ${at}.`, says: `${last.shelf} boxes on the shelf and ${pounds(last.total ?? 0)} taken so far. These ${STEP} days took ${sum(next.work)} steps. ${at >= SPAN ? "" : at > saved ? "None of them is saved yet." : ""}` });
	});
	const close = (save: boolean) => act((s) => {
		if (save) { const did = s.save(); file.current = s.files(); setSaved(did.days.length); }
		const kept = save ? days : saved;
		s.close(); stops.current++;
		setClosed({ days: kept, size: file.current?.length ?? 0 });
		setNow({ state: CLOSED, ran: [], title: "Closed.", says: `The engine is gone, with all it had in memory. ${kept ? `What is left is a file with ${kept} days in it, ${Math.round((file.current?.length ?? 0) / 1000)} KB.` : "Nothing was ever saved, so nothing is left."}${!save && days > kept ? ` The ${days - kept} days that were not saved are lost.` : ""}` });
	});
	const open = () => act(async (s) => {
		const back = await s.open(file.current);
		setClosed(null);
		setNow({ state: back, ran: [], title: back.days.length ? "Here again." : "A new shop.", says: back.days.length ? `A new engine opened the file. ${back.days.length} days are back, with ${back.here} results, and no step ran. Go on as if nothing had happened.` : "There was nothing to go on from, so it begins at the first day." });
	});
	const again = () => act(async (s) => { file.current = undefined; stops.current = 0; await s.open(); setSaved(0); setClosed(null); setProof(null); setNow(FIRST); });
	if (failed) return <p className="voice-system text-lg">This browser couldn&apos;t load the demo. Reload the page, or try another browser.</p>;
	const button = "voice-system text-lg min-h-14 px-6";
	const main = closed ? { label: "Open it again", run: open } : full ? { label: "Start again", run: again } : { label: days ? `Run ${STEP} more days` : `Run ${STEP} days`, run: go };
	const body = (
		<>
			<ShopDays days={now.state?.days ?? []} span={SPAN} ran={now.ran} label={`${days} of ${SPAN} days. ${now.title} ${now.says}`} />
			{!short && <p className="voice-system text-base opacity-75 mt-3">{SQUARES}</p>}
			<div aria-live="polite" className="sm:min-h-44 mt-6">
				<p className="voice-editorial text-4xl leading-none">{now.title}</p>
				<p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{now.says}</p>
				{proof && <p className="voice-system text-lg leading-relaxed mt-4">{proof.one.provenance === proof.other.provenance && proof.one.total === proof.other.total ? `A second shop ran all ${SPAN} days without a stop, while this one was closed ${stops.current === 1 ? "once" : stops.current + " times"}. Both took ${pounds(proof.one.total)}, and both answers have the same fingerprint: ${proof.one.provenance.slice(0, 8)}.` : "A second shop that never stopped has another answer. That should never happen. Please report it."}</p>}
			</div>
			<div className="flex flex-wrap gap-3 mt-6">
				<button onClick={() => void main.run()} disabled={busy} className={button + " font-medium"} style={{ background: A, color: "var(--color-ink)" }}>{busy ? "One moment" : main.label}</button>
				{!closed && days > 0 && <button onClick={() => void close(true)} disabled={busy} className={button + " border-2"} style={{ borderColor: A }}>Save and close</button>}
				{!closed && !short && days > saved && <button onClick={() => void close(false)} disabled={busy} className={button + " border"} style={{ borderColor: QUIET }}>Close without saving</button>}
				{!short && !full && (days > 0 || closed) && <button onClick={() => void again()} disabled={busy} className={button + " border"} style={{ borderColor: QUIET }}>Start again</button>}
			</div>
		</>
	);
	if (short) return <div>{body}</div>;
	return <Stage keys={[{ key: " ", label: "run days, or open again", run: () => void main.run() }, { key: "s", label: "save and close", run: () => { if (!closed && days) void close(true); } }, { key: "r", label: "start again", run: () => void again() }]}>{body}</Stage>;
}
