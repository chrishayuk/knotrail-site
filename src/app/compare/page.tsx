import type { Metadata } from "next";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "Knotrail Compared With Salsa, Bazel, Neo4j, Git and PyTorch", description: "When to use Knotrail and when to use something else. A plain comparison with Salsa, petgraph, Neo4j, Bazel, Git and PyTorch.", alternates: { canonical: "/compare" } };
const LINE = { borderColor: "var(--color-mist)" };
const YES = [
	["Results rest on other results.", "Prices, plans, simulations, rules, or the inside of an AI model."],
	["You need to look back.", "What did it say last week, and which change made it different?"],
	["The calculation itself changes.", "You add, remove or swap steps while it is in use, and may want to undo that."],
];
/** What each one is for, from its own documentation, and where Knotrail differs. */
const TOOLS = [
	{ name: "Salsa", href: "https://github.com/salsa-rs/salsa", best: "Rust functions whose results stay up to date as their inputs change. The Rust code editor tool rust-analyzer uses it.", differs: "In Salsa the steps are functions in your code. In Knotrail they are data, so you can store them, compare two versions, branch and swap a step." },
	{ name: "petgraph", href: "https://github.com/petgraph/petgraph", best: "Graphs in memory in Rust, with many ready algorithms such as shortest paths.", differs: "Knotrail has far fewer algorithms. It adds versions, files that can be checked, and working out what to redo." },
	{ name: "Neo4j", href: "https://neo4j.com/docs/", best: "A database for large graphs of facts that many people search at once.", differs: "Knotrail runs inside one program, with no server. Its query language is small." },
	{ name: "Bazel", href: "https://bazel.build/", best: "Building and testing software, and reusing earlier build results across machines.", differs: "Knotrail doesn't build anything for you. It is a part for programs that need the same idea for their own steps, on one machine." },
	{ name: "Git", href: "https://git-scm.com/", best: "Versions of files, with branches and merges.", differs: "Knotrail keeps versions of a graph, one step or connection at a time, and knows which results a change affects." },
	{ name: "PyTorch", href: "https://pytorch.org/", best: "Training and running AI models, fast, on graphics cards.", differs: "Knotrail contains no AI maths and won't make a model faster by itself. It keeps track of the steps and what each one rests on." },
];

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-10 pb-16 sm:pt-16">
				<div className="col-span-12 lg:col-span-9">
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none">Is it right for you?</h1>
					<p className="voice-system text-xl leading-relaxed opacity-85 mt-6 max-w-3xl">Knotrail is for people who write programs in Rust and have many results that depend on each other. If that isn&apos;t you, something below may suit you better.</p>
				</div>
			</header>
			<section className="hause-grid gap-y-10 py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-5xl leading-none">It fits when</h2>
				{YES.map(([title, text]) => <div key={title} className="col-span-12 md:col-span-4"><h3 className="voice-editorial text-2xl sm:text-3xl">{title}</h3><p className="voice-system text-lg leading-relaxed opacity-85 mt-3">{text}</p></div>)}
			</section>
			<section className="hause-grid py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-5xl leading-none mb-10">Or use one of these</h2>
				<p className="col-span-12 md:col-span-8 voice-system text-lg leading-relaxed opacity-85 mb-10">They are all older, and far more people rely on them. None of them does exactly the same job.</p>
				<div className="col-span-12">
					{TOOLS.map((t) => (
						<article key={t.name} className="grid md:grid-cols-[11rem_1fr_1fr] gap-x-10 gap-y-4 border-t py-8" style={LINE}>
							<h3 className="voice-editorial text-3xl"><a href={t.href} className="border-b" style={{ borderColor: "var(--color-accent)" }}>{t.name}</a></h3>
							<div><p className="voice-system text-base opacity-75">Best for</p><p className="voice-system text-lg leading-relaxed mt-1">{t.best}</p></div>
							<div><p className="voice-system text-base opacity-75">How Knotrail differs</p><p className="voice-system text-lg leading-relaxed mt-1">{t.differs}</p></div>
						</article>
					))}
				</div>
			</section>
			<section className="hause-grid py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-3xl sm:text-4xl">Not yet for</h2>
				<p className="col-span-12 md:col-span-9 voice-system text-lg leading-relaxed opacity-85 mt-4">Anything where a failure would hurt. Knotrail {VERSION} is an early version. Redoing only what changed, branches and swapping steps are experiments, and they will change. Its first user is QLM, a language model project by the same author. We haven&apos;t measured it against the tools on this page.</p>
			</section>
			<Connection text="Still here? See it work." links={[{ href: "/playground", label: "THE PLAYGROUND" }, { href: "/record", label: "WHAT IS FINISHED" }, { href: "/get-started", label: "GET STARTED" }]} />
		</main>
	);
}
