import type { Metadata } from "next";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { StoryPicture } from "@/components/StoryPicture";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "Take a Small AI Apart in Your Browser", description: "A tiny AI model writes a children's story in your browser. Switch off one of its parts, see its next word change, and see which steps Knotrail runs again.", alternates: { canonical: "/stories" } };
const LINE = { borderColor: "var(--color-mist)" };

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-10 pb-14 sm:pt-16">
				<div className="col-span-12 lg:col-span-9">
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>PLAYGROUND · EXPERIMENT</p>
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none mt-5">Take a small AI apart.</h1>
					<p className="voice-system text-xl leading-relaxed opacity-85 mt-6 max-w-3xl">This AI writes stories for small children, one word at a time. It has 16 parts that work one after another. Switch one off and see what it says instead. Knotrail runs again only what comes after it.</p>
				</div>
			</header>
			<section className="hause-grid py-16 border-t" style={LINE}><div className="col-span-12 lg:col-span-9 min-w-0"><StoryPicture /></div></section>
			<section className="hause-grid gap-y-10 py-16 border-t" style={LINE}>
				<div className="col-span-12 md:col-span-6"><h2 className="voice-editorial text-3xl sm:text-4xl">What is an AI model like this?</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-4">A long sum. Words go in as numbers, each part changes the numbers, and the last step turns them into a guess at the next word. Take the best guess, add it, and go again.</p></div>
				<div className="col-span-12 md:col-span-6"><h2 className="voice-editorial text-3xl sm:text-4xl">Why take one apart?</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-4">To find out what each part does. You try many small changes, and most of the work before each change is the same. Knotrail keeps that work, and puts things back exactly as they were.</p></div>
			</section>
			<section className="hause-grid py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-3xl sm:text-4xl">What is real here?</h2>
				<p className="col-span-12 md:col-span-9 voice-system text-base leading-relaxed opacity-80 mt-4">The model is <a className="border-b" href="https://huggingface.co/roneneldan/TinyStories-1M">TinyStories 1M</a>, made by Ronen Eldan and Yuanzhi Li to see <a className="border-b" href="https://arxiv.org/abs/2305.07759">how small a story writer can be</a>. It is under the <a className="border-b" href="/tinystories-licence.txt">MIT licence</a>, as Ronen Eldan <a className="border-b" href="https://huggingface.co/roneneldan/TinyStories-1M/discussions/15">confirmed</a>. It runs in your browser, on Knotrail {VERSION}, and nothing you do is sent anywhere. Its numbers are rounded to make the file smaller. With 120 recorded inputs this page made the same first guess as the original code with the same rounding. Without rounding, one of the three stories turns out differently. The arithmetic is <a className="border-b" href="https://github.com/chrishayuk/knotrail-site/tree/main/playground/stories">a small Rust program</a> written for this page. Knotrail decides which steps run. The part of Knotrail used here is still an experiment.</p>
			</section>
			<Connection text="Want to see a model thousands of times larger?" links={[{ href: "/glimmer", label: "EXPLORE GLIMMER" }, { href: "/playground", label: "THE PLAYGROUND" }, { href: "/get-started", label: "GET STARTED" }]} />
		</main>
	);
}
