"use client";
import { useEffect, useMemo, useState } from "react";
import { Grammar } from "@/lib/qsystems/learner";
import { Failed, Next, RuleTable, Tree, Words } from "./Parts";
import { useSchool } from "./useSchool";

/** The 158 recorded lessons, learned again in front of you. */
export function Lessons() {
	const { school, failed } = useSchool(), [at, setAt] = useState(0), [playing, setPlaying] = useState(false);
	const first = school?.seed.length ?? 8, all = first + (school?.asked.length ?? 150);
	const now = useMemo(() => {
		if (!school) return null;
		const g = new Grammar(school.leaves);
		let last: ReturnType<Grammar["teach"]> = null;
		for (let i = 0; i < at - first; i++) last = g.teach(i, school.asked[i]);
		return { rules: g.list(), last, lesson: at === 0 ? null : at <= first ? school.seed[at - 1] : school.asked[at - first - 1] };
	}, [school, at, first]);
	useEffect(() => {
		if (!playing) return;
		if (at >= all) { setPlaying(false); return; }
		// Slowly while there is something new to see in each one.
		const t = setTimeout(() => setAt(at + 1), at < first + 6 ? 1100 : at < first + 42 ? 260 : 110);
		return () => clearTimeout(t);
	}, [playing, at, all, first]);
	const over = at >= all, fresh = now?.last?.fresh;
	return (
		<div className="q-demo q-screen">
			<div className="q-class">
				<section className="q-lesson">
					<p className="q-label">{at === 0 ? "Before the first lesson" : `Lesson ${at} of ${all}`}</p>
					{now?.lesson ? <><Tree tree={now.lesson.tree} /><p className="q-one"><Words text={now.lesson.words.join(" ")} /></p></> : <p className="q-idle">It knows no French.</p>}
					<p className="q-says" aria-live={playing ? "off" : "polite"}>{over ? "Sixty rules. Nobody typed one in." : at === 0 ? "Each lesson is a meaning, and one way to say it." : at <= first ? "The first eight lessons show it the verbs and the names." : fresh ? "A new rule." : "It has seen this one before."}</p>
				</section>
				<section><p className="q-label"><b className="q-big">{now?.rules.length ?? 0}</b> rules learned</p>{now && <RuleTable rules={now.rules} mark={(r) => (now.last && r.key + JSON.stringify(r.pattern) === now.last.rule ? "new" : undefined)} />}</section>
			</div>
			<input type="range" min={0} max={all} value={at} onChange={(e) => { setPlaying(false); setAt(Number(e.target.value)); }} aria-label="Lesson" />
			<div className="q-row"><Next off={!school} onClick={() => { if (over) { setAt(0); setPlaying(false); } else setPlaying(!playing); }}>{over ? "Forget it all" : playing ? "Pause" : at ? "Go on" : "Start the lessons"}</Next><button type="button" className="q-button" data-key="e" onClick={() => { setPlaying(false); setAt(all); }} disabled={over}>Skip to the end</button></div>
			<Failed why={failed} />
		</div>
	);
}
