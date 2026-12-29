import type { Metadata } from "next";
import { Edition } from "@/components/zero/Edition";
import { match } from "@/data/zero/editions";

const main = match("i", "1000");
export const metadata: Metadata = { title: "Championship I: The First Match Against a Neural Network", description: `At one second of processor time a move, the original Knotrail Zero won ${main.wins}, drew ${main.draws} and lost ${main.losses} against an independently trained AlphaZero-style network. Replay every game.`, alternates: { canonical: "/zero/championship/i" } };
export default function Page() {
	return <Edition id="i" />;
}
