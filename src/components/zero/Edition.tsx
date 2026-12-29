import Link from "next/link";
import { type Edition as Id, EDITIONS, match } from "@/data/zero/editions";
import { budget } from "@/lib/zero/replay";
import { Championship } from "./Championship";

const NETWORK = "https://huggingface.co/arena-education/2.5-alphazero-connect4-weights";
const n = (v: number) => v.toLocaleString("en-GB"), pct = (v: number) => v.toFixed(2) + "%";
const X = (i: number) => 90 + i * 160 + (i ? 40 : 0), Y = (v: number) => 300 - ((v - 18) / 46) * 285;
const FILES = [["protocol.md", "The protocol"], ["games-1000.txt", "Games at 1 second"], ["games-500.txt", "500 ms"], ["games-250.txt", "250 ms"], ["games-100.txt", "100 ms"], ["games-25.txt", "25 ms"], ["games-direct.txt", "No search"], ["openings.txt", "Openings"], ["paired.csv", "Opening pairs"], ["scores.csv", "Scores"], ["changes.csv", "Differences"], ["timing.csv", "Clocks"]];

const ROWS = ["direct", "25", "100", "250", "500", "1000"];

/** One championship, or the other. They share the room and nothing else. */
export function Edition({ id }: { id: Id }) {
	const { name, player, present, files, matches } = EDITIONS[id], main = match(id, "1000"), direct = match(id, "direct"), two = id === "ii";
	return (
		<main className="z-page">
			<header><h1>{name}</h1><p className="z-lede">{two ? "Zero III" : "Knotrail Zero"} against ARENA, a neural network trained by somebody else in the style of AlphaZero. It is not DeepMind&apos;s AlphaZero, which was never tested. The network has much the better instinct. Give both of them time to think, and the balance turns.</p>
				<nav className="z-tabs z-editions" aria-label="Edition">{(["ii", "i"] as const).map((e) => <Link key={e} href={EDITIONS[e].href} aria-current={e === id ? "page" : undefined}>{EDITIONS[e].name}<small>{e === "ii" ? "Zero III" : "The original player"}</small></Link>)}</nav></header>
			<Championship edition={id} />
			<p className="z-note">Showing this to somebody who does not know the result? <Link href={present}>Let them watch and guess first</Link>.</p>
			<section className="z-panel">
				<h2>{player}&apos;s score, by time to think</h2>
				<svg className="z-chart" viewBox="0 0 1040 345" role="img" aria-label={"Zero's score. " + matches.map((m) => `${budget(m.id)}: ${pct(m.score)}, from ${m.low.toFixed(1)} to ${m.high.toFixed(1)}`).join(". ")}>
					<line x1="0" x2="1040" y1={Y(50)} y2={Y(50)} stroke="var(--z-dim)" /><text x="0" y={Y(50) - 9}>50%, even</text>
					{matches.map((m, i) => <g key={m.id}><title>{`${budget(m.id)}: ${pct(m.score)}, range ${m.low.toFixed(2)} to ${m.high.toFixed(2)}`}</title><rect x={X(i) - 60} width="120" y="0" height="310" fill="transparent" /><line x1={X(i)} x2={X(i)} y1={Y(m.low)} y2={Y(m.high)} stroke="var(--z-amber)" strokeWidth="3" strokeLinecap="round" /><circle cx={X(i)} cy={Y(m.score)} r="5.5" fill="var(--z-amber)" stroke="var(--z-panel)" strokeWidth="2" /><text x={X(i)} y={Y(m.high) - 12} textAnchor="middle" className="z-value">{pct(m.score)}</text><text x={X(i)} y="336" textAnchor="middle">{budget(m.id)}</text></g>)}
				</svg>
				<div className="z-scroll"><table className="z-table"><thead><tr><th scope="col">Time for each move</th><th scope="col">Zero&apos;s score</th><th scope="col">95% range</th><th scope="col">Won, drew, lost</th><th scope="col">Moving first</th><th scope="col">Moving second</th></tr></thead><tbody>{matches.map((m) => <tr key={m.id}><td>{budget(m.id)}{m.id === "1000" && <small>The declared test</small>}</td><td>{pct(m.score)}</td><td>{m.low.toFixed(2)} to {m.high.toFixed(2)}</td><td>{m.wins}, {m.draws}, {m.losses}</td><td>{pct(m.first)}</td><td>{pct(m.second)}</td></tr>)}</tbody></table></div>
				<p className="z-note">A win counts one and a draw a half. The lines on the chart are the 95% ranges. Without search the player is {player} Direct. On the clock it is {player} Guided. {n(matches.reduce((s, m) => s + m.games, 0))} games in all.</p>
			</section>
			{two && <section className="z-panel">
				<h2>Beside the first championship</h2>
				<div className="z-scroll"><table className="z-table"><thead><tr><th scope="col">Time for each move</th><th scope="col">First</th><th scope="col">Second</th></tr></thead><tbody>{ROWS.map((r) => <tr key={r}><td>{budget(r)}</td><td>{pct(match("i", r).score)}</td><td>{pct(match("ii", r).score)}</td></tr>)}</tbody></table></div>
				<p>The two were played from different openings, so the columns are not a fair race. At one second they are {(match("ii", "1000").score - match("i", "1000").score).toFixed(2)} points apart, and that is far too little to say that Zero III is the better player there.</p>
				<p>Without search the difference is real. On the same 512 openings, the original scored 23.24% and Zero III 35.55%: 12.30 points more, with a range of 9.54 to 15.07. With a second of search, no such difference shows.</p>
				<p className="z-note">With 100 simulations against the network&apos;s instinct, Zero Guided went from 40.33% to 43.31% on the same openings. With 16 simulations each, the gain of 2.20 points could be chance. <a href={files + "controls.csv"} download="championship-2-controls.csv">The paired comparison</a></p>
			</section>}
			<section className="z-panel">
				<h2>What this shows</h2>
				<p>One comparison was named as the test before any game was played: one second a move, 512 new openings, each played from both sides. Zero could be called the winner only if the whole 95% range was above 50%. It scored {pct(main.score)}, and the range is {pct(main.low)} to {pct(main.high)}.</p>
				<p>Over the two games of an opening, Zero came out ahead on {main.pairs[0]} openings, level on {main.pairs[1]} and behind on {main.pairs[2]}. Moving first is a great advantage in Connect Four, and some openings all but decide the game. That is why every opening is played twice.</p>
				<p>The other rows are there to explore. {two ? "At 25 and 100 ms the two are level as far as this test can tell." : "At 100 ms the two are level as far as this test can tell."} Without search the network wins clearly: Zero scored {pct(direct.score)}.</p>
			</section>
			<section className="z-panel">
				<h2>What it does not show</h2>
				<p>This is not DeepMind&apos;s AlphaZero, which was never tested. It is <a href={NETWORK}>ARENA Education&apos;s published network</a>, with 612,622 parameters, inside a tree search that this project wrote. ARENA&apos;s own search was not tested either.</p>
				<p>Both players ran on one processor thread. On a graphics card a network can look at many positions at once, and that would be a different contest. The range covers the choice of openings. It does not cover other training runs or other computers.</p>
			</section>
			<section className="z-panel">
				<h2>Why time helps Zero more</h2>
				<p>One look costs the network far more than it costs Zero. In a typical one-second move Zero ran {n(main.sims![0])} simulations and the network {n(main.sims![1])}. Do not read that as so many times more thinking. Many of those simulations revisit games that are already finished, which costs almost nothing.</p>
			</section>
			<section className="z-panel">
				<h2>How it was run</h2>
				{two ? <p>29 December 2026, on the same computer as the first championship, an Apple M3 Max, with the same program running the games. The clock counts processor time, not time on the wall, and time over the limit came off the player&apos;s next move. The average move at one second took each player 1,000.00 ms. The timed games used 13.12 hours of processor time.</p>
					: <p>29 December 2026, on an Apple M3 Max with macOS. Rust 1.98.0 for Zero, Python 3.12.2 and PyTorch 2.14.0 for the network. The clock counts processor time, not time on the wall, and time over the limit came off the player&apos;s next move. The average move at one second took each player 1,000.00 ms.</p>}
				{two && <p>Starting up, passing messages and setting up the position are not counted. Freeing the memory of the search tree is counted for Zero and not for the network.</p>}
				<p>The computer was doing other work during the match. Processor time allows for most of that, but not for everything that a busy machine does to speed.</p>
				<p>The openings are six moves long and were drawn at random, without mirror images and without openings that earlier tests had used. {!two && "An earlier pilot of 32 games is not counted. "}Both players were frozen, and nobody tuned them during the match. Another program then replayed all the games and checked every move and result.</p>
			</section>
			<section className="z-panel">
				<h2>Take it all with you</h2>
				<p>{[...FILES, ...(two ? [["controls.csv", "Same-opening comparison"]] : [])].map(([file, name], i) => <span key={file}>{i > 0 && ", "}<a href={files + file} download={(two ? "championship-2-" : "championship-") + file}>{name}</a></span>)}.</p>
				{two ? <p><a href="/zero/iii/zero-iii.wasm" download="zero-iii.wasm">Zero III</a> is one WebAssembly program with all three of them. It is the build for browsers, and it chose the same move as the program that played on every position they were compared on. The network is <a href={NETWORK}>at ARENA Education</a>.</p>
					: <p>The players: <a href="/zero/players/guided.txt" download="zero-guided.txt">Zero Guided</a> and <a href="/zero/players/direct.txt" download="zero-direct.txt">Zero Direct</a>, the same files that played. The network is <a href={NETWORK}>at ARENA Education</a>.</p>}
				<p>Zero&apos;s files and these records are under the <a href="/zero/LICENSE.txt">Apache License 2.0</a>. ARENA&apos;s network is not among them and has its own terms.</p>
				<p className="z-note">In the timed files a row is the milliseconds, the game, the columns from 0, ARENA&apos;s points in halves, and then simulations and microseconds for each move after the opening. ARENA moves first in even games. The games without search are in one row: totals, ARENA&apos;s points for each game, then the games.</p>
			</section>
			<p className="z-note">Now try {player} Guided <Link href="/zero/connect-four">yourself</Link>, or let it look further in the <Link href="/zero/arena">Arena</Link>. Games in your browser are never added to this page. Five clocks and one match without search were declared, and all of them are shown.</p>
		</main>
	);
}
