"use client";
import { useEffect, useMemo, useState } from "react";
import { RESULTS } from "@/data/qsystems/story";
import { askAbout, type Asked, learnThree, type Three } from "@/lib/qsystems/engine";
import { readTree } from "@/lib/qsystems/learner";
import { Families } from "./Families";
import { count, Failed, Next, Tree, Words } from "./Parts";

/** All 1,400 sentences, with the ones that were explained. */
const Pool = ({ lit }: { lit: number[] }) => <svg className="q-pool" viewBox="0 0 1000 140" role="img" aria-label={`Sentences ${lit.map((i) => i + 1).join(", ")} of 1,400`}>{Array.from({ length: 1400 }, (_, i) => <rect key={i} x={(i % 100) * 10 + 1.5} y={Math.floor(i / 100) * 10 + 1.5} width="7" height="7" rx="1.5" data-lit={lit.includes(i) || undefined} />)}</svg>;
const SHOWN = 90, ORDINAL = ["first", "second", "third"];
/** 1,400 sentences, and then three answers. The 1969 machine is the teacher. */
export function ThreeQuestions() {
	const [text, setText] = useState<string[]>([]), [three, setThree] = useState<Three | null>(null), [step, setStep] = useState(0), [asked, setAsked] = useState<Asked | null>(null), [other, setOther] = useState<Asked | null>(null), [busy, setBusy] = useState(false), [why, setWhy] = useState("");
	useEffect(() => { let on = true; fetch("/qsystems/sentences.txt").then((r) => { if (!r.ok) throw new Error("The sentences could not be loaded."); return r.text(); }).then((t) => on && setText(t.trim().split("\n")), (e) => on && setWhy(e.message)); return () => { on = false; }; }, []);
	const questions = three?.questions ?? [], q = step >= 2 && step <= 4 ? questions[step - 2] : null, settled = step < 2 ? [] : questions[Math.min(step, 4) - 2]?.settled ?? [], before = step > 2 && step <= 4 ? questions[step - 3].settled : [];
	const wall = useMemo(() => { const names = new Set(three?.names), verbs = new Set(three?.verbs); return text.slice(0, SHOWN).map((s, i) => <li key={i}>{three ? s.split(" ").slice(0, -1).map((w, k) => <span key={k} data-kind={names.has(w) ? "name" : verbs.has(w) ? "verb" : undefined}>{w} </span>) : s.replace(/ \.$/, "")}</li>); }, [text, three]);
	const go = async () => {
		setBusy(true);
		try {
			if (step === 0) { setThree(await learnThree()); setStep(1); }
			else if (step === 4) { setStep(5); setAsked(await askAbout(questions.map((x) => x.at), setAsked)); }
			else if (step === 5) { setStep(6); setOther(await askAbout([0, 1, 2], setOther)); }
			else if (step === 6) { setStep(0); setThree(null); setAsked(null); setOther(null); }
			else setStep(step + 1);
		} catch (e) { setWhy((e as Error).message); }
		setBusy(false);
	};
	const now = step === 6 ? other : asked;
	return (
		<div className="q-demo q-screen">
			{step < 2 ? <ul className="q-wall" lang="fr" data-learned={three ? "" : undefined} aria-label={`The first ${SHOWN} of the sentences`}>{wall}</ul>
				: q ? <div className="q-class q-even"><section className="q-lesson"><p className="q-label">Its {ORDINAL[step - 2]} question, sentence {q.at + 1}: what does this mean?</p><p className="q-one"><Words text={three!.sentences[q.at]} /></p><Tree tree={readTree(q.tree)} label="The answer of the 1969 machine" /></section><section><Families all={three!.families} settled={settled} before={before} /><Pool lit={questions.slice(0, step - 1).map((x) => x.at)} /></section></div>
				: <div className="q-class q-even"><section className="q-test"><p className="q-huge">{count(now?.right ?? 0)}<small>of {count(now?.of ?? 1174)} new meanings said in exactly the right ways</small></p><dl className="q-counts"><div><dt>Correct sentences</dt><dd>{count(now?.common ?? 0)}</dd></div><div><dt>Invented</dt><dd>{count(now?.extra ?? 0)}</dd></div><div><dt>Missing</dt><dd>{count(now?.missed ?? 0)}</dd></div></dl><progress max={now?.of ?? 1174} value={now?.done ?? 0} /></section><section><Families all={three!.families} settled={step === 6 ? other?.settled ?? [] : settled} before={step === 6 ? other?.settled : settled} /><Pool lit={step === 6 ? [0, 1, 2] : questions.map((x) => x.at)} /></section></div>}
			{step > 0 && <dl className="q-counts">{step === 1 && <><div><dt>Names</dt><dd>{three!.names.length}</dd></div><div><dt>Verbs</dt><dd>{three!.verbs.length}</dd></div><div><dt>Patterns, by where they stand</dt><dd>{three!.patterns}</dd></div></>}{step > 0 && step < 5 && <div><dt>Kinds of pattern it can&apos;t explain yet</dt><dd>{three!.families.length - settled.length}</dd></div>}{(step === 2 || step === 3) && <div><dt>Meanings it could say in every way</dt><dd>{RESULTS.hidden.sets[step - 2]}</dd></div>}</dl>}
			<p className="q-says" aria-live="polite">{[
				`${text.length ? count(text.length) : "1,400"} French sentences. No translations, and nobody says which belong together.`,
				"It has found what goes with what. It can tell this French from wrong French. It has no idea what any of it means.",
				"It picks one sentence, and the 1969 machine explains it. A does it. B has it done to them.",
				"The next one covers what is still unknown.",
				`Nothing is left to ask. Three sentences picked at random would do that once in ${count(Math.round(RESULTS.hidden.choices / RESULTS.hidden.enough))}.`,
				busy ? "Now it has to speak, about things it has never met. The 1969 machine checks every sentence." : asked?.right === asked?.of ? "All of them. Up to five sentences deep, when it had only seen two." : "They do not all agree.",
				busy ? "The same 1,400 sentences. But now it gets the first three on the list explained." : "The same number of answers. A completely different outcome.",
			][step]}</p>
			{step === 1 && <p className="q-label">In the experiment it accepted {count(RESULTS.open.accepts)} of 1,092 new correct sentences and {RESULTS.open.wrong} of 600 wrong ones, before anything was explained to it.</p>}
			<div className="q-row"><Next onClick={go} off={busy || !text.length}>{["Learn", "Let it ask", "Second question", "Third question", "Now let it speak", "What if it hadn't chosen?", "Start again"][step]}</Next></div>
			<Failed why={why} />
		</div>
	);
}
