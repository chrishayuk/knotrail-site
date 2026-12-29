import type { Metadata } from "next";
import board from "@/data/zero/board.json";
import now from "@/data/zero/board2.json";
import { match } from "@/data/zero/editions";
import Link from "next/link";

type Cell = { score: number; low: number; high: number; games: number };
type Player = { id: string; name: string; source: string; track: string; events: Record<string, Cell> };
const PLAYERS = board.players as unknown as Player[];
/** The three that the site calls by a name of their own. */
const NAMED: Record<string, string> = { "pooled-3": "Zero Direct", "joint-mirror": "Zero Guided", "mirror-ema": "Zero Champion" };
const LADDER: [string, string][] = [["0", "Random moves"], ["30", "Search, 30 simulations"], ["100", "Search, 100"], ["300", "Search, 300"], ["1000", "Search, 1,000"], ["3000", "Search, 3,000"], ["10000", "Search, 10,000"], ["ab6", "Alpha-beta, six moves deep"], ["clock", "Search, 1 ms each"], ["perfect", "Perfect play from 28 stones"]];
const THREE = ["pooled-3", "joint-mirror", "mirror-ema"].map((id) => PLAYERS.find((p) => p.id === id) as Player);
const pct = (n: number) => n.toFixed(2) + "%";
const cup = match("ii", "1000"), instinct = match("ii", "direct"), before = match("i", "1000");
const THIRD: Record<string, [name: string, about: string]> = { "iii-direct": ["Zero III Direct", "The autonomous scorer with its learned rules"], "iii-guided": ["Zero III Guided", "Half of the new instinct at the root"], "iii-champion": ["Zero III Champion", "A quarter of the new instinct at the root"] };
const nameOf = (id: string) => THIRD[id]?.[0] ?? NAMED[id] ?? PLAYERS.find((p) => p.id === id)?.name ?? id;
const aboutOf = (id: string) => { const p = PLAYERS.find((v) => v.id === id); return THIRD[id]?.[1] ?? (p ? (NAMED[id] ? p.name + ". " : "") + p.source : ""); };
const blind = (id: string) => id === "iii-direct" || PLAYERS.find((p) => p.id === id)?.track === "Direct";
const solver = (id: string) => pct(now.solver.find((s) => s.id === id)!.pct), rung = (id: string, sims: number) => now.ladder.find((l) => l.player === id && l.simulations === sims)!;
const control = (zero: number, arena: number) => now.controls.find((c) => c.zero_sims === zero && c.arena_sims === arena)!;
const MATCHED: [string, string, string][] = [
	["Direct, right answers on solved positions", solver("pooled-3"), solver("iii-direct")],
	["Guided, right answers", solver("joint-mirror"), solver("iii-guided")],
	["Champion, right answers", solver("mirror-ema"), solver("iii-champion")],
	["Direct against ARENA without search", pct(control(0, 0).I_pct), pct(control(0, 0).III_pct)],
	["Guided, 100 simulations, against ARENA without search", pct(control(100, 0).I_pct), pct(control(100, 0).III_pct)],
	["Direct against search with 100 simulations", pct(rung("iii-direct", 100).I_pct), pct(rung("iii-direct", 100).III_pct)],
];

export const metadata: Metadata = { title: "Leaderboard", description: "Controlled Connect Four measurements of Knotrail Zero: a round robin of eighteen players, matched comparisons of two generations, and an outside neural network.", alternates: { canonical: "/zero/leaderboard" } };
export default function Page() {
	return (
		<main className="z-page">
			<header><h1>Leaderboard</h1><p className="z-lede">Measured once, on frozen players, by a protocol. A win counts one and a draw a half.</p></header>
			<div>
				<section className="z-panel">
					<h2>Against a neural network from outside</h2>
					<p>At one second of processor time a move, Zero III Guided scored {pct(cup.score)} against ARENA Education&apos;s AlphaZero-style network: {cup.wins} wins, {cup.draws} draws and {cup.losses} losses. Without search the network won clearly, and Zero III Direct scored {pct(instinct.score)}. In the first championship, on other openings, the original scored {pct(before.score)}. The <Link href="/zero/championship">championship pages</Link> have the other clocks, the limits of the claim and every game.</p>
				</section>
				<section className="z-panel">
					<h2>Round robin of eighteen</h2>
					<div className="z-scroll"><table className="z-table"><thead><tr><th scope="col">Player</th><th scope="col">Search</th><th scope="col">Score</th><th scope="col">95% range</th><th scope="col">Won, drew, lost</th></tr></thead><tbody>{now.standings.map((p) => <tr key={p.id}><td>{nameOf(p.id)}<small>{aboutOf(p.id)}</small></td><td>{blind(p.id) ? "none" : "yes"}</td><td>{pct(p.pct)}</td><td>{p.low.toFixed(1)} to {p.high.toFixed(1)}</td><td>{p.wins}, {p.draws}, {p.losses}</td></tr>)}</tbody></table></div>
					<p className="z-note">2,176 games for each player, on 64 openings from both sides. The first few are too close to name a best player. The score depends on who else is in the field, so it cannot be compared with the first tournament below. <a href="/zero/iii/standings.csv" download>Standings</a>, <a href="/zero/iii/matches.csv" download>every match</a></p>
				</section>
				<section className="z-panel">
					<h2>The original and Zero III, side by side</h2>
					<div className="z-scroll"><table className="z-table"><thead><tr><th scope="col">Measurement</th><th scope="col">Original</th><th scope="col">Zero III</th></tr></thead><tbody>{MATCHED.map(([what, was, is]) => <tr key={what}><td>{what}</td><td>{was}</td><td>{is}</td></tr>)}</tbody></table></div>
					<p>Each row uses the same positions, or the same openings from both sides, for both generations. The gain is large without search and small with it.</p>
					<h3>Face to face</h3>
					<div className="z-scroll"><table className="z-table"><thead><tr><th scope="col">Zero III against its original</th><th scope="col">Score</th><th scope="col">95% range</th></tr></thead><tbody>{now.duels.map((d) => <tr key={d.player}><td>{nameOf(d.player)}<small>against {nameOf(d.opponent)}</small></td><td>{pct(d.pct)}</td><td>{d.low.toFixed(1)} to {d.high.toFixed(1)}</td></tr>)}</tbody></table></div>
					<p className="z-note">1,024 games each. The searching players had 100 simulations a move.</p>
				</section>
				<section className="z-panel">
					<h2>Zero III against ordinary search</h2>
					<div className="z-scroll"><table className="z-table"><thead><tr><th scope="col">Opponent</th>{["Direct", "Guided", "Champion"].map((k) => <th key={k} scope="col">Zero III {k}</th>)}</tr></thead><tbody>{[0, 30, 100, 300, 1000, 3000, 10000].map((s) => <tr key={s}><td>{s ? `Search, ${s.toLocaleString("en-GB")} simulations` : "Random moves"}</td>{["iii-direct", "iii-guided", "iii-champion"].map((id) => { const r = rung(id, s); return <td key={id}>{pct(r.III_pct)}<small>original {pct(r.I_pct)}</small></td>; })}</tr>)}</tbody></table></div>
					<p className="z-note">384 games in each cell, on the same openings for both generations. Guided and Champion use 100 simulations a move. Several of the small differences could be chance: the <a href="/zero/iii/ladder-changes.csv" download>ranges</a> say which.</p>
				</section>
				<h2 id="first" className="z-era">The first tournament</h2>
				<p className="z-lede">Kept as it was measured, before Zero III.</p>
				<section className="z-panel">
					<h2>Three players against ten opponents</h2>
					<div className="z-scroll"><table className="z-table"><thead><tr><th scope="col">Opponent</th>{THREE.map((p) => <th key={p.id} scope="col">{NAMED[p.id]}</th>)}</tr></thead><tbody>{LADDER.map(([event, name]) => <tr key={event}><td>{name}</td>{THREE.map((p) => <td key={p.id}>{pct(p.events[event].score)}<small>{p.events[event].low.toFixed(1)} to {p.events[event].high.toFixed(1)}</small></td>)}</tr>)}</tbody></table></div>
					<p className="z-note">384 games in each cell, both colours, with an approximate 95% range below each score. Guided and Champion use 100 simulations a move, except on the clock. Equal simulations are not equal work: one of theirs costs about as much as ten or more of ordinary search. Against perfect play, a perfect player would score 50%.</p>
				</section>
				<section className="z-panel">
					<h2>Round robin of fifteen finalists</h2>
					<div className="z-scroll"><table className="z-table"><thead><tr><th scope="col">Player</th><th scope="col">Search</th><th scope="col">Score</th><th scope="col">Range</th></tr></thead><tbody>{PLAYERS.map((p) => <tr key={p.id}><td>{NAMED[p.id] ?? p.name}<small>{NAMED[p.id] ? p.name + ". " : ""}{p.source}</small></td><td>{p.track === "Direct" ? "none" : "yes"}</td><td>{pct(p.events.league.score)}</td><td>{p.events.league.low.toFixed(1)} to {p.events.league.high.toFixed(1)}</td></tr>)}</tbody></table></div>
					<p className="z-note">1,792 games for each player. The first few are too close to name one best player.</p>
				</section>
				<section className="z-panel">
					<h2>The largest test without search</h2>
					<p>Zero Direct never looks ahead. Against ordinary search with 100 simulations a move it scored 61.65% over 14,406 games, starting from every sequence of four moves, with both colours and three random streams.</p>
					<p>It is the best of 66 entries that were tried, from one training run. The same recipe on two other runs scored 38.61% and 44.79% against 100 simulations, on another set of openings where Zero Direct scored 55.53%. The result is real for this player. It is not what training usually gives.</p>
				</section>
				<p className="z-note">You can play these players in the <Link href="/zero/arena">Arena</Link>. Games in your browser are never added to this page.</p>
			</div>
		</main>
	);
}
