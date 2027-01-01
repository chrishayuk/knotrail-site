"use client";
import { useState } from "react";
import data from "@/data/zero/training.json";
import { type Ask, answer, cellsOf, completes, fits, landing } from "@/lib/zero/asks";
import { Board } from "./Board";
import { count, signed } from "./Parts";

const COLOURS: [string, string] = ["var(--z-amber)", "var(--z-rival)"], ALL = [0, 1, 2, 3, 4, 5, 6];
const open = (cells: number[]) => ALL.filter((c) => landing(cells, c) >= 0), pct = (v: number, d = 1) => v.toFixed(d) + "%";

const [ONE, TWO, JOINED] = ["loop 1", "loop 2", "joined"].map((p) => data.steps.filter((s) => s.path === p)), STAGES = ONE.length + JOINED.length;
const at = (n: number) => (n <= ONE.length ? [ONE[n - 1], TWO[n - 1]] : [JOINED[n - 1 - ONE.length]]);
const X = (n: number) => 70 + (n - 1) * 100, Y = (v: number) => 290 - ((v - 40) / 16) * 270;
const TEACHER = { lessons: "Its main teacher is its own search", practice: "Its teacher is the result", join: "Nothing new is taught" };
function told(n: number) {
	const [a, b] = at(n);
	if (a.kind === "join") return `The two players become one. Patterns they share are kept once, and their votes are added: ${count(a.patterns)} patterns.`;
	if (a.kind === "practice") return `${b ? "Each plays" : "The joined player plays"} ${count(a.games ?? 0)} quick games against earlier versions of itself, with no looking ahead. When a game is won, the patterns behind its moves get a bigger vote. When it is lost, a smaller one. No patterns are added.`;
	return `${n === 1 ? "Knowing nothing, each plays itself 8,000 times" : "Each plays itself 8,000 more times, now with what it has learned"}. Before every move it looks ahead 600 times, and that becomes a lesson. The first run now has ${count(a.lessons ?? 0)} lessons and ${count(a.patterns)} patterns. Each round ends with a short practice of 1,228,800 quick games.`;
}
/** Every version's score against the same network, over the whole run. */
export function Curriculum() {
	const [n, setN] = useState(1), now = at(n), [a, b] = now;
	return (
		<section className="z-panel">
			<svg className="z-chart" viewBox={`0 0 ${X(STAGES) + 60} 330`} role="img" aria-label={`Score against the network without search. The first run goes from ${ONE[0].score[1]} to ${ONE[ONE.length - 1].score[1]} percent, the second from ${TWO[0].score[1]} to ${TWO[TWO.length - 1].score[1]}, and the joined player ends at ${JOINED[JOINED.length - 1].score[1]}.`}>
				<rect x={X(n) - 50} width="100" y="0" height="300" fill="#ffffff0c" />
				{[40, 45, 50, 55].map((v) => <g key={v}><line x1="45" x2={X(STAGES) + 50} y1={Y(v)} y2={Y(v)} stroke={v === 50 ? "var(--z-dim)" : "var(--z-edge)"} /><text x="36" y={Y(v) + 5} textAnchor="end">{v}</text></g>)}
				{[{ all: ONE, from: 1, c: "var(--z-purple)" }, { all: TWO, from: 1, c: "var(--z-rival)" }, { all: JOINED, from: ONE.length + 1, c: "var(--z-amber)" }].map(({ all, from, c }) => <g key={c} fill={c} stroke={c}><polyline fill="none" strokeWidth="2.5" points={all.map((s, i) => `${X(from + i)},${Y(s.score[1])}`).join(" ")} />{all.map((s, i) => <circle key={i} cx={X(from + i)} cy={Y(s.score[1])} r={from + i === n ? 8 : 5} stroke="var(--z-panel)" strokeWidth="2" />)}</g>)}
				{ALL.concat(7, 8, 9).slice(0, STAGES).map((i) => <text key={i} x={X(i + 1)} y="325" textAnchor="middle">{i + 1}</text>)}
			</svg>
			<input type="range" min={1} max={STAGES} value={n} onChange={(e) => setN(Number(e.target.value))} aria-label="Step of the training" />
			<div className="z-step" aria-live="polite">
				<h3>Step {n} of {STAGES}. {TEACHER[a.kind as keyof typeof TEACHER]}.</h3>
				<p>{told(n)}</p>
				<p><strong>Against the network: {b ? `${pct(a.score[1])} and ${pct(b.score[1])}` : pct(a.score[1], n === STAGES ? 2 : 1)}.</strong> {a.beat && (n === 1 ? "Each also beat the version that knew nothing, so it was kept." : `${b ? "They" : "It"} also beat the version before, with ${b ? `${pct(a.beat)} and ${pct(b.beat ?? 0)}` : pct(a.beat)}, so ${b ? "they were" : "it was"} kept.`)}</p>
			</div>
			<p className="z-note"><i className="z-dot" style={{ background: "var(--z-purple)" }} />First run <i className="z-dot" style={{ background: "var(--z-rival)", marginLeft: "1rem" }} />Second run <i className="z-dot" style={{ background: "var(--z-amber)", marginLeft: "1rem" }} />Joined</p>
			<p className="z-note">Share of the points against ARENA Education&apos;s network, when neither side looks ahead, over the same {count(a.score[0])} games for every version. Each score could be about 1.2 points off. Zero learned nothing from these games: the network is a yardstick and not a teacher.</p>
		</section>
	);
}

const WHO = ["After the first lessons", "After three rounds of lessons", "After practice", "The finished player"];
/** A position that taught it. Guess first, and then see what its search said. */
export function Lessons() {
	const [i, setI] = useState(0), [mine, setMine] = useState<number>(), lesson = data.lessons[i], cells = cellsOf(lesson.cells), best = lesson.share.indexOf(Math.max(...lesson.share)), shown = mine !== undefined;
	return (
		<div className="z-play">
			<div className="z-stage">
				<Board cells={cells} colours={COLOURS} legal={open(cells)} lean={shown ? new Map(lesson.share.map((v, c) => [c, v])) : undefined} best={shown ? best : undefined} onPlay={shown ? undefined : setMine} label={`Lesson ${i + 1}. Amber to move.`} />
			</div>
			<div className="z-side">
				<section className="z-panel" aria-live="polite">
					<h2>Lesson {i + 1} of {data.lessons.length}</h2>
					{!shown ? <p className="z-large">Amber to move. What would you play?</p> : <>
						<p className="z-large">{mine === best ? `Column ${best + 1}. Zero's search agrees.` : `You said column ${mine + 1}. Zero's search said ${best + 1}.`}</p>
						<p>Of its 600 looks ahead, {Math.round(lesson.share[best] * 600)} went to column {best + 1}. That is the whole lesson: a board, and how the search divided its attention.</p>
						<div className="z-scroll"><table className="z-table"><thead><tr><th scope="col">Later, with one look</th><th scope="col">It plays</th></tr></thead><tbody>{WHO.map((w, k) => <tr key={w}><td>{w}</td><td className={lesson.says[k] === best ? "z-won" : "z-lost"}>Column {lesson.says[k] + 1}</td></tr>)}</tbody></table></div>
					</>}
					<div className="z-row"><button type="button" className={shown ? "z-button z-primary" : "z-button"} onClick={() => { setMine(undefined); setI((i + 1) % data.lessons.length); }}>Next lesson</button></div>
					<p className="z-note">Real positions from the first run&apos;s first 8,000 games. We picked ones that the first version still got wrong and the finished player gets right, so they make the learning look tidier than it was. The search can be wrong too.</p>
				</section>
			</div>
		</div>
	);
}

const TEXT: Record<string, { name: string; why: string; asks: string[] }> = {
	win: { name: "Finish four", asks: ["Would a piece here complete four, for either of us?", "Would it complete mine?"], why: "Nobody told it to take a win. This pattern is how it does." },
	block: { name: "This square matters", asks: ["Would a piece here complete four, for either of us?"], why: "One question, and it covers blocking too. If the square wins for the other side, this vote pulls Zero into it." },
	careless: { name: "Don't open the door", asks: ["Would the other side complete four in the square above?", "Is nobody completing four here?"], why: "Playing here would lift them onto their winning square. The vote is negative, so it pushes Zero away." },
	stacked: { name: "Two in a tower", asks: ["Two squares up, would I complete four?", "One square up, would I complete four, and they wouldn't?"], why: "Play under two winning squares on top of each other. They must block the first, and that lifts you onto the second." },
};
/** Four of its patterns, each on a position that it learned from. */
export function Patterns() {
	const [i, setI] = useState(3), p = data.patterns[i], t = TEXT[p.id], cells = cellsOf(p.cells), from = landing(cells, p.column), asked = p.asks as Ask[];
	const spots = [...new Set(asked.map((a) => from + 7 * a.up))], lines = spots.flatMap((c) => [1, 2].filter((s) => answer(cells, c) & s).flatMap((s) => completes(cells, c, s).slice(0, 1)));
	const others = open(cells).filter((c) => c !== p.column && fits(cells, c, asked));
	return (
		<div className="z-play">
			<div className="z-stage"><Board cells={cells} colours={COLOURS} best={p.column} targets={spots.filter((c) => answer(cells, c))} links={lines.map((l) => ({ cells: l }))} label={`${t.name}. Amber to move, and the pattern looks at column ${p.column + 1}.`} /></div>
			<div className="z-side">
				<div className="z-tabs" role="group" aria-label="Pattern">{data.patterns.map((q, k) => <button key={q.id} type="button" aria-pressed={k === i} onClick={() => setI(k)}>{TEXT[q.id].name}</button>)}</div>
				<section className="z-panel" aria-live="polite">
					<h2>Should amber play column {p.column + 1}?</h2>
					<ol className="z-asks">{t.asks.map((q) => <li key={q}>{q} <b>Yes</b></li>)}</ol>
					<p className="z-large">Vote: <span className={p.vote > 0 ? "z-won" : "z-lost"}>{signed(p.vote, 2)}</span></p>
					<p>{t.why}</p>
					{!others.length && <p className="z-dim">On this board it fits no other column, so it says nothing about them.</p>}
					<p className="z-note">The names and explanations are ours. Zero has only the questions and the vote. Several patterns can ask much the same thing, and their votes add up.</p>
				</section>
			</div>
		</div>
	);
}
