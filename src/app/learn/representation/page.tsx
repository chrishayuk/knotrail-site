import type { Metadata } from "next";
import Link from "next/link";
import Lab from "./Lab";
import "./representation.css";

export const metadata: Metadata = {
	title: "How a learner found its own coordinates",
	description:
		"Explore 13 learned conditions for four in a row. Change coordinates, remove an observation and inspect the evidence.",
	alternates: { canonical: "/learn/representation" },
};

export default function Representation() {
	return (
		<main className="representation voice-system">
			<header className="hause-grid">
				<div className="col-span-12">
					<nav>
						<Link href="/learn">← Knotrail Learn</Link> <span>Interactive study / Representation</span>
					</nav>
					<h1 className="voice-editorial">Where does a pattern begin?</h1>
					<p>
						A learner saw pieces at fixed addresses. It learned to count from the place a piece would
						land. Follow one move through both views.
					</p>
				</div>
			</header>
			<Lab />
			<article className="hause-grid">
				<div className="col-span-12 lg:col-span-5">
					<h2 className="voice-editorial">
						Same board.
						<br />
						Different questions.
					</h2>
					<p>
						Each training example contained occupied squares, a proposed column and the eventual
						outcome. The learner could read, add, subtract, multiply and count matches. It tried 169
						ways to describe a square and compared short combinations of observations.
					</p>
					<p>
						The first search multiplied the row by the column height. It missed some wins. A larger
						review of eight finalists found subtraction on both axes. A separate checker required each
						accepted condition to guarantee four in a row on all three board sizes.
					</p>
				</div>
				<div className="col-span-12 lg:col-span-6 lg:col-start-7">
					<table>
						<caption>Guaranteed victories in generated endgames</caption>
						<thead>
							<tr>
								<th>Method</th>
								<th>
									Original
									<br />
									of 2,048
								</th>
								<th>
									Replication
									<br />
									of 6,144
								</th>
							</tr>
						</thead>
						<tbody>
							{[
								["Incumbent", 1436, 4276],
								["Scrambled", 1436, 4276],
								["Absolute", 1506, 4479],
								["First search", 1531, 4595],
								["Larger review", 1703, 5081],
								["Hand rule", 1703, 5081],
							].map(([k, a, b]) => (
								<tr key={k}>
									<th scope="row">{k}</th>
									<td>{a.toLocaleString("en-US")}</td>
									<td>{b.toLocaleString("en-US")}</td>
								</tr>
							))}
						</tbody>
					</table>
					<p>
						Each board had six empty squares. After the first move our side followed a fixed
						centre-first order. A victory had to survive every legal reply. These counts apply to that
						continuation.
					</p>
					<p>
						The scrambled layout had no certificate across board sizes, so it kept the incumbent. Five
						raw conditions still matched 93 winning moves in the replication, counting overlaps. That
						sample alone cannot prove they always work.
					</p>
					<p>
						The original larger search was exploratory. Three fresh runs each had a predeclared limit of
						100 million probes. All three found the same 13 patterns and matched the hand rule move for
						move. Supplying the coordinates took far fewer probes.
					</p>
				</div>
			</article>
		</main>
	);
}
