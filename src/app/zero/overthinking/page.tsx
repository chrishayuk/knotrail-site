import type { Metadata } from "next";
import Link from "next/link";
import { Overthinking } from "@/components/zero/Overthinking";

export const metadata: Metadata = {
	title: "Can an AI overthink?",
	description: "Replay 10,000 simulations of one Connect Four decision. See when Zero abandons the only winning move and when it comes back.",
	alternates: { canonical: "/zero/overthinking" },
};

const phases = [
	["Opening · 0–11", 1839, 64, 53],
	["Midgame · 12–25", 2800, 99, 27],
	["Endgame · 26–41", 2066, 46, 2],
	["All positions", 6705, 209, 82],
] as const;

export default function Page() {
	return (
		<main className="z-page">
			<header>
				<h1>Can an AI overthink?</h1>
				<p className="z-lede">Three stones are down. Only the centre keeps a forced win for gold. Move the slider to see what Zero III Guided would play if you stopped its search at that moment.</p>
			</header>
			<Overthinking />
			<section className="z-panel">
				<h2>Two changes of mind</h2>
				<div className="z-columns">
					<div><h3>100 simulations</h3><p>Zero prefers column 4. It has followed that move 54 times, compared with 12 visits to column 3. The first simulation only sets up the search.</p></div>
					<div><h3>282 simulations</h3><p>Columns 3 and 4 each have 106 visits. Zero breaks ties using its average reward estimate. Column 3 gets −0.173 against −0.284 for the centre, so the losing move wins the tie.</p></div>
					<div><h3>8,338 simulations</h3><p>The centre overtakes column 3 by a single visit, 3,335 to 3,334. The visit count takes priority even though the average reward estimate still favours column 3.</p></div>
				</div>
				<p className="z-note">The chart compares visits to columns 3 and 4. Each visit represents a simulation that started with that move. The dashed lines mark the switches. Playback slows at the ties. An independent solver supplies the verdicts after the search. Winning and losing assume perfect play from then on.</p>
			</section>
			<section className="z-panel">
				<h2>How often does more search hurt?</h2>
				<p>On 6,705 boards where the move could change the outcome, raising the budget from 100 to 1,000 simulations corrected 209 decisions and spoiled 82. Of the 82, 53 came in the opening.</p>
				<div className="z-scroll"><table className="z-table">
					<thead><tr><th scope="col">Stones on board</th><th scope="col">Positions</th><th scope="col">Corrected</th><th scope="col">Spoiled</th><th scope="col">Net</th></tr></thead>
					<tbody>{phases.map(([phase, total, fixed, lost]) => <tr key={phase}>
						<th scope="row">{phase}</th><td>{total.toLocaleString("en-GB")}</td><td>{fixed}</td><td>{lost}</td><td>+{fixed - lost}</td>
					</tr>)}</tbody>
				</table></div>
				<p className="z-note">A move counts as correct if it preserves the best available result with perfect play. This example was selected because it changed twice. The table describes the solver benchmark, so these frequencies may differ in match play.</p>
				<p>Try the <Link href="/zero/discovery">discovery experiment</Link> or watch <Link href="/zero/championship">Championship II</Link>.</p>
			</section>
		</main>
	);
}
