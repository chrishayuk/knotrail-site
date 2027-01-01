import type { Metadata } from "next";
import Link from "next/link";
import { More } from "@/components/zero/More";
import { SOURCE } from "@/data/zero/source";
import { CHAPTERS, KINDS, PARTS, STUDIES } from "@/data/zero/studies";

export const metadata: Metadata = { title: "Research: Experiments, Results and Methodology", description: "What Knotrail Zero set out to test, what worked, what failed and how it was measured. An AI that learns by self-play with no neural network.", alternates: { canonical: "/zero/research" } };
export default function Page() {
	return (
		<main className="z-page">
			<header><h1>What was tried, and what happened</h1><p className="z-lede">Knotrail Zero is an experiment that began in December 2026. Three chapters, with what failed as well as what worked. The objections have <Link href="/zero/doubts">a page of their own</Link>.</p></header>
			<section className="z-panel"><h2>Championship IV · Without search</h2>
				<p>A new learner started from the rules and its own games. Long practice without search helped it most, where only the result taught it. Learning to copy its own search more closely did not help against the network. Two such players joined into one scored 53.98% against ARENA over 4,096 games with no search on either side, with a 95% range of 52.87% to 55.09%. A second player, trained from a new start with one command, scored 53.93%. <Link href="/zero/championship/iv">The match, the limits and every game</Link>.</p>
			</section>
			<section className="z-panel"><h2>Championship III · The native rematch</h2>
				<p>We kept the competitive Foundation 1 player fixed, accelerated ARENA and tested ordinary search on the same openings. At the registered one-second clock, Guided’s advantage over plain UCT was 9.23 points. The 95% paired interval was 6.37 to 12.09 points. At 100 ms Guided lost to ARENA.</p>
				<p>Two independent referees checked the moves and endings. Each comparison uses both colours on each of 512 starts. The measured advantage belongs to the complete player. <Link href="/zero/championship">Inspect the clocks, method and control</Link>.</p>
			</section>
			<ol className="z-parts">{PARTS.map((p) => <li key={p.name}>
				<div><small>{p.name}</small><h2>{p.title}</h2><p>{p.text}</p><Link className="z-button" href={p.link[0]}>{p.link[1]}</Link></div>
				<p className="z-finding"><b>{p.result}</b><span>{p.meaning}</span></p>
				<More title={`The ${p.studies?.length ?? CHAPTERS.length} experiments`}>
					{p.studies ? <ul className="z-studies">{p.studies.map((i) => <li key={i}><h3>{STUDIES[i][0]}</h3><p>{STUDIES[i][1]}</p></li>)}</ul> : <>
						<dl className="z-kinds">{Object.entries(KINDS).map(([id, [name, about]]) => <div key={id} data-kind={id}><dt>{name}</dt><dd>{about}</dd></div>)}</dl>
						<ol className="z-chapters">{CHAPTERS.map((c, i) => <li key={c.title}><h3>{i + 1}. {c.title}</h3><div>{c.text.map((t) => <p key={t}>{t}</p>)}
							<dl className="z-results">{c.results.map(([kind, what, result]) => <div key={what} data-kind={kind}><dt><small>{KINDS[kind][0]}</small>{what}</dt><dd>{result}</dd></div>)}</dl>
							<p className="z-dim">{c.open}</p>{c.link && <p><Link href={c.link[0]}>{c.link[1]}</Link></p>}</div></li>)}</ol>
					</>}
				</More>
			</li>)}</ol>
			<section>
				<h2 className="z-era">For anybody who wants to check</h2>
				<More title="How Zero works"><div className="z-prose">
					<p>A pattern is a few cells and what may be on each: its own stone, the opponent&apos;s, nothing, or the edge of the board. Each pattern has a weight. One set of patterns scores a position. Another scores a move. Both are sums, and both are stored as graphs of small operations that Knotrail can run.</p>
					<p>In each generation Zero plays itself, with a tree search to help it. The learner proposes new patterns, fits the weights to what the searches preferred and who won, and keeps what helps on games it did not learn from.</p>
					<p>Learning weights for patterns, tree search and self-play are all older than this project. A weighted sum of patterns is also, mathematically, a single layer. What is new here is to keep every version of it as a graph that can be opened, cut and run again.</p>
				</div></More>
				<More title="How it was measured, and the limits of that"><div className="z-prose">
					<p><strong>Games come in pairs.</strong> Each opening is played twice, once with each player first. Ranges describe the variation between openings, for one frozen player.</p>
					<p><strong>A guarantee is a proof.</strong> The player without search has to win against every legal reply, to the end. One defence that holds is enough to refuse it. Your browser runs the same check.</p>
					<p><strong>The solver is a referee.</strong> No player that you can play here was taught by it. No solved position, human game or tactical label was used in training them. The diagnostics with a perfect teacher are marked, and stay out of every match.</p>
					<p><strong>The players were chosen.</strong> The strongest were picked from many. Read their scores as what was possible, and the results over several training runs as what is usual.</p>
				</div></More>
				<More title="Download a player"><div className="z-prose">
					<p>Each player is a text file. A line is one pattern: a weight, the generation it was learned in, and its cells. The first two numbers of a cell are rows up and columns right. The third says what may be there: 1 empty, 2 its own stone, 4 the opponent&apos;s, 8 off the board, added together.</p>
					<p><a href="/zero/players/direct.txt" download="zero-direct.txt">Zero Direct</a> (32 KB), <a href="/zero/players/guided.txt" download="zero-guided.txt">Zero Guided</a> (48 KB), <a href="/zero/players/champion.txt" download="zero-champion.txt">Zero Champion</a> (58 KB)</p>
					<p>They are the same files that the <Link href="/zero/arena">Arena</Link> plays with. <a href="/zero/iii/zero-iii.wasm" download="zero-iii.wasm">Zero III</a> (537 KB) is one WebAssembly program with its three players inside. It takes a line of moves and a number of simulations, and answers with a column.</p>
					<p>You may use, change and share them, also in commercial work, under the <a href="/zero/LICENSE.txt">Apache License 2.0</a>. It covers every file published here: the players, the two small networks, the compiled engines, and the records of the championships and the discovery. The <a href="/zero/NOTICE.txt">notice</a> says what else the engine contains. {SOURCE ? <><a href={SOURCE}>The source code</a> is under the same licence.</> : "The source code of Zero is not published."}</p>
					<p>All hundred generations of one early Zero are here too: <Link href="/zero/evolution">see them learn and forget</Link>, or open one as a file, such as <a href="/zero/generations/39.txt">generation 39</a>.</p>
				</div></More>
			</section>
		</main>
	);
}