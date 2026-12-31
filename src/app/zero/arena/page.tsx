import type { Metadata } from "next";
import Link from "next/link";
import { Arena } from "@/components/zero/Arena";

export const metadata: Metadata = { title: "The Arena", description: "Choose two AI players, set their thinking time, and watch them play Connect Four live in your browser.", alternates: { canonical: "/zero/arena" } };
export default function Page() {
	return (
		<main className="z-page">
			<header><h1>The Arena</h1><p className="z-lede">Two players, one budget. Set the new Zero against the old one, against a network, or against plain search.</p></header>
			<Arena />
			<section className="z-panel"><h2>This is a live demonstration, not the championship</h2><p>The times shown here are your browser&apos;s, both players share one computer, and the network runs in plain Rust without a graphics card. Championship III measured process CPU on native executables, with both colours on 512 fixed openings. Browser timings cannot reproduce that match. They are on the <Link href="/zero/championship">championship</Link> and <Link href="/zero/leaderboard">leaderboard</Link> pages, and nothing you do here changes them.</p></section>
		</main>
	);
}
