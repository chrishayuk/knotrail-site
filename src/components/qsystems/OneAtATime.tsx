"use client";
import { useState } from "react";
import { oneAtATime } from "@/lib/qsystems/engine";
import { Failed, Next } from "./Parts";

const STOPS = ["150", "300", "600", "1,200"];
/** The same questions, with one reply each time instead of every reply. */
export function OneAtATime() {
	const [seed, setSeed] = useState(1), [done, setDone] = useState<number[][]>([]), [step, setStep] = useState(0), [busy, setBusy] = useState(false), [why, setWhy] = useState("");
	const go = async () => {
		if (step === 0) { setStep(1); setBusy(true); try { setDone(await oneAtATime(seed, setDone)); } catch (e) { setWhy((e as Error).message); } setBusy(false); }
		else if (step < STOPS.length) setStep(step + 1); else { setSeed(seed + 1); setDone([]); setStep(0); }
	};
	const right = step ? done.filter((d) => d[step - 1] === 0).length : 0;
	return (
		<div className="q-demo q-screen">
			<div className="q-learners" role="img" aria-label={`${right} of 64 learners found the whole grammar`}>{Array.from({ length: 64 }, (_, i) => { const off = step && done[i] ? done[i][step - 1] : null; return <span key={i} data-right={off === 0 || undefined}>{off === null ? "" : off || "✓"}</span>; })}</div>
			<dl className="q-counts"><div><dt>Replies heard</dt><dd>{step ? STOPS[step - 1] : 0}</dd></div><div><dt>Learners that found every rule</dt><dd>{right} of 64</dd></div></dl>
			<p className="q-says" aria-live="polite">{step === 0 ? "64 new learners. For every question they hear one way to say it, and not that there are others." : busy ? "They are learning, here in your browser." : step === 1 ? (right ? "With as many replies as before, almost none get there." : "With as many replies as before, not one gets there. Each number is how many rules it is missing.") : step < STOPS.length ? "More replies help." : "Eight times as many replies, and they get there. A complete answer is worth a great deal."}</p>
			<div className="q-row"><Next onClick={go} off={busy}>{step === 0 ? "Teach them" : step < STOPS.length ? `Go on to ${STOPS[step]}` : "64 new ones"}</Next></div>
			<Failed why={why} />
		</div>
	);
}
