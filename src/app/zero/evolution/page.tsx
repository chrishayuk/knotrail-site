import type { Metadata } from "next";
import { Evolution } from "@/components/zero/Evolution";

export const metadata: Metadata = { title: "Evolution: Watch Zero Learn", description: "A hundred generations of an AI that learns by playing itself. Drag the slider and watch it acquire a winning strategy, forget it and recover it.", alternates: { canonical: "/zero/evolution" } };
export default function Page() {
	return (
		<main className="z-page">
			<header><h1>It learned this. Then it forgot.</h1><p className="z-lede">Drag through a hundred generations of one early Zero. Your browser checks whether each one can still force this win.</p></header>
			<Evolution />
		</main>
	);
}
