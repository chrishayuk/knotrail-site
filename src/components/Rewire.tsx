"use client";

import { useEffect, useState } from "react";
import { hatch } from "@chrishayuk/hause/figure";
import { refuse, swap, tick } from "@chrishayuk/hause/sound";
import runs from "@/data/runs.json";
import { inspect, parse } from "@/lib/query";
import { fromBase64, open, repoint, type Snapshot } from "@/lib/snapshot";

/**
 * Change one connection of the real demo grid and compare both revisions.
 *
 * An instrument. The page decodes the CLI's own bytes, writes a new snapshot
 * and hashes it. Tests hold these answers to the CLI's recorded output.
 */
const QUERY = "MATCH (s {id:1})-[:FEEDS]->(t) RETURN t.id";
const plan = parse(QUERY);
const ask = (g: Snapshot, budget: number) => { try { return inspect(plan, g, budget); } catch { return null; } };

export function Rewire({ budgeted = false }: { budgeted?: boolean }) {
	const [first, setFirst] = useState<Snapshot | null>(null);
	const [edited, setEdited] = useState<Snapshot | null>(null);
	const [view, setView] = useState<"parent" | "child">("parent");
	const [budget, setBudget] = useState(4);
	useEffect(() => { void open(fromBase64(runs.grid)).then(setFirst); }, []);
	const g = (view === "child" && edited) || first;
	const row = (g?.nodes[0].edges ?? [4, 4, 5].map((target, i) => ({ target, weight: i === 1 ? 0.5 : 1, port: i })));
	const report = g ? ask(g, budget) : { visits: 4, result: ["4", "4", "5"] };
	const change = async (target: number) => {
		if (!first) return;
		if (target === 4) { setView("parent"); tick(); return; }
		setEdited(await open(await repoint(first, 1, 1, target)));
		setView("child");
		swap();
	};
	const button = (on: boolean) => ({ borderColor: on ? "var(--color-accent)" : "var(--color-mist)", color: on ? "var(--color-accent)" : undefined });
	return (
		<div>
			<div className="flex flex-wrap gap-2 mb-8" role="group" aria-label={budgeted ? "Visit budget" : "Where slot 1 leads"}>
				<span className="voice-evidence text-xs opacity-60 w-full mb-1">{budgeted ? "Visits allowed" : "Lead slot 1 to"}</span>
				{budgeted
					? [1, 2, 3, 4, 5].map((n) => <button key={n} aria-pressed={budget === n} onClick={() => { setBudget(n); if (n < 4) refuse(); else tick(); }} className="voice-evidence text-sm border min-w-11 min-h-11 px-4" style={button(budget === n)}>{n}</button>)
					: [4, 5, 6, 7].map((n) => { const on = row[1].target === n; return <button key={n} aria-pressed={on} onClick={() => void change(n)} className="voice-evidence text-sm border min-h-11 px-4" style={button(on)}>{n < 6 ? "Switch" : "Relay"} {n}</button>; })}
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
				<p className="voice-evidence text-xl sm:text-3xl" style={report ? undefined : { color: "var(--color-status-refuted)" }}>{report ? `[${(report.result as string[]).join(", ")}]` : "Limit"}</p>
				<p className="voice-evidence text-xs opacity-60 mt-3">{report ? `${report.visits} visits: one to find node 1, one for each slot` : `refused after ${budget}: no partial result is returned`}</p>
			</div>
			{!budgeted && (
				<dl className="mt-8 grid gap-3">
					{([["parent", first?.root ?? runs.base], ["child", edited?.root]] as const).map(([name, root]) => (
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
					: "At first the query returns 4, 4, 5. Lead slot 1 to Switch 5 and it returns 4, 5, 5. The other two slots do not move, the new file names its parent, and the first revision still answers as it did."}
			</p>
		</div>
	);
}
