"use client";

import { useState } from "react";
import { CARDS, has, known, lessons, LESSONS, MOST, right, words, type Pair, type Topic, type Trace } from "@/lib/lessons";

function Card({ card, yes }: { card: number; yes: boolean | null }) {
	const colour = has(card, 0) ? "var(--l-amber)" : "var(--l-blue)", size = has(card, 4) ? 30 : 17, striped = has(card, 6), id = "stripes" + (card & 1);
	const shape = has(card, 2) ? <circle cx={22} cy={22} r={size / 2} /> : <rect x={22 - size / 2} y={22 - size / 2} width={size} height={size} />;
	return (
		<svg viewBox="0 0 44 44" className="l-card" data-yes={yes ?? undefined} aria-hidden="true">
			<defs><pattern id={id} width={5} height={5} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={2.6} height={5} fill={colour} /></pattern></defs>
			<g fill={striped ? `url(#${id})` : colour} stroke={colour} strokeWidth={1.5}>{shape}</g>
		</svg>
	);
}
/** All sixteen cards. The ones that the rule takes stand out. */
const Cards = ({ takes, label }: { takes: ((card: number) => boolean) | null; label: string }) => <div className="l-cards" role="img" aria-label={label}>{Array.from({ length: CARDS }, (_, c) => <Card key={c} card={c} yes={takes ? takes(c) : null} />)}</div>;

function Learner({ name, may, trace, topic, budget, again }: { name: string; may: boolean; trace: Trace | null; topic: Topic; budget: number; again: string }) {
	const step = trace?.steps[0].result, rule = step?.rule, before = trace ? right(trace.end, "known") : CARDS;
	return (
		<section className="l-learner" aria-label={"Learner " + name}>
			<h3>Learner {name}</h3>
			<p className="l-may" data-may={may}>{may ? "May build on its old rule" : "May not build on its old rule"}</p>
			<dl><div><dt>Old rule</dt><dd>{before} of {CARDS} right</dd></div><div><dt>New lesson</dt><dd data-good={rule ? true : undefined}>{!trace ? "Not taught yet" : rule ? `${right(trace.end, "new")} of ${CARDS} right` : "No rule found"}</dd></div></dl>
			<div className="l-ideas" key={again} role="img" aria-label={step ? `${step.tried} of ${budget} ideas tried` : `${budget} ideas allowed`}>{Array.from({ length: budget }, (_, i) => <i key={i} data-is={!step || i >= step.tried ? undefined : rule && i === step.tried - 1 ? "found" : "tried"} style={{ animationDelay: `${i * 14}ms` }} />)}</div>
			<p className="l-found">{!step ? "Each dot is one idea it may try." : rule ? <>Found on idea <b>{step.tried}</b>. {words(rule)}.</> : <>Tried <b>{step.tried}</b> ideas and ran out.</>}</p>
			{trace && <Cards takes={rule ? LESSONS[topic].yes : null} label={rule ? `Learner ${name} sorts all cards as the lesson does.` : `Learner ${name} can't sort the cards by the new rule.`} />}
		</section>
	);
}

/** Two learners with one difference. Knotrail Learn itself runs them, compiled for the browser. */
export function LessonsPicture() {
	const [topic, setTopic] = useState<Topic>("related"), [budget, setBudget] = useState(LESSONS.related.budget), [given, setGiven] = useState(false);
	const [pair, setPair] = useState<Pair | null>(null), [failed, setFailed] = useState(false), [busy, setBusy] = useState(false);
	const teach = async (t: Topic, n: number) => {
		setBusy(true);
		try { const run = await lessons(); setPair(run(t, n)); setFailed(false); } catch { setFailed(true); }
		setBusy(false);
	};
	const change = (t: Topic, n: number) => { setTopic(t); setBudget(n); if (pair) void teach(t, n); };
	const a = pair?.control ?? null, b = pair ? (given ? pair.control : pair.withheld) : null;
	const [x, y] = [a?.steps[0].result, b?.steps[0].result], lesson = LESSONS[topic];
	const says = !x || !y ? ["They know the same rule.", "Both sort all 16 cards by it. Now teach them something new."]
		: given ? ["Now they are the same again.", "Learner B started over from the same graph, with its old rule to build on, and learned exactly what learner A did."]
		: x.rule && !y.rule ? ["Same knowledge. Same lesson. Only one learned it.", `Learner B still knows the old rule and still gets it right. It just couldn't build on it, so ${budget} ideas were not enough.`]
		: !x.rule && y.rule ? ["This time the old rule got in the way.", "It is no help with this lesson. Learner A spent ideas on it and ran out. Learner B didn't."]
		: x.rule && y.rule ? ["Both learned it.", x.tried < y.tried ? `With enough ideas both get there. Learner A needed ${x.tried}, learner B ${y.tried}.` : `With enough ideas both get there. Here learner A needed more: ${x.tried} against ${y.tried}.`]
		: ["Neither learned it.", "Allow more ideas."];
	return (
		<div className="l-lab">
			<div className="l-lessons">
				<div><h3>Both know this rule</h3><p>Amber and round</p><Cards takes={known} label="Amber and round: 4 of 16 cards" /></div>
				<div><h3>The new lesson</h3><p>{lesson.rule}</p><Cards takes={lesson.yes} label={lesson.rule} /></div>
			</div>
			<div className="l-controls">
				<div role="group" aria-label="The new lesson" className="l-choice">{(Object.keys(LESSONS) as Topic[]).map((t) => <button key={t} type="button" aria-pressed={t === topic} onClick={() => change(t, LESSONS[t].budget)}>{LESSONS[t].name}</button>)}</div>
				<label>Ideas each may try <output>{budget}</output><input type="range" min={5} max={MOST} value={budget} onChange={(e) => change(topic, Number(e.target.value))} /></label>
				{pair ? <button type="button" className="l-go" aria-pressed={given} onClick={() => setGiven(!given)}>{given ? "Take B's old rule away" : "Let B build on its old rule"}</button> : <button type="button" className="l-go" disabled={busy} onClick={() => void teach(topic, budget)}>{busy ? "One moment…" : "Teach them both"}</button>}
			</div>
			<div className="l-says" aria-live="polite"><h3>{says[0]}</h3><p>{failed ? "This browser couldn't load the demo. Reload the page, or try another browser." : says[1]}</p></div>
			<div className="l-pair">
				<Learner name="A" may trace={a} topic={topic} budget={budget} again={"a" + topic + budget + Boolean(pair)} />
				<Learner name="B" may={given} trace={b} topic={topic} budget={budget} again={"b" + topic + budget + given + Boolean(pair)} />
			</div>
			{pair && <details className="l-more"><summary>What Knotrail Learn checked</summary>
				<ul>
					<li>Both started from the same saved graph, <code>{pair.control.ready.pin.slice(0, 12)}</code>, and gave the same answers before the lesson.</li>
					<li>Both got the same 16 answers to learn from and the same limit of {budget} ideas. The only difference was whether the old rule was on offer.</li>
					<li>Learner A ended at graph <code>{pair.control.end.pin.slice(0, 12)}</code>. {pair.withheld.end.pin === pair.withheld.ready.pin ? "Without the old rule, nothing was learned and the graph stayed as it was." : <>Without the old rule, it ended at <code>{pair.withheld.end.pin.slice(0, 12)}</code>.</>}</li>
					<li>Of 32 answers, {pair.withheld_minus_control.equal} were the same with and without the old rule on offer.{pair.withheld_minus_control.lost_coverage ? ` ${pair.withheld_minus_control.lost_coverage} could only be given with it.` : pair.withheld_minus_control.gained_coverage ? ` ${pair.withheld_minus_control.gained_coverage} could only be given without it.` : ""}</li>
					<li>{pair.control_replay_exact && pair.withheld_replay_exact ? "Then it ran both again from the start, and every step came out the same." : "The second run came out different."}</li>
				</ul>
			</details>}
		</div>
	);
}
