"use client";
import { useState } from "react";

export type Row = { id: string; name: string; about: string; blind: boolean; third: boolean; score: number; low: number; high: number; tally?: string };
const KINDS: [string, string, (r: Row) => boolean][] = [["all", "All", () => true], ["direct", "Direct, no search", (r) => r.blind], ["guided", "Guided, with search", (r) => !r.blind], ["past", "Historical", (r) => !r.third]];

/** A round robin: the first three, then as many of the rest as somebody asks for. A place is always the place among all of them. */
export function Standings({ second, first }: { second: Row[]; first: Row[] }) {
	const [now, setNow] = useState(true), [kind, setKind] = useState("all"), [whole, setWhole] = useState(false);
	const rows = (now ? second : first).map((r, i) => ({ ...r, place: i + 1 })), some = rows.filter(KINDS.find((k) => k[0] === kind)![2]), shown = whole ? some : some.slice(0, 5);
	return (
		<section className="z-standings">
			<div className="z-tabs" role="group" aria-label="Tournament">
				<button type="button" aria-pressed={now} onClick={() => setNow(true)}>Zero III<small>18 players</small></button>
				<button type="button" aria-pressed={!now} onClick={() => { setNow(false); setKind("all"); }}>The first tournament<small>15 players</small></button>
			</div>
			<ol className="z-podium">{rows.slice(0, 3).map((r) => <li key={r.id} data-place={r.place} data-third={r.third || undefined}><b>{r.name}</b><span>{r.score.toFixed(2)}%</span><i aria-hidden="true">{r.place}</i></li>)}</ol>
			<p className="z-note">The order in which they scored. The first few are too close to call one of them the best.</p>
			<div className="z-panel">
				{now && <div className="z-tabs" role="group" aria-label="Players">{KINDS.map(([id, name]) => <button key={id} type="button" aria-pressed={id === kind} onClick={() => setKind(id)}>{name}</button>)}</div>}
				<table className="z-bars"><thead className="sr-only"><tr><th scope="col">Place</th><th scope="col">Player</th><th scope="col">95% range</th><th scope="col">Score</th></tr></thead><tbody>{shown.map((r) => <tr key={r.id} data-third={r.third || undefined}>
					<td>{r.place}</td><td>{r.name}{whole && <small>{r.about}</small>}</td>
					<td title={`95% range ${r.low.toFixed(1)} to ${r.high.toFixed(1)}${r.tally ? `. Won, drew, lost: ${r.tally}` : ""}`}><span className="sr-only">{r.low.toFixed(1)} to {r.high.toFixed(1)}</span><i aria-hidden="true"><b style={{ width: r.score + "%" }} /><u style={{ left: r.low + "%", width: r.high - r.low + "%" }} /></i>{whole && <small>{r.low.toFixed(1)} to {r.high.toFixed(1)}{r.tally && ` · ${r.tally}`}</small>}</td>
					<td>{r.score.toFixed(2)}%</td>
				</tr>)}</tbody></table>
				<div className="z-row">{some.length > 5 && <button type="button" className="z-button" aria-expanded={whole} onClick={() => setWhole(!whole)}>{whole ? "Show the first five" : `Show all ${some.length}${kind === "all" ? " players" : ""}`}</button>}<p className="z-legend">{now && <span><i style={{ background: "var(--z-amber)" }} />Zero III</span>}<span><i style={{ background: "var(--z-purple)" }} />Historical</span><span><i style={{ background: "var(--z-text)" }} />95% range</span></p></div>
				{whole && <p className="z-note">Under each bar: the 95% range{now && ", then games won, drawn and lost"}.</p>}
			</div>
		</section>
	);
}
