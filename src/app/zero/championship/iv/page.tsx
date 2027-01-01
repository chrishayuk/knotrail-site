import type { Metadata } from "next";
import Link from "next/link";
import { Instinct } from "@/components/zero/Instinct";
import { More } from "@/components/zero/More";
import data from "@/data/zero/championship4.json";
import { SOURCE } from "@/data/zero/source";

const pct = (v: number) => v.toFixed(2) + "%", n = (v: number) => v.toLocaleString("en-GB");
const [main, checked, before] = data.official, [again, , rivals] = data.repeat, FILES = "/zero/championship-iv/";
export const metadata: Metadata = { title: "Championship IV: Without Search", description: `Neither side may look ahead. Zero, with no neural network, scored ${pct(main.score[0])} against a neural network over ${n(main.games)} games. Replay every one.`, alternates: { canonical: "/zero/championship/iv" } };
function Table({ rows, names }: { rows: typeof data.official; names: [string, string] }) {
	return <div className="z-scroll"><table className="z-table"><thead><tr><th scope="col">{names[0]}</th><th scope="col">{names[1]}</th><th scope="col">Games</th><th scope="col">Won, drew, lost</th><th scope="col">Score</th><th scope="col">95% range</th></tr></thead><tbody>{rows.map((r) => <tr key={r.a + r.b}><td>{r.a}</td><td>{r.b}</td><td>{n(r.games)}</td><td>{r.wdl.map(n).join(", ")}</td><td>{pct(r.score[0])}</td><td>{r.score[1].toFixed(2)} to {r.score[2].toFixed(2)}</td></tr>)}</tbody></table></div>;
}
export default function Page() {
	return (
		<main className="z-page">
			<header><p className="rm-kicker">Championship IV</p><h1>Without search</h1><p className="z-lede">In the first championship Zero got 23.83% when neither side could look ahead. A new Zero, which learned only by playing itself, has now scored <strong>{pct(main.score[0])}</strong> against the same network. One look at the board each, and no neural network in Zero.</p></header>
			<Instinct />
			<p className="z-claim">Zero won {n(main.wdl[0])} games, drew {n(main.wdl[1])} and lost {n(main.wdl[2])}. The 95% range is {pct(main.score[1])} to {pct(main.score[2])}. The rules and the openings were fixed before the match, and it was played once.</p>
			<section className="z-wide-section">
				<h2>Then everybody played everybody</h2>
				<p className="z-lede">The new Zero, two earlier ones and the network, on 1,024 other openings. The new Zero beat all three.</p>
				<div className="z-scroll"><table className="z-table"><thead><tr><th scope="col">Player</th><th scope="col">Mean score over three opponents</th></tr></thead><tbody>{data.standings.map(([who, v]) => <tr key={who}><td>{who}</td><td>{pct(v as number)}</td></tr>)}</tbody></table></div>
				<More title="All six pairings"><Table rows={data.field} names={["Player", "Against"]} /><p className="z-note">The score is that of the player in the first column. A win counts one and a draw a half.</p></More>
			</section>
			<section className="z-wide-section">
				<h2>Then we trained it again</h2>
				<p className="z-lede">Was it luck? One command trained a second Zero from the rules, from a new random start. On 2,048 other openings it scored <strong>{pct(again.score[0])}</strong> against the same network, with a 95% range of {again.score[1].toFixed(2)} to {again.score[2].toFixed(2)}. The two Zeros could not be told apart: {pct(rivals.score[0])} when they met.</p>
				<More title="All three tests of the second Zero"><Table rows={data.repeat} names={["Player", "Against"]} /><p className="z-note">This player and its openings were fixed before its first game against the network, and it was played once. It is one repeat, so it does not say how often the training works.</p></More>
			</section>
			<section className="z-wide-section">
				<More title="What is this player?">
					<p>{n(data.patterns)} patterns. Each asks a few questions about the board near a move, such as whether a shape would be completed there, and each has a vote. The move with the highest sum is played. Nobody gave it a check for a win or a block. It found the winning shapes in its own random games.</p>
					<p>It is still machine learning, with weighted sums. It has no neural network, no table of scores and no search. Knotrail holds every pattern, what each one grew from, and the generations. Ordinary Rust reads them and adds up the votes.</p>
					<p>It isn&apos;t Zero III, which played the earlier championships here, and you can&apos;t play it on this site yet.</p>
				</More>
				<More title="How did it learn?">
					<p>Two runs of Zero started from nothing. Each played itself, learned from its own search, and grew patterns. Then each practised without search for millions of games, where only the result taught it. The two were joined into one player, which practised again.</p>
					<p>So it is two runs joined, with the long practice and the joining started by hand. It isn&apos;t one unbroken loop. The second Zero is two loops joined too, but there one command did every step, in 3 hours and 12 minutes on one Mac. Before its long practice, the first of them scored {pct(before.score[0])} on the same openings.</p>
				</More>
				<More title="What this shows, and what it does not">
					<p>The opponent is <a href="https://huggingface.co/arena-education/2.5-alphazero-connect4-weights">ARENA Education&apos;s published network</a>, trained in the style of AlphaZero. DeepMind&apos;s AlphaZero never played.</p>
					<p>It is a narrow win, against one network. Two Zeros have done it. It says nothing about play with search, which is what <Link href="/zero/championship">Championship III</Link> measured with another player.</p>
					<p>Many players were tried against this network on other openings before one was chosen. None of those games taught Zero anything, but they decided which player went on. That is why the match had openings of its own. 28 of the 2,048 were met in later development games. Without them the score is 53.95%, with a range of 52.83 to 55.07.</p>
					<p>Does the network lose only by overlooking a win or a block? We gave it a check for both, which Zero does not have. Zero still scored {pct(checked.score[0])}, with a range of {checked.score[1].toFixed(2)} to {checked.score[2].toFixed(2)}.</p>
				</More>
				<More title="The numbers, and every game">
					<Table rows={data.official} names={["Player", "Against"]} />
					<p>{[["protocol-official.md", "The rules of the match"], ["openings-official.txt", "Its openings"], ["games-official.txt", "Its games"], ["scores-official.csv", "Its scores"], ["protocol-field.md", "The rules of the championship"], ["openings-field.txt", "Its openings"], ["scores-field.csv", "Its scores"], ["protocol-repeat.md", "The rules of the repeat"], ["openings-repeat.txt", "Its openings"], ["games-repeat.txt", "Its games"], ["scores-repeat.csv", "Its scores"]].map(([file, name], i) => <span key={file}>{i > 0 && ", "}<a href={FILES + file} download={"championship-4-" + file}>{name}</a></span>)}.</p>
					<p className="z-note">A row of the games is 0 if Zero moves first after the opening, or 1. Then 1, 0 or -1 for a win, a draw or a loss of Zero, and the columns from 0. An independent program replayed all the games.{SOURCE && <> <a href={`${SOURCE}/tree/main/results/general`}>The players and the commands that check their games</a> are in the source.</>}</p>
				</More>
			</section>
		</main>
	);
}
