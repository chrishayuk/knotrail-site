"use client";
import { useEffect, useMemo, useState } from "react";
import { type Without, withoutLessons } from "@/lib/qsystems/engine";
import { count, Failed, Next, say, Words } from "./Parts";
import { useSchool } from "./useSchool";

const COLUMNS = 41;
/** The learned grammar on Knotrail. Take a lesson away, and see which answers wait. */
export function Withdraw() {
	const { school, failed } = useSchool(), [lesson, setLesson] = useState(0), [gone, setGone] = useState(false), [now, setNow] = useState<Without | null>(null), [busy, setBusy] = useState(true), [why, setWhy] = useState("");
	useEffect(() => { let on = true; withoutLessons([]).then((n) => { if (on) { setNow(n); setBusy(false); } }, (e) => on && setWhy(e.message)); return () => { on = false; }; }, []);
	const set = async (away: boolean, which = lesson) => { setBusy(true); try { setNow(await withoutLessons(away ? [which] : [])); setGone(away); setLesson(which); } catch (e) { setWhy((e as Error).message); } setBusy(false); };
	const rule = useMemo(() => school?.grammars[2].list().find((r) => r.lessons.includes(lesson)), [school, lesson]), waiting = now?.answers.filter((a) => a === null).length ?? 0, all = now?.answers.length ?? 982, l = school?.asked[lesson], others = (rule?.lessons.length ?? 1) - 1;
	return (
		<div className="q-demo q-screen">
			<div className="q-class">
				<section className="q-lesson">
					<p className="q-label">Lesson {lesson + 9}{gone && ", taken back"}</p>
					<p className="q-one" data-gone={gone || undefined}>{l && <Words text={l.words.join(" ")} />}</p>
					<p className="q-label">What it taught</p>{rule && <p><span className="q-rule" lang="fr" data-mark={gone && waiting ? "waits" : undefined}>{say(rule.pattern)}</span></p>}
					<input type="range" min={0} max={149} value={lesson} disabled={busy || gone} onChange={(e) => setLesson(Number(e.target.value))} aria-label="Which lesson" />
				</section>
				<section>
					<svg className="q-answers" viewBox={`0 0 ${COLUMNS * 10} ${Math.ceil(all / COLUMNS) * 10}`} role="img" aria-label={`${all - waiting} answers available, ${waiting} waiting`}>{now?.answers.map((a, i) => <rect key={i} x={(i % COLUMNS) * 10 + 1} y={Math.floor(i / COLUMNS) * 10 + 1} width="8" height="8" rx="1.5" data-waits={a === null || undefined} />)}</svg>
					<dl className="q-counts"><div><dt>Answers it can give</dt><dd>{count(all - waiting)}</dd></div><div><dt>Waiting for evidence</dt><dd>{count(waiting)}</dd></div></dl>
				</section>
			</div>
			<p className="q-says" aria-live="polite">{!now ? "Building the graph in Knotrail." : !gone ? (now.looked ? "The lesson is back, and so is every answer." : `${all} answers, and each one knows what it rests on.`) : waiting ? "Nothing else taught it that rule. The answers that need it wait. The others carry on." : `Nothing waits. ${others} other ${others === 1 ? "lesson teaches" : "lessons teach"} the same rule.`}</p>
			{now && now.looked > 0 && <p className="q-label">Knotrail looked at {count(now.looked)} of {count(now.nodes)} steps.</p>}
			<div className="q-row"><Next onClick={() => set(!gone)} off={busy || !school}>{gone ? "Give it back" : "Take this lesson back"}</Next></div>
			<Failed why={failed || why} />
		</div>
	);
}
