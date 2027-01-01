"use client";
import { useState } from "react";
import Link from "next/link";
import results from "../../../../public/othello/v1/data/benchmarks.json";
import { More } from "../More";

const labels:Record<string,string> = {value:"Zero Direct",direct0:"Zero Direct, first run",guided:"Zero Guided",leaf:"Zero, judgement only",champion:"Zero Champion",consensus:"Three Zeros, one vote each",graph:"Zero V",persistence:"Zero Persistence"};
const order = Object.keys(labels);
const format=(value:number)=>value.toFixed(2)+"%";
const panels=[
	["core","300","Ordinary search, 300 simulations"],["core","random","Random"],["core","30","Ordinary search, 30 simulations"],["core","100","Ordinary search, 100 simulations"],["core","ab","Alpha-beta search"],
	["deep","1000","Ordinary search, 1,000 simulations"],["deep","3000","Ordinary search, 3,000 simulations"],["deep","10000","Ordinary search, 10,000 simulations"],
	["external","edax1","Edax level 1"],["external","edax3","Edax level 3"],["external","net","Independent neural player"],
	["standard","100","Ordinary search, 100 simulations, standard opening"],["repeat","30","Ordinary search, 30 simulations, persistence study"],["course","100","Ordinary search, 100 simulations, graph study"],
];
const setup:Record<string,string>={
	core:"Paired midgame positions, split between random and search-shaped play. Each player takes both colours.",
	deep:"Smaller subsets of the midgame panel. Even a few games can move these estimates substantially.",
	external:"External research opponents on twelve opening pairs. The neural player uses its learned policy without search. Edax played without a book. Both are recorded opponents only.",
	standard:"The same initial board and eight paired seeds. Repeating one starting board limits what we can learn about other positions.",
	repeat:"A separate persistence study, fit 0. Other opponents and other starts, so it cannot be ranked against the main pilot.",
	course:"A separate graph-learning study, fit 0. Other openings, so it cannot be ranked against the main pilot.",
};
export function Results(){
	const [panel,pick]=useState(0), [family,opponent]=panels[panel];
	const rows=results.matches.filter(m=>m.format===family && m.opponent===opponent).sort((a,b)=>order.indexOf(a.player)-order.indexOf(b.player));
	return <>
		<div className="z-play">
			<div>
				<p className="z-ordinal">Recorded experiment · pilot</p>
				<h2>What does search add?</h2>
				<p>Against ordinary search with 300 simulations a move, Zero scored 51.17% of the points without looking ahead at all. Zero Champion adds 100 simulations of its own, guided by what that player learned, and scored 64.84%.</p>
				<label className="z-field">Choose a comparison
					<select value={panel} onChange={e=>pick(+e.target.value)}>{panels.map(([, ,name],i)=><option key={name} value={i}>{name}</option>)}</select>
				</label>
				<p>{setup[family]}</p>
				<p className="z-note">A win earns one point, a draw earns half. The line halfway across each bar marks 50%. The labels give Zero’s simulation count. Time per move varies.</p>
			</div>
			<div className="z-panel" aria-live="polite">
				<h2>Against {panels[panel][2].replace(/^Ordinary/,"ordinary")}</h2>
				<p className="z-note">{rows[0].games.toLocaleString("en-GB")} games per player</p>
				{rows.map(v=><div key={v.player} className="ot-bar">
					<div className="ot-update"><span>{labels[v.player]} · {v.simulations?v.simulations+" simulations":"no search"}</span><b>{format(v.pct)}</b></div>
					<div><i style={{width:v.pct+"%",backgroundColor:v.simulations?"var(--z-amber)":"#74d6b4"}}/></div>
				</div>)}
			</div>
		</div>
		<More title="Wins, draws, losses and uncertainty">
			<div className="ot-scroll">
				<table><thead><tr><th>Player</th><th>Wins</th><th>Draws</th><th>Losses</th><th>Score</th><th>95% interval</th></tr></thead>
					<tbody>{rows.map(r=><tr key={r.player}><th>{labels[r.player]}</th><td>{r.wins}</td><td>{r.draws}</td><td>{r.losses}</td><td>{format(r.pct)}</td><td>{format(r.low)} – {format(r.high)}</td></tr>)}</tbody>
				</table>
			</div>
			<p>Each opening or seed contributes one score averaged across colours. With at least 24 pairs and nonzero variation we use the mean ±1.96 standard errors. Otherwise we use a two-sided Hoeffding bound. The interval describes these fixed players under this sampling plan.</p>
		</More>
		<More title="How were the players chosen?">
			<p>Zero Direct was trained three times. The one that scored highest in an earlier test is the reference, called Zero Direct here (VALUE in the data). Guided and Champion are built on another run, the first, so that run is the fair comparison for them (Direct 0 in the data). Three Zeros is all three voting.</p>
			<p>The search variants use one of three combinations. Guided uses the first run’s suggestion to choose where to start looking. Judgement only blends a learned score with random playouts. Champion uses both. Each runs 100 simulations here.</p>
			<p>More search helped in some comparisons. Edax remained stronger in the small external pilots. These data do not give a human rating or a ranking across opening sets.</p>
		</More>
		<section className="z-wide-section">
			<p className="z-ordinal">A separate question</p>
			<h2>When did search change a decision?</h2>
			<p className="z-lede">Across 1,024 positions with six empty squares, search corrected 106 of Zero’s mistakes. It kept all 903 of the moves that were already right.</p>
			<More title="See all five endgame results">
				<div className="ot-scroll"><table><thead><tr><th>Player</th><th>Optimal</th><th>Accuracy</th><th>Fixed</th><th>Spoiled</th><th>Paired 95% change (pp)</th></tr></thead>
					<tbody>{results.endgames.map(r=><tr key={r.player}><th>{labels[r.player]}</th><td>{r.correct}/{r.n}</td><td>{format(r.pct)}</td>
						{r.player==="direct0"?<td colSpan={3}>Reference</td>:<><td>{r.fixed}</td><td>{r.spoiled}</td><td>{r.delta_low} to {r.delta_high}</td></>}</tr>)}</tbody></table></div>
				<p>Independent exhaustive evaluation accepted any move that preserves the best win, draw or loss available. Every change is relative to Zero Direct, first run. The sentence above compares it with Zero Guided. One optimal move cannot guarantee that a player converts the opportunity later.</p>
			</More>
			<div className="z-row"><a href="/othello/v1/data/benchmarks.json" download>Get all pilot results</a>
				<Link href="/zero/othello/arena">Set up a match</Link></div>
		</section>
	</>;
}
