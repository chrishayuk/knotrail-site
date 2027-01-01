"use client";
import { useState } from "react";
import { RESULTS } from "@/data/qsystems/story";
import { count, Next, Words } from "./Parts";

const CODES = ["ZOB", "MIK", "RAF", "TUL", "PEV", "GOS", "BIX", "LUM"];
const PLAIN = "LE FAIT QUE BENOIT DETRUIT BEAUCEVILLE ETONNE GAETANE .";
const STEPS = [
	{ text: PLAIN, n: RESULTS.open.accepts, says: "French, as Colmerauer's rules write it." },
	{ text: PLAIN.split(" ").map((w, _, all) => (w === "." ? w : CODES[[...new Set(all)].indexOf(w)])).join(" "), n: RESULTS.open.renamed, says: "Give every word another name, and learn it all again. Nothing is lost. It never needed the words." },
	{ text: PLAIN.replace("LE FAIT QUE ", ""), n: RESULTS.open.unmarked, says: "Take out LE FAIT QUE everywhere, and it loses most of them." },
	{ text: PLAIN.replace("LE FAIT QUE ", ""), n: RESULTS.hidden.recognised, says: "A newer learner looks at what often stands around a part instead. It has all of them back, but now many can mean two things." },
];
/** Recorded: two changes to the language, and how much of it is recognised after learning it again. */
export function Marker() {
	const [at, setAt] = useState(0), s = STEPS[at];
	return (
		<div className="q-demo q-screen">
			<p className="q-his"><Words text={s.text} /></p>
			<p className="q-huge" data-bad={s.n < 1000 || undefined}>{count(s.n)}<small>of 1,092 correct sentences recognised, in the experiment</small></p>
			<progress max={1092} value={s.n} />
			<p className="q-says" aria-live="polite">{s.says}</p>
			<div className="q-row"><Next onClick={() => setAt((at + 1) % STEPS.length)}>{["Rename every word", "Take out three words instead", "Try the newer learner", "Start again"][at]}</Next></div>
		</div>
	);
}
