"use client";
import { useMemo, useState } from "react";
import { RESULTS } from "@/data/qsystems/story";
import { analogies, depth, fit, innermost } from "@/lib/qsystems/learner";
import { Button, Failed, Next, RuleTable } from "./Parts";
import { useSchool } from "./useSchool";

/** Deep lessons for one verb only. The other two have to follow from it. */
export function Analogy() {
	const { school, failed } = useSchool(), [verb, setVerb] = useState("DETRUIT"), [step, setStep] = useState(0);
	const made = useMemo(() => {
		if (!school) return null;
		const shown = school.asked.filter((l) => depth(l.tree) < 2 || innermost(l.tree) === verb), before = fit(shown, school.leaves), after = fit(shown, school.leaves);
		return { lessons: shown.length + school.seed.length, before: before.list(), inferred: analogies(after, school.verbs.find((v) => v[1][1] === verb)!, school.verbs), after: after.list() };
	}, [school, verb]);
	const record = RESULTS.transfer.find((t) => t.verb === verb)!;
	return (
		<div className="q-demo q-screen">
			<div className="q-tabs" role="group" aria-label="The verb that keeps its deep lessons">{RESULTS.transfer.map((t) => <Button key={t.verb} on={t.verb === verb} onClick={() => { setVerb(t.verb); setStep(0); }}>{t.verb}</Button>)}</div>
			{made && <RuleTable rules={step ? made.after : made.before} mark={(r) => (r.lessons.length ? undefined : "inferred")} />}
			<p className="q-says" aria-live="polite">{[`${made?.lessons ?? 86} lessons instead of 158. Only ${verb} was shown at full depth, so the other two have gaps.`, `It filled in ${made?.inferred ?? 12} rules that nobody showed it. What changed for ${verb} should change for the others.`, `Right on all ${record.exact} new meanings. But it was a guess. Twelve other grammars fit the same lessons, and each gets something else wrong.`][step]}</p>
			<div className="q-row"><Next onClick={() => setStep((step + 1) % 3)} off={!made}>{["Let it guess", "Was it right?", "Start again"][step]}</Next></div>
			<Failed why={failed} />
		</div>
	);
}
