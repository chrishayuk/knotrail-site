"use client";
import { useMemo, useState } from "react";
import { type Reading, readings } from "@/lib/qsystems/engine";
import { readTree } from "@/lib/qsystems/learner";
import { doubt, type Fact, holds } from "@/lib/qsystems/surface";
import { Failed, Next, Tree, Words } from "./Parts";

const FIRST = "BENOIT EST CONSTATE PAR RICHARD DETRUIT RICHARD .", NUMBER = ["No", "One", "Two", "Three", "Four"];
const question = ({ path, word }: Fact) => path.length ? `In the tree, go ${path.map((p) => (p ? "right" : "left")).join(", then ")}. Is that ${word}?` : `Is the main action ${word}?`;
/** Put back the words that are missing, and mark them. */
const Whole = ({ text }: { text: string }) => <p className="q-words" lang="fr">{text.replace(/ \.$/, ".").split(/(LE FAIT QUE)/).map((s, i) => (s === "LE FAIT QUE" ? <mark key={i}>{s}</mark> : s))}</p>;
/** A sentence that can mean two things. The learner keeps both until it is told which one was meant. */
export function Meant() {
	const [words, setWords] = useState(FIRST), [more, setMore] = useState<string[]>([]), [all, setAll] = useState<Reading[] | null>(null), [left, setLeft] = useState<string[]>([]), [asking, setAsking] = useState(false), [busy, setBusy] = useState(false), [why, setWhy] = useState("");
	const fact = useMemo(() => (asking ? doubt(left.map(readTree)) : null), [asking, left]), done = asking && left.length === 1;
	const answer = (yes: boolean) => fact && setLeft(left.filter((t) => holds(readTree(t), fact) === yes));
	const go = async () => {
		setBusy(true);
		try {
			if (!all) { const r = await readings(words); setAll(r); setLeft(r.map((x) => x.tree)); }
			else if (!asking) setAsking(true);
			else {
				let list = more;
				if (!list.length) { const r = await fetch("/qsystems/ambiguous.json"); if (!r.ok) throw new Error("The other sentences could not be loaded."); list = (await r.json() as [string, string, number, number][]).filter(([s, , n]) => s !== FIRST && n < 5).map(([s]) => s).sort((a, b) => a.length - b.length).slice(0, 60); }
				setWords(list[0]); setMore(list.slice(1)); setAll(null); setLeft([]); setAsking(false);
			}
		} catch (e) { setWhy((e as Error).message); }
		setBusy(false);
	};
	return (
		<div className="q-demo q-screen">
			<p className="q-his"><Words text={words} /></p>
			{all && <div className="q-readings">{all.map((r) => <section key={r.tree} data-out={!left.includes(r.tree) || undefined}><Tree tree={readTree(r.tree)} shown={9} /><Whole text={r.full[0] ?? words} /></section>)}</div>}
			<p className="q-says" aria-live="polite">{!all ? "LE FAIT QUE is gone. What does this mean?" : !asking ? `${NUMBER[all.length] ?? all.length} meanings, and each is right. The 1969 machine can write these words for every one of them.` : done ? "Now it knows. Its grammar was never wrong. It needed to know what you meant." : question(fact!)}</p>
			{asking && !done && <p className="q-label">Until you answer, it keeps {left.length === 2 ? "both" : `all ${left.length}`}.</p>}
			<div className="q-row">{asking && !done
				? <><button type="button" className="q-button" data-key="y" onClick={() => answer(true)}>Yes</button><button type="button" className="q-button" data-key="n" data-next onClick={() => answer(false)}>No</button></>
				: <Next onClick={go} off={busy}>{!all ? "Let it read" : done ? "Another sentence" : "Let it ask"}</Next>}</div>
			<Failed why={why} />
		</div>
	);
}
