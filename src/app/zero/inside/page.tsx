import type { Metadata } from "next";
import Link from "next/link";
import { CellRule } from "@/components/zero/CellRule";
import { More } from "@/components/zero/More";
import { Inside } from "@/components/zero/Inside";
import { TacticGraph } from "@/components/zero/TacticGraph";

export const metadata: Metadata = { title: "Inside Zero: Remove a Computation", description: "Take apart a decision of an AI with no neural network. See which learned computations fired, remove one, and check whether it can still force the win.", alternates: { canonical: "/zero/inside" } };
export default function Page() {
	return (
		<main className="z-page">
			<header><h1>Take a thought out</h1><p className="z-lede">Zero built this tactic from patterns that it had found. Both are stored in Knotrail here, so you can take out a pattern and see what else falls.</p></header>
			<section id="tactic"><TacticGraph /></section>
			<section id="patterns" className="z-story-part"><h2>Knowledge that helps here can hurt there</h2><p className="z-lede">The original Zero plays by a sum of learned patterns. In this research player, removing number 176 destroyed 18 guaranteed wins and restored three.</p>
			<Inside /></section>
			<More title="More about this experiment"><p>Many other computations behaved the same way.</p><p>A learned rule for when to use it repaired every one of these 21 positions. On fresh positions the same rule lost four wins and gained none. That problem is open.</p><p className="z-note">The player is a research checkpoint, seed 101 at step 100, and not the one that plays in the championship. &quot;Your own position&quot; uses the original Zero Direct.</p></More>
			<More title="Try the tactic on a position of your own"><CellRule free /><p className="z-note"><Link href="/zero/discovery">Where the tactic came from</Link>. Zero III&apos;s other scores are tables that its program does not report, so they are not shown.</p></More>
		<p className="z-note">Switching off a tactic tests one decision. The native rematch measures the complete Guided player against a plain-search control. Those answer different questions. <Link href="/zero/championship">Explore Championship III</Link></p>
		</main>
	);
}