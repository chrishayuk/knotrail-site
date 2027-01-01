"use client";
import { useMemo, useState } from "react";
import { HIS, RESULTS } from "@/data/qsystems/story";
import { speakAll, type Spoken } from "@/lib/qsystems/engine";
import { count, Failed, Next, Words } from "./Parts";
import { useSchool } from "./useSchool";

const TOTAL = Object.values(RESULTS.trees).reduce((a, b) => a + b, 0);
const KINDS = ["Sees where a clause stands", "And in which order", "And what is around it"];
/** Three learned grammars. All of them can read. */
export function Speaks() {
	const { school, failed } = useSchool(), [step, setStep] = useState(0), [all, setAll] = useState<Spoken | null>(null), [busy, setBusy] = useState(false), [why, setWhy] = useState("");
	const made = useMemo(() => {
		if (!school) return null;
		const tree = school.grammars[2].analyse(HIS.split(" "))[0], right = [...school.grammars[2].generate(tree)], key = JSON.stringify(tree);
		return school.grammars.map((g) => { const says = [...g.generate(tree)]; return { rules: g.size, reads: right.filter((s) => JSON.stringify(g.analyse(s.split(" "))) === `[${key}]`).length, of: right.length, wrong: says.filter((s) => !right.includes(s)).sort() }; });
	}, [school]);
	const go = async () => {
		if (step === 2) { setStep(3); setBusy(true); try { setAll(await speakAll(setAll)); } catch (e) { setWhy((e as Error).message); } setBusy(false); return; }
		if (step === 4) setAll(null);
		setStep((step + 1) % 5);
	};
	return (
		<div className="q-demo q-screen">
			<div className="q-three">{KINDS.map((kind, i) => {
				const m = made?.[i], bad = m?.wrong ?? [];
				return (
					<section key={kind}>
						<h3>Grammar {i + 1}</h3><p className="q-label">{kind}. {m?.rules} rules.</p>
						{step > 0 && m && <p className="q-check" data-ok={m.reads === m.of || undefined}>Reads {m.reads} of {m.of}</p>}
						{step === 1 && <p className="q-check" data-ok>Reads {count(1284)} of {count(1284)} in the test</p>}
						{step === 2 && <><p className="q-check" data-ok={!bad.length || undefined}>{bad.length ? `${bad.length} wrong sentences` : "Nothing wrong"}</p><ol className="q-ways q-few">{bad.slice(0, 3).map((s) => <li key={s}><Words text={s} wrong /></li>)}</ol></>}
						{step >= 3 && <p className="q-huge" data-bad={(all?.extra[i] ?? 0) > 0 || undefined}>{count(all?.extra[i] ?? 0)}<small>wrong sentences</small></p>}
						{step === 4 && <p className="q-label">{RESULTS.bought[i]} of them on its own 15 lessons</p>}
					</section>
				);
			})}</div>
			{step === 3 && <progress max={TOTAL} value={all?.done ?? 0} />}
			<p className="q-says" aria-live="polite">{["Three grammars, learned from the same 158 lessons.", "Everything is green. By this test, all three understand French.", "Now they have to speak. The first two know QUE, LE FAIT QUE and CE QUE. They don't know when to use which.", busy ? `All ${TOTAL} meanings of the test, while the 1969 machine listens.` : `The same three grammars that passed the reading test.`, "The lessons they already had would have shown it. Nobody had asked them to speak."][step]}</p>
			<div className="q-row"><Next onClick={go} off={!school || busy}>{["Test their reading", "Now let them speak", `Ask for all ${TOTAL}`, "Could it have known?", "Start again"][step]}</Next></div>
			<Failed why={failed || why} />
		</div>
	);
}
