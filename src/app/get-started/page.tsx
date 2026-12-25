import type { Metadata } from "next";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Hero } from "@chrishayuk/hause/components/forms/Hero";
import { Step } from "@/components/Plain";
import { Video } from "@/components/Video";

export const metadata: Metadata = { title: "Get Started with Knotrail: Install and First Steps", description: "Install Knotrail and use it for the first time. Three steps, each with what to type and why.", alternates: { canonical: "/get-started" } };

export default function Page() {
	return (
		<main>
			<Hero kicker="GET STARTED" title="THREE STEPS" dek="Open your terminal and type these. On a Mac, it is the app called Terminal." />
			<Step n={1} title="Install Rust" why={<>Knotrail is built with it. Follow <a className="underline underline-offset-4" href="https://rustup.rs">rustup.rs</a>, then make sure you have a C compiler. On a Mac:</>} code="xcode-select --install" />
			<Step n={2} title="Install Knotrail" why="This can take a few minutes the first time." code="cargo install --locked knotrail-cli" />
			<Step n={3} title="Make a graph and open it" why="This makes a small example and turns it into a page you can click around." code={"knotrail demo grid.ktr\nknotrail view grid.ktr grid.html"} result="Open grid.html in your browser. Click Generator #1 to see its wires." />
			<section className="hause-grid gap-y-8 py-16 border-t" style={{ borderColor: "var(--color-mist)" }}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl leading-none">Now change something.</h2><p className="voice-system text-lg opacity-85 mt-4">Watch how to ask a question, move a wire and keep the first version.</p></div>
				<div className="col-span-12 lg:col-span-8 min-w-0"><Video slug="first-graph" /></div>
			</section>
			<Connection text="That's it. What next?" links={[{ href: "/commands", label: "EVERY COMMAND, IN PLAIN WORDS" }, { href: "/docs/getting-started", label: "USE IT IN A RUST PROGRAM" }, { href: "/workbench", label: "USE THE MAC APP" }]} />
		</main>
	);
}
