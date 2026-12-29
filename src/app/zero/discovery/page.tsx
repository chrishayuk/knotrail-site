import type { Metadata } from "next";
import Link from "next/link";
import { Discovery } from "@/components/zero/Discovery";

export const metadata: Metadata = {
	title: "Discovery · From patterns to play",
	description: "Explore the shapes Zero learned, count the playable finishes and try all seven defences.",
	alternates: { canonical: "/zero/discovery" },
};

export default function Page() {
	return (
		<main className="z-page">
			<Discovery />
			<p className="z-note"><a href="/zero/iii/discovery.html">Open the experiment on its own</a> · <Link href="/zero/research">Research notes</Link> · <Link href="/zero/championship">Championship II</Link></p>
		</main>
	);
}
