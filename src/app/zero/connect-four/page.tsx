import Link from "next/link";
import type { Metadata } from "next";
import { Play } from "@/components/zero/Play";

export const metadata: Metadata = { title: "Play Connect Four Against Zero", description: "Play Connect Four against an AI with no neural network. Choose an opponent, then step back through the game to see how it decided.", alternates: { canonical: "/zero/connect-four" } };
export default function Page() {
	return (
		<main className="z-page">
			<header><h1>Play against Zero</h1><p className="z-lede">Start with Zero III Direct: it never looks ahead, so every move is instinct. Connect four of your stones in a row, in any direction, before it does.</p></header>
			<Play />
		<p className="z-note">Choose Zero III Guided to play against the player used in the rematch. Here it has a simulation budget. The native competition used a CPU clock. <Link href="/zero/championship">Explore Championship III</Link></p>
		</main>
	);
}
