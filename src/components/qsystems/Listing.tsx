"use client";
import { useState } from "react";
import { LISTING } from "@/data/qsystems/story";
import { Next, Words } from "./Parts";

/** One rule at work, slowly, and then none. */
const STEPS = [
	{ rule: null, says: "Sixteen rules. Somebody had to work all of them out." },
	{ rule: 0, says: "Take the first one. On the left is what it looks for.", work: [["PI(V(A*),I*,J*)", "a sentence, with a verb and two parts"]] },
	{ rule: 0, says: "It meets a meaning that fits, and each name takes hold of a piece.", work: [["A*", "DETRUIT"], ["I*", "SN(BENOIT)"], ["J*", "SN(BEAUCEVILLE)"]] },
	{ rule: 0, says: "The right side puts the pieces in order. Other rules finish the words.", work: [["SUJ + I*", "BENOIT"], ["V(A*)", "DETRUIT"], ["OBJ + J*", "BEAUCEVILLE"]], out: "BENOIT DETRUIT BEAUCEVILLE ." },
	{ rule: 1, says: "The second rule finds the same meaning, and turns it round.", work: [["SUJ + J*", "BEAUCEVILLE"], ["EST + V(A*)", "EST DETRUIT"], ["PPA + I*", "PAR BENOIT"]], out: "BEAUCEVILLE EST DETRUIT PAR BENOIT ." },
	{ rule: null, gone: true, says: "Now take the rules away. It has nothing to say. Could it find them for itself?" },
] as { rule: number | null; says: string; work?: [string, string][]; out?: string; gone?: boolean }[];
export function Listing() {
	const [at, setAt] = useState(0), s = STEPS[at];
	let n = -1;
	return (
		<div className="q-demo">
			<div className="q-pair">
				<section className="q-paper q-bars" data-gone={s.gone || undefined}>
					<p className="q-year"><b>1969</b><span>{s.gone ? "No rules" : "The rules, as printed in his report of 1970"}</span></p>
					<ol className="q-program" lang="fr">{LISTING.map((group) => <li key={group.note}><small>** {group.note}.</small>{group.rules.map((r) => { n++; return <code key={n} data-on={s.rule === n || undefined} data-off={(s.rule !== null && s.rule !== n) || undefined}>{r}</code>; })}</li>)}</ol>
				</section>
				<section className="q-work">
					{s.work && <dl>{s.work.map(([a, b]) => <div key={a}><dt lang="fr">{a}</dt><dd>{b}</dd></div>)}</dl>}
					{s.out && <p className="q-one"><Words text={s.out} /></p>}
					<p className="q-says" aria-live="polite">{s.says}</p>
					<div className="q-row"><Next onClick={() => setAt((at + 1) % STEPS.length)}>{at === 0 ? "Follow one rule" : at === STEPS.length - 2 ? "Take the rules away" : at === STEPS.length - 1 ? "Give them back" : "Next"}</Next></div>
				</section>
			</div>
		</div>
	);
}
