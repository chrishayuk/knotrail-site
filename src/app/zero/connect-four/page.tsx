import type { Metadata } from "next";
import { Play } from "@/components/zero/Play";

export const metadata: Metadata = { title: "Play Connect Four Against Zero", description: "Play Connect Four against an AI with no neural network. Choose a generation, then step back through the game to see how it decided.", alternates: { canonical: "/zero/connect-four" } };
export default function Page() {
	return (
		<main className="z-page">
			<header><h1>Play against Zero</h1><p className="z-lede">Opponents are ordered by what they have learned. Connect four of your stones in a row, in any direction, before it does.</p></header>
			<Play />
		</main>
	);
}
