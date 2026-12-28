"use client";

import { useState } from "react";
import { hatch } from "@chrishayuk/hause/figure";
import { refuse, swap, tick } from "@chrishayuk/hause/sound";
import runs from "@/data/runs.json";

/**
 * Change one connection of the demo grid and compare both versions.
 *
 * Every answer, refusal and commit here is a recorded reply of the released command line tool.
 */
const QUERY = "MATCH (s {id:1})-[:FEEDS]->(t) RETURN t.id";
const said = (after: boolean, ...args: string[]) => {
	// The same question was asked before and after the change.
	const hit = (after ? [...runs.cli].reverse() : runs.cli).find((r) => r.args.join("\0") === args.join("\0"));
	if (!hit) throw new Error("No recording of: " + args.join(" "));
	return hit.code ? null : JSON.parse(hit.out) as { commit: string; visits: number; result: string[] };
};
/** Where slot 1 can lead, and the version in which it does. */
const VERSIONS = new Map([[4, said(true, "query", "grid.db", runs.base, "4", QUERY)!], [5, said(true, "query", "grid.db", "main", "4", QUERY)!], [6, said(true, "query", "grid.db", "six", "4", QUERY)!], [7, said(true, "query", "grid.db", "seven", "4", QUERY)!]]);
const BUDGETS = new Map([1, 2, 3, 4, 5].map((n) => [n, said(false, "query", "grid.db", "main", String(n), QUERY)]));

export function Rewire({ budgeted = false }: { budgeted?: boolean }) {
	const [edited, setEdited] = useState<number | null>(null);
	const [view, setView] = useState<"parent" | "child">("parent");
	const [budget, setBudget] = useState(4);
	const target = view === "child" && edited !== null ? edited : 4, version = VERSIONS.get(target)!;
	const row = version.result.map((to, i) => ({ target: Number(to), weight: i === 1 ? 0.5 : 1 }));
	const report = budgeted ? BUDGETS.get(budget)! : version;
	const change = (to: number) => {
		if (to === 4) { setView("parent"); tick(); return; }
		setEdited(to); setView("child"); swap();
	};
	const button = (on: boolean) => ({ borderColor: on ? "var(--color-accent)" : "var(--color-mist)", color: on ? "var(--color-accent)" : undefined });
	return (
		<div>
			<div className="flex flex-wrap gap-2 mb-8" role="group" aria-label={budgeted ? "Visit budget" : "Where slot 1 leads"}>
				<span className="voice-evidence text-xs opacity-60 w-full mb-1">{budgeted ? "Visits allowed" : "Lead slot 1 to"}</span>
				{budgeted
					? [1, 2, 3, 4, 5].map((n) => <button key={n} aria-pressed={budget === n} onClick={() => { setBudget(n); if (n < 4) refuse(); else tick(); }} className="voice-evidence text-sm border min-w-11 min-h-11 px-4" style={button(budget === n)}>{n}</button>)
					: [4, 5, 6, 7].map((n) => { const on = row[1].target === n; return <button key={n} aria-pressed={on} onClick={() => change(n)} className="voice-evidence text-sm border min-h-11 px-4" style={button(on)}>{n < 6 ? "Switch" : "Relay"} {n}</button>; })}
			</div>
			<div className="border" style={{ borderColor: "var(--fg)" }}>
				{row.map((e, i) => (
					<div key={i} className="grid grid-cols-[4rem_1fr_auto] sm:grid-cols-[8rem_1fr_auto] items-center gap-4 px-4 sm:px-6 min-h-14 border-b last:border-b-0" style={{ borderColor: "var(--color-mist)", backgroundImage: !budgeted && i === 1 ? hatch("color-mix(in srgb, var(--color-accent) 26%, transparent)", 6) : undefined }}>
						<span className="voice-evidence text-xs opacity-60">slot {i}</span>
						<span key={e.target} className="voice-evidence text-sm sm:text-base swap-in">→ node {e.target}</span>
						<span className="voice-evidence text-xs opacity-60">weight {e.weight}</span>
					</div>
				))}
			</div>
			<div className="mt-8 border-l-2 pl-5" aria-live="polite" style={{ borderColor: report ? "var(--color-accent)" : "var(--color-status-refuted)" }}>
				<p className="voice-evidence text-xs opacity-60 break-words mb-3">{QUERY}</p>
				<p className="voice-evidence text-xl sm:text-3xl" style={report ? undefined : { color: "var(--color-status-refuted)" }}>{report ? `[${report.result.join(", ")}]` : "Refused"}</p>
				<p className="voice-evidence text-xs opacity-60 mt-3">{report ? `${report.visits} visits: one to find node 1, one for each slot` : `refused after ${budget}: no partial result is returned`}</p>
			</div>
			{!budgeted && (
				<dl className="mt-8 grid gap-3">
					{([["parent", runs.base], ["child", edited === null ? undefined : VERSIONS.get(edited)!.commit]] as const).map(([name, root]) => (
						<div key={name} className="grid grid-cols-[4rem_1fr] sm:grid-cols-[8rem_1fr] gap-4 items-baseline">
							<dt><button disabled={!root} aria-pressed={view === name && !!root} onClick={() => { setView(name); tick(); }} className="voice-evidence text-xs min-h-8 underline underline-offset-4 disabled:no-underline disabled:opacity-40" style={{ color: view === name && root ? "var(--color-accent)" : undefined }}>{name}</button></dt>
							<dd className="voice-evidence text-xs break-all opacity-70 m-0">{root ?? "not written yet"}</dd>
						</div>
					))}
				</dl>
			)}
			<p className="voice-evidence text-xs opacity-50 leading-relaxed max-w-2xl mt-8">
				{budgeted
					? "Finding node 1 costs one visit and each of its three slots costs another. With four the query answers 4, 4, 5. With three it is refused, because a short list looks the same as a complete one."
					: "At first the query returns 4, 4, 5. Lead slot 1 to Switch 5 and it returns 4, 5, 5. The other two slots do not move, the new version names the one it came from, and the first one still answers as it did."}
			</p>
		</div>
	);
}
