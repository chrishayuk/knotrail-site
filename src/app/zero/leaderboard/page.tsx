import league from "@/data/zero/league2.json";
import type { Metadata } from "next";
import board from "@/data/zero/board.json";
import matches from "@/data/zero/championship2.json";
import Link from "next/link";

type Cell = { score: number; low: number; high: number; games: number };
type Player = { id: string; name: string; source: string; track: string; events: Record<string, Cell> };
const PLAYERS = board.players as unknown as Player[];
/** The three that the site calls by a name of their own. */
const NAMED: Record<string, string> = { "pooled-3": "Zero Direct", "joint-mirror": "Zero Guided", "mirror-ema": "Zero Champion" };
const LADDER: [string, string][] = [["0", "Random moves"], ["30", "Search, 30 simulations"], ["100", "Search, 100"], ["300", "Search, 300"], ["1000", "Search, 1,000"], ["3000", "Search, 3,000"], ["10000", "Search, 10,000"], ["ab6", "Alpha-beta, six moves deep"], ["clock", "Search, 1 ms each"], ["perfect", "Perfect play from 28 stones"]];
const THREE = ["pooled-3", "joint-mirror", "mirror-ema"].map((id) => PLAYERS.find((p) => p.id === id) as Player);
const [cup, instinct] = ["1000", "direct"].map((id) => matches.find((m) => m.id === id) as (typeof matches)[number]);
const pct = (n: number) => n.toFixed(2) + "%";

export const metadata: Metadata = { title: "Leaderboard", description: "Controlled Connect Four measurements of Knotrail Zero: two round robins, a ladder of ten opponents, and an outside neural network.", alternates: { canonical: "/zero/leaderboard" } };
export default function Page() {
	return (
		<main className="z-page">
			<header><h1>Leaderboard</h1><p className="z-lede">Measured once, on frozen players, by a protocol. A win counts one and a draw a half.</p></header>
			<div>
				<section className="z-panel">
					<h2>Against a neural network from outside</h2>
					<p>At one second of processor time a move, Zero III Guided scored {pct(cup.score)} against ARENA Education&apos;s AlphaZero-style network: {cup.wins} wins, {cup.draws} draws and {cup.losses} losses. Without search the network won clearly, and Zero III Direct scored {pct(instinct.score)}. The <Link href="/zero/championship">championship page</Link> has the other clocks, the limits of the claim and every game.</p>
				</section>
				<section className="z-panel">
					<h2>Championship II · 18 players, 19,584 games</h2>
                    <p>Each pair played the same 64 openings from both sides. Less than half a point separates the leading three. The order is descriptive.</p>
                    <div className="z-scroll"><table className="z-table">
                        <thead><tr><th>Player</th><th>Score</th><th>95% range</th><th>Wins</th><th>Draws</th><th>Losses</th></tr></thead>
                        <tbody>{league.map((p) => <tr key={p.id}><th scope="row">{p.name}</th><td>{pct(Number(p.pct))}</td><td>{Number(p.low).toFixed(2)} to {Number(p.high).toFixed(2)}</td><td>{p.wins}</td><td>{p.draws}</td><td>{p.losses}</td></tr>)}</tbody>
                    </table></div>
                    <p><a href="/zero/iii/matches.csv">Individual match scores</a> · <a href="/zero/iii/ladder-changes.csv">MCTS ladder changes</a> · <a href="/zero/iii/controls.csv">Matched comparisons</a></p>
                </section>
                <section className="z-panel">
                    <h2>Championship I · Three players against ten opponents</h2>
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
					<p>It is the best of 66 entries that were tried, from one training run. The same recipe on two other runs scored 38.61% and 44.79% against 100 simulations, on another set of openings where Zero III Direct scored 55.53%. The result is real for this player. It is not what training usually gives.</p>
				</section>
				<p className="z-note">You can play these players in the <Link href="/zero/arena">Arena</Link>. Games in your browser are never added to this page.</p>
			</div>
		</main>
	);
}
