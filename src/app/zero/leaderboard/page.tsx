import type { Metadata } from "next";
import board from "@/data/zero/board.json";
import now from "@/data/zero/board2.json";
import { match } from "@/data/zero/editions";
import Link from "next/link";
import { More } from "@/components/zero/More";
import { type Row, Standings } from "@/components/zero/Standings";

type Cell = { score: number; low: number; high: number; games: number };
type Player = { id: string; name: string; source: string; track: string; events: Record<string, Cell> };
const PLAYERS = board.players as unknown as Player[];
/** The three that the site calls by a name of their own. */
const NAMED: Record<string, string> = { "pooled-3": "Zero Direct", "joint-mirror": "Zero Guided", "mirror-ema": "Zero Champion" };
const LADDER: [string, string][] = [["0", "Random moves"], ["30", "Search, 30 simulations"], ["100", "Search, 100"], ["300", "Search, 300"], ["1000", "Search, 1,000"], ["3000", "Search, 3,000"], ["10000", "Search, 10,000"], ["ab6", "Alpha-beta, six moves deep"], ["clock", "Search, 1 ms each"], ["perfect", "Perfect play from 28 stones"]];
const THREE = ["pooled-3", "joint-mirror", "mirror-ema"].map((id) => PLAYERS.find((p) => p.id === id) as Player);
const pct = (n: number) => n.toFixed(2) + "%";
const cup = match("ii", "1000");
const THIRD: Record<string, [name: string, about: string]> = { "iii-direct": ["Zero III Direct", "The autonomous scorer with its learned rules"], "iii-guided": ["Zero III Guided", "Half of the new instinct at the root"], "iii-champion": ["Zero III Champion", "A quarter of the new instinct at the root"] };
const nameOf = (id: string) => THIRD[id]?.[0] ?? NAMED[id] ?? PLAYERS.find((p) => p.id === id)?.name ?? id;
const aboutOf = (id: string) => { const p = PLAYERS.find((v) => v.id === id); return THIRD[id]?.[1] ?? (p ? (NAMED[id] ? p.name + ". " : "") + p.source : ""); };
const blind = (id: string) => id === "iii-direct" || PLAYERS.find((p) => p.id === id)?.track === "Direct";
const solver = (id: string) => now.solver.find((s) => s.id === id)!.pct, rung = (id: string, sims: number) => now.ladder.find((l) => l.player === id && l.simulations === sims)!;
const control = (zero: number, arena: number) => now.controls.find((c) => c.zero_sims === zero && c.arena_sims === arena)!;
/** The same positions, or the same openings from both sides, for both generations. */
const MATCHED: [what: string, was: number, is: number][] = [
	["Direct: right answers", solver("pooled-3"), solver("iii-direct")],
	["Direct against search with 100 simulations", rung("iii-direct", 100).I_pct, rung("iii-direct", 100).III_pct],
	["Direct against ARENA without search", control(0, 0).I_pct, control(0, 0).III_pct],
	["Guided: right answers", solver("joint-mirror"), solver("iii-guided")],
	["Guided, 100 simulations, against ARENA without search", control(100, 0).I_pct, control(100, 0).III_pct],
	["Champion: right answers", solver("mirror-ema"), solver("iii-champion")],
];
const SECOND: Row[] = now.standings.map((p) => ({ id: p.id, name: nameOf(p.id), about: aboutOf(p.id), blind: blind(p.id), third: p.id in THIRD, score: p.pct, low: p.low, high: p.high, tally: `${p.wins}, ${p.draws}, ${p.losses}` }));
const FIRST: Row[] = [...PLAYERS].filter((p) => p.events.league).sort((a, b) => b.events.league.score - a.events.league.score).map((p) => ({ id: p.id, name: NAMED[p.id] ?? p.name, about: aboutOf(p.id), blind: p.track === "Direct", third: false, score: p.events.league.score, low: p.events.league.low, high: p.events.league.high }));

export const metadata: Metadata = { title: "Leaderboard", description: "How the generations of Knotrail Zero compare: eighteen players, every one against every other, and what Zero III gained.", alternates: { canonical: "/zero/leaderboard" } };
export default function Page() {
	return (
		<main className="z-page">
			<header><h1>Leaderboard</h1><p className="z-lede">Everybody against everybody, on fixed openings from both sides. A win counts one and a draw a half.</p></header>
			<Standings second={SECOND} first={FIRST} />
			<section className="z-panel">
				<h2>What Zero III gained</h2>
				<p>Much without search. Little with it.</p>
				<ul className="z-gains">{MATCHED.map(([what, was, is]) => <li key={what}><span>{what}</span><i aria-hidden="true"><b style={{ left: was + "%", width: is - was + "%" }} /><u style={{ left: was + "%" }} /><u data-now="" style={{ left: is + "%" }} /></i><span>{pct(was)} <span aria-hidden="true">→</span><span className="sr-only"> to </span> <strong>{pct(is)}</strong></span></li>)}</ul>
				<p className="z-legend"><span><i style={{ background: "var(--z-purple)" }} />The original</span><span><i style={{ background: "var(--z-amber)" }} />Zero III</span></p>
			</section>
			<p className="z-claim">At one CPU second per move, Zero III Guided scored {pct(cup.score)} in <Link href="/zero/championship/ii">Championship II against Python ARENA</Link>. The <Link href="/zero/championship">native rematch</Link> used different openings. Guided took 53.91% and plain UCT took 44.68% against the same faster opponent. These matches sit outside the round robin.</p>
			<div>
				<More title="How we know">
					<p>Eighteen frozen players, 2,176 games each, on 64 openings from both sides. The score depends on who else is in the field, so the two tournaments cannot be compared with each other. Right answers are counted on independently solved positions.</p>
					<p><a href="/zero/iii/standings.csv" download>Standings</a>, <a href="/zero/iii/matches.csv" download>every match</a></p>
				</More>
				<More title="Zero III face to face with the originals">
					<div className="z-scroll"><table className="z-table"><thead><tr><th scope="col">Zero III against its original</th><th scope="col">Score</th><th scope="col">95% range</th></tr></thead><tbody>{now.duels.map((d) => <tr key={d.player}><td>{nameOf(d.player)}<small>against {nameOf(d.opponent)}</small></td><td>{pct(d.pct)}</td><td>{d.low.toFixed(1)} to {d.high.toFixed(1)}</td></tr>)}</tbody></table></div>
					<p className="z-note">1,024 games each. The searching players had 100 simulations a move.</p>
				</More>
				<More title="Zero III against ordinary search">
					<div className="z-scroll"><table className="z-table"><thead><tr><th scope="col">Opponent</th>{["Direct", "Guided", "Champion"].map((k) => <th key={k} scope="col">Zero III {k}</th>)}</tr></thead><tbody>{[0, 30, 100, 300, 1000, 3000, 10000].map((s) => <tr key={s}><td>{s ? `Search, ${s.toLocaleString("en-GB")} simulations` : "Random moves"}</td>{["iii-direct", "iii-guided", "iii-champion"].map((id) => { const r = rung(id, s); return <td key={id}>{pct(r.III_pct)}<small>original {pct(r.I_pct)}</small></td>; })}</tr>)}</tbody></table></div>
					<p className="z-note">384 games in each cell, on the same openings for both generations. Guided and Champion use 100 simulations a move. Several of the small differences could be chance: the <a href="/zero/iii/ladder-changes.csv" download>ranges</a> say which.</p>
				</More>
				<More title="The first players against ten opponents">
					<div className="z-scroll"><table className="z-table"><thead><tr><th scope="col">Opponent</th>{THREE.map((p) => <th key={p.id} scope="col">{NAMED[p.id]}</th>)}</tr></thead><tbody>{LADDER.map(([event, name]) => <tr key={event}><td>{name}</td>{THREE.map((p) => <td key={p.id}>{pct(p.events[event].score)}<small>{p.events[event].low.toFixed(1)} to {p.events[event].high.toFixed(1)}</small></td>)}</tr>)}</tbody></table></div>
					<p className="z-note">384 games in each cell, both colours, with an approximate 95% range below each score. Guided and Champion use 100 simulations a move, except on the clock. Equal simulations are not equal work: one of theirs costs about as much as ten or more of ordinary search. Against perfect play, a perfect player would score 50%.</p>
				</More>
				<More title="The largest test without search">
					<p>Zero Direct never looks ahead. Against ordinary search with 100 simulations a move it scored 61.65% over 14,406 games, starting from every sequence of four moves, with both colours and three random streams.</p>
					<p>It is the best of 66 entries that were tried, from one training run. The same recipe on two other runs scored 38.61% and 44.79% against 100 simulations, on another set of openings where Zero Direct scored 55.53%. The result is real for this player. It is not what training usually gives.</p>
				</More>
			</div>
			<p className="z-note">You can play these players in the <Link href="/zero/arena">Arena</Link>. Games in your browser are never added to this page.</p>
		</main>
	);
}