import type { Metadata } from "next";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Hero } from "@chrishayuk/hause/components/forms/Hero";
import { Step } from "@/components/Plain";
import runs from "@/data/runs.json";

export const metadata: Metadata = { title: "Get Started with Knotrail: Install and First Steps", description: "Install Knotrail and use it for the first time. Three steps, each with what to type and why.", alternates: { canonical: "/get-started" } };
const ASK = "MATCH (s {id:1})-[:FEEDS]->(t) RETURN t.id";
/** What the tool answered when it was recorded. A changed tool stops the build here. */
function found(at: string): string {
	const reply = runs.cli.find((r) => r.args.join(" ") === `query grid.db ${at} 4 ${ASK}` && r.code === 0);
	if (!reply) throw new Error("No recording of the question on " + at);
	return (JSON.parse(reply.out).result as string[]).join(", ");
}

export default function Page() {
	return (
		<main>
			<Hero kicker="GET STARTED" title="THREE STEPS" dek="Open your terminal and type these. On a Mac, it is the app called Terminal." />
			<Step n={1} title="Install Rust" why={<>Knotrail is built with it. Follow <a className="underline underline-offset-4" href="https://rustup.rs">rustup.rs</a>, then make sure you have a C compiler. On a Mac:</>} code="xcode-select --install" />
			<Step n={2} title="Install Knotrail" why="This can take a few minutes the first time." code="cargo install --locked knotrail-cli" />
			<Step n={3} title="Make a graph and open it" why="This makes a file with a small example, and turns it into a page you can click around. The word main names its branch." code={"knotrail demo grid.db\nknotrail view grid.db main grid.html"} result="Open grid.html in your browser. Click Generator #1 to see its wires." />
			<section className="hause-grid pt-20 pb-4 border-t" style={{ borderColor: "var(--color-mist)" }}><h2 className="col-span-12 voice-editorial text-4xl sm:text-5xl leading-none">Now change something.</h2></section>
			<Step n={4} title="Ask what Generator #1 feeds" why="The 4 is the most steps the question may take." code={`knotrail query grid.db main 4 '${ASK}'`} result={`The answer is ${found("main")}.`} />
			<Step n={5} title="Move a wire" why="Take the first wire of number 1 and lead it to number 5. Wires are counted from 0. The new version goes on a branch called idea." code="knotrail repoint grid.db main 1 0 5 idea" />
			<Step n={6} title="Ask both versions" why="It is the same question, on the new branch and then on main." code={`knotrail query grid.db idea 4 '${ASK}'\nknotrail query grid.db main 4 '${ASK}'`} result={`The new one says ${found("idea")}. The first one is just as it was.`} />
			<Connection text="That's it. What next?" links={[{ href: "/commands", label: "EVERY COMMAND, IN PLAIN WORDS" }, { href: "/rust", label: "USE IT IN A RUST PROGRAM" }, { href: "/workbench", label: "USE THE MAC APP" }]} />
		</main>
	);
}
