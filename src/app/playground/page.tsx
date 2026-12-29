import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { AdderPicture } from "@/components/AdderPicture";
import { MazePicture } from "@/components/MazePicture";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "Knotrail Playground: Real Knotrail in Your Browser", description: "A graph that learns, a part that is replaced, a hundred thousand steps left alone, two timelines, a language model, an adder made of logic gates, a maze, a Sudoku and a small AI. Each one runs Knotrail in your browser. Nothing to install.", alternates: { canonical: "/playground" } };
const LINE = { borderColor: "var(--color-mist)" };

function Game({ id, n, title, text, to, children }: { id: string; n: number; title: string; text: string; to?: [string, string]; children?: ReactNode }) {
	return (
		<section id={id} className="hause-grid gap-y-10 py-20 border-t" style={LINE}>
			<div className="col-span-12 lg:col-span-4">
				<p className="voice-editorial text-3xl" style={{ color: "var(--color-accent)" }}>{n}</p>
				<h2 className="voice-editorial text-4xl sm:text-5xl leading-none mt-3">{title}</h2>
				<p className="voice-system text-lg leading-relaxed opacity-85 mt-5">{text}</p>
				{to && <Link href={to[0]} className="voice-system text-lg inline-block border-b pb-1 mt-6" style={{ borderColor: "var(--color-accent)" }}>{to[1]} →</Link>}
			</div>
			{children && <div className="col-span-12 lg:col-start-6 lg:col-span-7 min-w-0">{children}</div>}
		</section>
	);
}

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-10 pb-16 sm:pt-16">
				<div className="col-span-12 lg:col-span-9">
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>PLAYGROUND</p>
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none mt-5">Change something. See what follows.</h1>
					<p className="voice-system text-xl leading-relaxed opacity-85 mt-6 max-w-3xl">Knotrail is a free tool for programmers. When one thing changes, it finds what else has to change. Here it is, running in your browser.</p>
				</div>
			</header>
			<Game id="carry-on" n={1} title="Stop today. Carry on tomorrow." text="A small shop counts its boxes and its money. Save it, close the engine, open it again and go on." to={["/carry-on", "Open the shop"]} />
			<Game id="change-the-past" n={2} title="Correct a mistake." text="The shop has run for a hundred days. One of them was wrong. Correct it and see how far that reaches." to={["/change-the-past", "Change the past"]} />
			<Game id="forget" n={3} title="Forget every answer." text="Two shops, one question. One of them has thrown away all it worked out. Both give the same answer." to={["/forget", "Forget everything you can"]} />
			<Game id="long-run" n={4} title="Run for a long time." text="Two runs read the same meters 20,000 times. One holds every result in memory, the other one only the latest. See what that saves, and what 100,000 steps took." to={["/long-run", "Start the long run"]} />
			<Game id="remember" n={5} title="Choose how much to remember." text="A mistake from long ago has to be put right. With few results in memory that takes far more work. You choose how many stay." to={["/remember", "Choose and correct"]} />
			<Game id="learns" n={6} title="Watch a graph learn." text="It guesses what a machine will make, sees how far off it was, and changes itself. Every version is kept, so you can go back and try another past." to={["/learns", "Open the graph that learns"]} />
			<Game id="went-wrong" n={7} title="Let it learn something wrong." text="Scales learn what a coin weighs from a program with a mistake in it. Find it, and see why opening it again doesn't help." to={["/went-wrong", "Go wrong, and put it right"]} />
			<Game id="what-remains" n={8} title="Forget, and look back." text="Scales learn what fruit weighs and let their old results go. What they learned is still there. Look at an old delivery again, correct it, and compare the two histories." to={["/what-remains", "See what remains"]} />
			<Game id="replace" n={9} title="Replace a part." text="Four steps work out a number. One step could do it. Let Knotrail try the replacement, use it, and take it back when it turns out wrong." to={["/replace", "Replace a computation"]} />
			<Game id="steps" n={10} title="Leave the rest alone." text="A hundred thousand steps rest on one total. Change how it is worked out, and choose how far Knotrail follows the change." to={["/steps", "Open the steps"]} />
			<Game id="what-if" n={11} title="Ask what if." text="A café's week, and the week it would have had with another supplier. Both go on, side by side." to={["/what-if", "Open the two timelines"]} />
			<Game id="inside" n={12} title="Look inside a language model." text="A story writer as a graph of everything it works out: 68 operations for each token of the text. Put zeros in place of any of them." to={["/inside", "Open the model"]} />
			<Game id="reads" n={13} title="Let it learn as it reads." text="The same story writer reads instructions for a pump, one token at a time. A learner inside its graph adjusts it after each one, and adds a connection by itself." to={["/reads", "Open the model that learns"]} />
			<Game id="gates" n={14} title="Add with switches." text="Computers add numbers with tiny parts called gates. Each gate reads two things and is on or off. Here are 17 of them. Add 1 to 7, and only some of them have to run."><AdderPicture /></Game>
			<Game id="maze" n={15} title="Get out of a maze." text="Every square asks its neighbours how far they are from the way out, and adds one. Put a wall in the way and the answers change."><MazePicture /></Game>
			<Game id="sudoku" n={16} title="Finish a Sudoku." text="Add one number and watch the rest follow. Then press any number to see why it has to be there." to={["/sudoku", "Play the Sudoku"]} />
			<Game id="stories" n={17} title="Take a small AI apart." text="It writes stories for small children. Switch off one of its parts and see what it says instead." to={["/stories", "Open the small AI"]} />
			<Game id="glimmer" n={18} title="Explore a large one." text="Glimmer is a language model with 30 billion numbers inside. Look at its 1,334 steps and see what one change reaches. This one is a recording, because the model is too large for a browser." to={["/glimmer", "Explore Glimmer"]} />
			<section className="hause-grid py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-3xl sm:text-4xl">What is real here?</h2>
				<p className="col-span-12 md:col-span-9 voice-system text-base leading-relaxed opacity-80 mt-4">Every number but 18 is Knotrail {VERSION} running in your browser, and nothing you do is sent anywhere. The rules for each one are <a className="border-b" href="https://github.com/chrishayuk/knotrail-site/tree/main/playground">small Rust programs</a> written for this site. Knotrail decides what to run again. For something this small, working it all out from nothing would be just as quick. Its calls may still change before version 1.0.</p>
			</section>
			<Connection text="Want to see how it does that?" links={[{ href: "/how-it-works", label: "HOW IT WORKS" }, { href: "/demos", label: "MORE DEMOS" }, { href: "/get-started", label: "GET STARTED" }]} />
		</main>
	);
}
