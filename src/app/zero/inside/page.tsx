import type { Metadata } from "next";
import Link from "next/link";
import { CellRule } from "@/components/zero/CellRule";
import { More } from "@/components/zero/More";
import { Inside } from "@/components/zero/Inside";

export const metadata: Metadata = { title: "Inside Zero: Remove a Computation", description: "Take apart a decision of an AI with no neural network. See which learned computations fired, remove one, and check whether it can still force the win.", alternates: { canonical: "/zero/inside" } };
export default function Page() {
	return (
		<main className="z-page">
			<header><h1>Remove a computation</h1><p className="z-lede">Zero without search is a sum of learned patterns. Take one out and see what it was for. You can also switch off <a href="#cells">the trap that Zero III learned</a>.</p></header>
			<Inside />
			<section className="z-panel"><h2>Knowledge that helps here can hurt there</h2><p>In the player of this study, removing computation 176 destroyed 18 guaranteed wins and restored three.</p></section>
			<More title="More about this experiment"><p>Many other computations behaved the same way.</p><p>A learned rule for when to use it repaired every one of these 21 positions. On fresh positions the same rule lost four wins and gained none. That problem is open.</p><p className="z-note">The player is a research checkpoint, seed 101 at step 100, and not the one that plays in the championship. &quot;Your own position&quot; uses the original Zero Direct.</p></More>
			<section id="cells" className="z-story-part"><h2>A computation built from discoveries</h2><p className="z-lede">Zero III looks for a move that leaves two ways to win. Try it with and without, on a position of the experiment or your own.</p><CellRule free /><p className="z-note"><Link href="/zero/discovery">Where the trap came from</Link>. Zero III&apos;s other scores are tables that its program does not report, so they are not shown.</p></section>
		</main>
	);
}