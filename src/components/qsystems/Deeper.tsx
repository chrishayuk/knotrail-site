"use client";
import { useMemo, useState } from "react";
import { RESULTS } from "@/data/qsystems/story";
import { compareAll, type Compared, writeMeaning } from "@/lib/qsystems/engine";
import { depth, dice, isLeaf, parts, type Tree as Meaning, writeTree } from "@/lib/qsystems/learner";
import { walk } from "@/lib/qsystems/machine";
import { Button, count, Failed, Next, Tree, Words, Year } from "./Parts";
import { useSchool } from "./useSchool";

const TOTAL = Object.values(RESULTS.trees).reduce((a, b) => a + b, 0);
const inside = (t: Meaning): number => (isLeaf(t) ? 0 : parts(t).reduce((n, p) => n + (isLeaf(p) ? 0 : 1) + inside(p), 0));
/** Sentences deeper than any lesson, to both machines, and then the whole test. */
export function Deeper() {
	const { school, failed } = useSchool(), [level, setLevel] = useState(4), [turn, setTurn] = useState(3), [theirs, setTheirs] = useState<string[] | null>(null), [test, setTest] = useState<Compared | null>(null), [busy, setBusy] = useState(false), [why, setWhy] = useState("");
	const tree = useMemo(() => {
		if (!school) return null;
		const next = dice(turn * 100 + level), pick = <T,>(xs: T[]) => xs[Math.floor(next() * xs.length)];
		let t: Meaning = pick(school.leaves);
		for (let j = 0; j <= level; j++) { const other = pick(school.leaves.filter((l) => l !== t)), [tag, head] = pick(j === level ? school.roots : school.verbs); t = next() < 0.5 ? [tag, head, t, other] : [tag, head, other, t]; }
		return t;
	}, [school, level, turn]);
	const ours = useMemo(() => (tree && school ? [...school.grammars[2].generate(tree)] : []), [tree, school]);
	const same = theirs && theirs.length === ours.length && ours.every((s) => theirs.includes(s));
	const fresh = (l: number, t: number) => { setLevel(l); setTurn(t); setTheirs(null); setTest(null); };
	const act = async () => {
		if (test) { fresh(level, turn + 1); return; }
		setBusy(true);
		try { if (!theirs) setTheirs(walk(await writeMeaning(writeTree(tree!)))); else setTest(await compareAll(setTest)); } catch (e) { setWhy((e as Error).message); }
		setBusy(false);
	};
	return (
		<div className="q-demo q-screen">
			{test ? <div className="q-test">
				<p className="q-huge">{count(test.right)}<small>of {TOTAL} meanings, every sentence the same</small></p>
				<p className="q-label">{count(test.sentences)} sentences from each machine</p>
				<progress max={TOTAL} value={test.done} />
				<p className="q-says" aria-live="polite">{test.done < TOTAL ? "Both machines are answering, here in your browser." : test.right === TOTAL ? "Every single one. Nothing missing, nothing extra." : "They do not all agree."}</p>
			</div> : <>
				<div className="q-tabs" role="group" aria-label="How deep">{[1, 2, 3, 4, 5].map((l) => <Button key={l} on={l === level} onClick={() => fresh(l, turn)} off={busy}>{l} deep</Button>)}</div>
				{tree && <Tree tree={tree} />}
				<p className="q-label">{level > 2 ? <>No lesson went deeper than two. <span className="q-beyond">What is marked lies beyond that.</span></> : "As deep as the lessons went."}</p>
				{theirs && <div className="q-pair">{([[1969, theirs], [2026, ours]] as const).map(([year, all]) => <section key={year}><Year year={year}>{count(all.length)} sentences</Year><ol className="q-ways q-few">{[...all].sort().slice(0, 3).map((s) => <li key={s}><Words text={s} /></li>)}</ol></section>)}</div>}
				<p className="q-says" aria-live="polite">{!theirs ? `${tree ? inside(tree) + 1 : 0} clauses, one inside another. How many ways can each machine say it?` : same ? `The same ${count(ours.length)}, word for word.` : "They disagree."}</p>
			</>}
			<div className="q-row"><Next onClick={act} off={!tree || busy}>{test ? "Back to one sentence" : theirs ? `Now all ${TOTAL} of the test` : "Ask both machines"}</Next>{!test && <button type="button" className="q-button" data-key="a" onClick={() => fresh(level, turn + 1)} disabled={busy}>Another one</button>}</div>
			<Failed why={failed || why} />
		</div>
	);
}
