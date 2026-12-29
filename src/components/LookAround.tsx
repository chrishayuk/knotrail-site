import Link from "next/link";
import { Drawing, PLACE_ART } from "./Drawings";

/** The way into the rest of the site: a small drawing and a few words for each place. */
const PLACES: { href: string; title: string; text: string; art: keyof typeof PLACE_ART }[] = [
	{ href: "/how-it-works", title: "How it works", text: "One idea at a time.", art: "how" },
	{ href: "/what-it-can-do", title: "What it can do", text: "Every operation, with a picture.", art: "can" },
	{ href: "/playground", title: "Playground", text: "Real Knotrail, in your browser.", art: "commands" },
	{ href: "/demos", title: "Demos", text: "Fourteen things to press.", art: "wait" },
	{ href: "/tutorials", title: "Tutorials", text: "Six short videos.", art: "watch" },
	{ href: "/workbench", title: "Mac app", text: "The same graph, with a mouse.", art: "mac" },
	{ href: "/commands", title: "Commands", text: "All of them, in plain words.", art: "list" },
	{ href: "/file-format", title: "File format", text: "What is inside a Knotrail file.", art: "file" },
	{ href: "/glimmer", title: "Explore Glimmer", text: "Look inside an AI model.", art: "model" },
	{ href: "/ask", title: "Questions", text: "Twenty short answers.", art: "questions" },
	{ href: "/measurements", title: "How fast is it?", text: "Real timings, small to huge.", art: "fast" },
	{ href: "/evidence", title: "What it remembers", text: "And what it can work out again.", art: "remember" },
	{ href: "/recovery", title: "When it breaks", text: "Break it and see.", art: "broken" },
	{ href: "/rust", title: "Rust and Python", text: "A first program.", art: "code" },
	{ href: "/new", title: "What is new", text: "In this release.", art: "status" },
	{ href: "/docs", title: "Docs", text: "The full guides, for programmers.", art: "docs" },
];

export function LookAround() {
	return (
		<section className="hause-grid py-20 sm:py-28 border-t" style={{ borderColor: "var(--color-mist)" }}>
			<h2 className="col-span-12 voice-editorial text-4xl sm:text-6xl leading-none mb-10">Look around.</h2>
			<div className="col-span-12 grid grid-cols-2 lg:grid-cols-4 border-t border-l" style={{ borderColor: "var(--color-mist)" }}>
				{PLACES.map((p) => (
					<Link key={p.href} href={p.href} className="border-r border-b p-4 sm:p-6 hover:text-[var(--color-accent)]" style={{ borderColor: "var(--color-mist)" }}>
						<Drawing>{PLACE_ART[p.art]}</Drawing>
						<span className="voice-editorial text-xl sm:text-2xl block mt-6">{p.title}</span>
						<span className="voice-system text-sm sm:text-base opacity-75 block mt-2">{p.text}</span>
					</Link>
				))}
			</div>
		</section>
	);
}
