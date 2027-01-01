"use client";
import { useState } from "react";
import { HIS, HIS_ENGLISH, LISTING } from "@/data/qsystems/story";
import { learnThree, readSentence, sayIt, type Three, writeMeaning } from "@/lib/qsystems/engine";
import { readTree } from "@/lib/qsystems/learner";
import { walk } from "@/lib/qsystems/machine";
import { Families } from "./Families";
import { Failed, Next, Tree, Words, Year } from "./Parts";

/** One sentence, two machines. Colmerauer's own, from his report, and neither learner had met it. */
export function TwoMachines() {
	const [own, setOwn] = useState<Awaited<ReturnType<typeof sayIt>>>(null), [three, setThree] = useState<Three | null>(null), [step, setStep] = useState(0), [meaning, setMeaning] = useState<string | null>(null), [ways, setWays] = useState<string[]>([]), [why, setWhy] = useState(""), [busy, setBusy] = useState(false);
	const same = own && ways.length > 0 && own.ways.length === ways.length && own.ways.every((w) => ways.includes(w));
	const go = async () => {
		setBusy(true);
		try {
			if (step === 0) { const [a, b] = await Promise.all([readSentence(HIS), sayIt(HIS)]); setMeaning(a); setOwn(b); setStep(1); }
			else if (step === 1) { setWays(walk(await writeMeaning(meaning!))); setStep(2); }
			else if (step === 2) { setThree(await learnThree()); setStep(3); } else setStep(0);
		} catch (e) { setWhy((e as Error).message); }
		setBusy(false);
	};
	const side = (tree: ReturnType<typeof readTree> | null, all: string[], old: boolean) => (
		step === 0 ? <p className="q-idle">{old ? "Sixteen rules" : "Learned rules"}, waiting.</p> : step === 1 ? tree && <Tree tree={tree} /> : step === 2 ? <ol className="q-ways">{[...all].sort().map((s) => <li key={s}><Words text={s} /></li>)}</ol>
			: old ? <pre className="q-listing" lang="fr" tabIndex={0}>{LISTING.flatMap((l) => l.rules).join("\n")}</pre> : three && <Families all={three.families} settled={three.questions[three.questions.length - 1].settled} />
	);
	return (
		<div className="q-demo">
			<p className="q-his"><Words text={HIS} /><small>{HIS_ENGLISH}</small></p>
			<div className="q-pair">
				<section className="q-paper"><Year year={1969}>{step === 3 ? "Sixteen rules, written by hand" : "Montréal"}</Year>{side(meaning ? readTree(meaning) : null, ways, true)}</section>
				<section className="q-screen"><Year year={2026}>{step === 3 ? "Worked out from 1,400 sentences and three answers" : "This one had to learn"}</Year>{side(own ? readTree(own.tree) : null, own?.ways ?? [], false)}</section>
			</div>
			<p className="q-says" aria-live="polite">{step === 0 ? "A sentence from 1970, and two machines that read French." : step === 1 ? (own && meaning === own.tree ? "The same meaning." : "They disagree.") : step === 2 ? (same ? `${ways.length} ways to say it, from each. The same ${ways.length}.` : "They disagree.") : "Somebody wrote the first set. Nobody wrote the second."}</p>
			<div className="q-row"><Next onClick={go} off={busy}>{["Read it", "Say it every other way", "Show the rules", "Start again"][step]}</Next></div>
			<Failed why={why} />
		</div>
	);
}
