import type { Metadata } from "next";
import { Inside } from "@/components/zero/Inside";

export const metadata: Metadata = { title: "Inside Zero: Remove a Computation", description: "Take apart a decision of an AI with no neural network. See which learned computations fired, remove one, and check whether it can still force the win.", alternates: { canonical: "/zero/inside" } };
export default function Page() {
	return (
		<main className="z-page">
			<header><h1>Remove a computation</h1><p className="z-lede">Zero without search is a list of learned patterns with a weight each. A column scores the sum of the patterns that fit there. Take one out and see what it was for.</p></header>
			<Inside />
			<section className="z-panel"><h2>What this experiment showed</h2><p>Computation 176 was not simply good or bad. In the player of this study, removing it destroyed 18 guaranteed wins and restored three. Many others behaved the same way, so knowledge that helps in one place gets in the way in another.</p><p>A learned rule for when to use it repaired every one of these 21 positions. On fresh positions the same rule lost four wins and gained none. That problem is open.</p><p className="z-note">The player is a research checkpoint, seed 101 at step 100, and not the one that plays in the championship. &quot;Your own position&quot; uses Zero Direct.</p></section>
		</main>
	);
}
