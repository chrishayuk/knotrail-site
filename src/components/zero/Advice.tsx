"use client";
import { useEffect, useState } from "react";
import { explain, type Reason, type Side } from "@/lib/zero/advice";
import { choose } from "@/lib/zero/engine";
import { ended, replay } from "@/lib/zero/replay";
import { MOST } from "@/lib/zero/third";
import { count } from "./Parts";

/** What Zero would play here, after looking ahead and on instinct. */
export type Advice = { line: string; column: number; instinct: number; reason: Reason; /** The answer it expects, and what it would play after that. */ then: number[] };
const known = new Map<string, Promise<Advice>>();
export function advise(line: string): Promise<Advice> {
	const had = known.get(line);
	if (had) return had;
	const made = (async () => {
		const [search, instinct] = await Promise.all([choose("guided", line, MOST), choose("direct", line)]), column = search.column;
		const reason = explain(replay(line).cells, ((line.length % 2) + 1) as Side, column), then: number[] = [];
		// Where the board shows no reason, say what Zero expects.
		if (reason.kind === "quiet" || reason.kind === "safe") for (let now = line + column; then.length < 2 && !ended(now); now += then[then.length - 1]) then.push((await choose("guided", now, MOST)).column);
		return { line, column, instinct: instinct.column, reason, then };
	})();
	known.set(line, made);
	made.catch(() => known.delete(line));
	return made;
}
/** The advice for a position, or nothing until it is asked for. */
export function useAdvice(line: string | null): { advice: Advice | null; error: string } {
	const [state, setState] = useState<{ advice: Advice | null; error: string }>({ advice: null, error: "" });
	useEffect(() => {
		let on = true;
		if (line !== null) advise(line).then((advice) => on && setState({ advice, error: "" }), (e) => on && setState({ advice: null, error: String(e.message) }));
		return () => { on = false; };
	}, [line]);
	return { advice: state.advice?.line === line ? state.advice : null, error: line === null ? "" : state.error };
}
/** What to put on the board for it. */
export const marks = (a: Advice | null) => (a ? { best: a.column, tint: "var(--z-amber)", targets: a.reason.targets, links: a.reason.links.map((cells) => ({ cells })) } : {});

const LOOKED = `I looked ahead ${count(MOST)} times.`;
const second = (a: Advice) => (a.instinct === a.column ? "My instinct said the same." : `My instinct said column ${a.instinct + 1}.`);
export function Advised({ advice, played }: { advice: Advice | null; /** In a replay: what was played instead. */ played?: number }) {
	const same = advice && played === advice.column;
	return (
		<div className="z-advice" aria-live="polite">
			{!advice ? <p className="z-dim">Zero is looking ahead.</p> : <>
				<p className="z-said">{played === undefined ? `I'd play column ${advice.column + 1}.` : same ? `I'd have played column ${advice.column + 1} too.` : `I'd have played column ${advice.column + 1}.`}</p>
				<p>{advice.reason.text}{advice.then.length === 2 && ` I expect column ${advice.then[0] + 1} back, and then I'd play ${advice.then[1] + 1}.`}</p>
				<p className="z-dim">{LOOKED} {second(advice)}</p>
			</>}
		</div>
	);
}
