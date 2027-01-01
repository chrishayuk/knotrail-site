"use client";
import { useEffect, useMemo, useState } from "react";
import { askAbout, type Asked, learnThree, type Three } from "@/lib/qsystems/engine";
import { dice } from "@/lib/qsystems/learner";
import { Families } from "./Families";
import { count, Failed, Next, Words } from "./Parts";

/** Choose three sentences to have explained, and see how far they take you. */
export function YourThree() {
	const [three, setThree] = useState<Three | null>(null), [picked, setPicked] = useState<number[]>([]), [asked, setAsked] = useState<Asked | null>(null), [busy, setBusy] = useState(false), [why, setWhy] = useState(""), [turn, setTurn] = useState(1);
	useEffect(() => { let on = true; learnThree().then((t) => on && setThree(t), (e) => on && setWhy(e.message)); return () => { on = false; }; }, []);
	// Its own three are among them, so it can be done.
	const list = useMemo(() => {
		if (!three) return [];
		const next = dice(turn), own = three.questions.map((q) => q.at), all = new Set(own);
		while (all.size < 10) all.add(Math.floor(next() * three.sentences.length));
		return [...all].map((at) => ({ at, by: next() })).sort((a, b) => a.by - b.by).map((x) => x.at);
	}, [three, turn]);
	const own = three?.questions.map((q) => q.at) ?? [], done = asked && !busy;
	const test = async (ats: number[]) => { setBusy(true); setPicked(ats); try { setAsked(await askAbout(ats, setAsked)); } catch (e) { setWhy((e as Error).message); } setBusy(false); };
	const toggle = (at: number) => { setAsked(null); setPicked((p) => (p.includes(at) ? p.filter((x) => x !== at) : p.length < 3 ? [...p, at] : p)); };
	const all = three?.families.length ?? 9, known = asked?.settled.length ?? 0;
	return (
		<div className="q-demo q-screen">
			<div className="q-class q-even">
				<ul className="q-pick">{list.map((at) => <li key={at}><button type="button" aria-pressed={picked.includes(at)} onClick={() => toggle(at)} disabled={busy || (picked.length === 3 && !picked.includes(at))}><Words text={three!.sentences[at]} /></button></li>)}</ul>
				<section className="q-lesson">{three && <Families all={three.families} settled={asked?.settled ?? []} />}{asked && <><p className="q-huge">{count(asked.right)}<small>of {count(asked.of)} meanings said in exactly the right ways</small></p><progress max={asked.of} value={asked.done} /></>}</section>
			</div>
			<p className="q-says" aria-live="polite">{!three ? "Reading the 1,400 sentences." : !asked ? (picked.length < 3 ? `Pick ${["three sentences", "two more", "one more"][picked.length]} to have explained. Three of these are enough.` : "Those three, then.") : busy ? "Asking the 1969 machine, and checking every answer." : known === all ? "That's it. Three answers, and nothing left to ask." : `You settled ${known} of ${all}. Look at what still has a question mark.`}</p>
			<div className="q-row">
				{done ? <Next onClick={() => { setAsked(null); setPicked([]); if (known === all) setTurn(turn + 1); }}>{known === all ? "Other sentences" : "Try again"}</Next> : <Next onClick={() => test(picked)} off={busy || picked.length < 3}>Ask these three</Next>}
				<button type="button" className="q-button" data-key="a" onClick={() => test(own)} disabled={busy || !three}>Show its three</button>
			</div>
			<Failed why={why} />
		</div>
	);
}
