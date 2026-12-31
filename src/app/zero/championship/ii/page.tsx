import type { Metadata } from "next";
import { Edition } from "@/components/zero/Edition";
import { match } from "@/data/zero/editions";

const main = match("ii", "1000");
export const metadata: Metadata = { title: "Championship II: Zero III Against a Neural Network", description: `At one second of processor time a move, Zero III won ${main.wins}, drew ${main.draws} and lost ${main.losses} against an independently trained AlphaZero-style network. Replay every game.`, alternates: { canonical: "/zero/championship/ii" } };
export default function Page() {
	return <Edition id="ii" />;
}
