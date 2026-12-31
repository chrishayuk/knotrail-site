import type { Metadata } from "next";
import Link from "next/link";
import { Championship } from "@/components/zero/Championship";

/** For anybody who wants to guess first, for a room, and for filming. A page of its own, so that no result is ever drawn while it loads. */
export const metadata: Metadata = { title: "Championship II, Without the Result", description: "Championship games between Knotrail Zero and a neural network, with the scores hidden until you ask.", robots: { index: false } };
export default function Page() {
	return (
		<main className="z-page">
			<header><h1>Zero III against ARENA</h1><p className="z-lede">Recorded games, replayed at the pace they were played. Watch a few, guess who came out ahead, and then reveal the score, one clock at a time.</p></header>
			<Championship edition="ii" present />
			<p className="z-note">This is the second championship. <Link href="/zero/championship/i/present">The first</Link> can be watched the same way. ARENA is a neural network trained by others in the style of AlphaZero. It is not DeepMind&apos;s. <Link href="/zero/championship/ii">The full championship page</Link> gives everything away.</p>
		</main>
	);
}
