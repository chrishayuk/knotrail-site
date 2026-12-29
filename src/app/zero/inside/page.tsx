import type { Metadata } from "next";
import Link from "next/link";
import { CellRule } from "@/components/zero/CellRule";
import { Inside } from "@/components/zero/Inside";

export const metadata: Metadata = { title: "Inside Zero: Remove a Computation", description: "Take apart a decision of an AI with no neural network. See which learned computations fired, remove one, and check whether it can still force the win.", alternates: { canonical: "/zero/inside" } };
export default function Page() {
	return (
		<main className="z-page">
			<header><h1>Remove a computation</h1><p className="z-lede">Zero without search is a list of learned patterns with a weight each. A column scores the sum of the patterns that fit there. Take one out and see what it was for. Zero III also has a computation that it built from its own discoveries, and <a href="#cells">that one can be left out too</a>.</p></header>
			<Inside />
			<section className="z-panel"><h2>What this experiment showed</h2><p>Computation 176 was not simply good or bad. In the player of this study, removing it destroyed 18 guaranteed wins and restored three. Many others behaved the same way, so knowledge that helps in one place gets in the way in another.</p><p>A learned rule for when to use it repaired every one of these 21 positions. On fresh positions the same rule lost four wins and gained none. That problem is open.</p><p className="z-note">The player is a research checkpoint, seed 101 at step 100, and not the one that plays in the championship. &quot;Your own position&quot; uses the original Zero Direct.</p></section>
			<section id="cells" className="z-story-part"><h2>A computation built from discoveries</h2><p className="z-lede">Zero III Direct prefers a move that leaves two different cells to finish in. It built that from the three shapes it had found. Here it is, on a position of the experiment or any of your own, with the player that has it and the player that does not.</p><CellRule free /><p className="z-note">Zero III&apos;s other scores are tables, and its program does not report them, so they are not shown here. Where the three shapes came from is on the <Link href="/zero/discovery">discovery page</Link>, with <Link href="/zero/discovery#beat">the evidence that the computation helps</Link>.</p></section>
		</main>
	);
}
