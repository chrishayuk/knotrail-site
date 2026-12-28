import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { CarryOnPicture } from "@/components/CarryOnPicture";
import { Terms } from "@/components/Plain";
import { Stability } from "@/components/Stability";
import { RECOVERS } from "@/data/recovery";

export const metadata: Metadata = { title: "What Is New in Knotrail v0.9", description: "A running calculation can have a history, survive a restart, and have its past corrected. What is new in Knotrail v0.9, what is gone, and what got slower.", alternates: { canonical: "/new" } };
const LINE = { borderColor: "var(--color-mist)" };

function News({ title, text, href, more, children }: { title: string; text: string; href: string; more: string; children?: ReactNode }) {
	return (
		<div className="col-span-12 sm:col-span-6 lg:col-span-4 border-t pt-5" style={LINE}>
			<h3 className="voice-editorial text-2xl sm:text-3xl">{title}</h3>
			<p className="voice-system text-base leading-relaxed opacity-85 mt-3">{text}</p>
			{children}
			<Link href={href} className="voice-system text-base inline-block border-b pb-1 mt-4" style={{ borderColor: "var(--color-accent)" }}>{more} →</Link>
		</div>
	);
}

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-8 sm:pt-14 pb-12">
				<p className="col-span-12 voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>WHAT IS NEW · V0.9</p>
				<h1 className="col-span-12 voice-editorial text-5xl sm:text-7xl leading-none mt-4">A calculation with a past.</h1>
				<p className="col-span-12 md:col-span-8 voice-system text-lg sm:text-xl leading-relaxed opacity-85">A running calculation can have a history, survive a restart, and have its past corrected. Close this shop, open it again, and carry on.</p>
			</header>
			<section className="hause-grid pb-20 sm:pb-28" aria-label="Stop and carry on"><div className="col-span-12 lg:col-span-9 min-w-0"><CarryOnPicture short /></div></section>
			<section className="hause-grid gap-y-12 py-20 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-6xl leading-none">What you can do now.</h2>
				<News title="Pick up where you left off" text="Save a calculation, close the program and go on later. The graph and the calculation are in one file, and are saved together or not at all." href="/carry-on" more="Try it" />
				<News title="Change the past" text="Open it again and correct something from long ago. Only what rests on it is worked out again. Sometimes that is little, and sometimes nearly all." href="/change-the-past" more="Try it" />
				<News title="Forget everything you can" text="Throw all results away and ask again. The same answer comes back, because everything it was told is still there." href="/forget" more="Try it" />
				<News title="Checkpoints" text="Mark a point to go on from. It is worked out a second time before it counts, and a receipt says that both were the same." href="/evidence" more="What Knotrail remembers" />
				<News title="A limit on what is kept" text="Say how much room saved results may take. A long calculation then opens far faster and with much less memory, and works out again what it needs." href="/measurements#kept-results" more="What that costs" />
				<News title="Damage has a name" text={`Changed files are refused by name, and an audit checks the whole file. Wrong results are worked out again.${RECOVERS ? " A file that is only out of order can be saved into a new one." : ""}`} href="/recovery" more="Break it and see" />
				<News title="Branches in every command" text="The commands work on repositories now. Name a branch or an old version anywhere, and compare any two." href="/commands" more="The commands" />
				<News title="Ask any version" text="Questions run on the stored graph and use its properties. They still have a limit, and still never give half an answer." href="/query" more="Asking a question" />
				<News title="From Python" text="Save a session and go on with it from Python too. You build the package from the source, and its calls can still change." href="/rust#python" more="A small program" />
			</section>
			<section className="hause-grid gap-y-10 py-20 border-t" style={LINE}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">What got worse.</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-6">Every release should say this too.</p></div>
				<div className="col-span-12 lg:col-span-8"><Terms items={[
					["Opening", "Without a limit on kept results, a long session opens much more slowly than in v0.8.0, and takes much more memory. Set a limit."],
					["Saving", "In the work that the guide compares, saving is slower than in v0.8.0, also with a limit. Save every so many steps, and not after each one."],
					["Small questions", "A small question costs more work than on the old .ktr files, because it finds its way through a file that holds every version."],
				]} /><p className="voice-system text-base mt-6"><Link href="/measurements#kept-results" className="underline underline-offset-4">The figures</Link>, from the project&apos;s own guide.</p></div>
			</section>
			<section className="hause-grid gap-y-10 py-20 border-t" style={LINE}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">What is gone.</h2></div>
				<div className="col-span-12 lg:col-span-8"><Terms items={[
					[".ktr files", "And the history files made of them. There is one kind of file now. A small program converts old ones."],
					["Archive", "Sessions are saved in the repository, with their graph. Files that Archive wrote are not converted."],
					["publish, restore, migrate", "Every command that changes a graph publishes it. An old version needs no restoring, because you can name it anywhere."],
				]} /><Link href="/from-0-8" className="voice-system text-base inline-block border-b pb-1 mt-6" style={{ borderColor: "var(--color-accent)" }}>Move from v0.8 →</Link></div>
			</section>
			<Stability />
			<Connection text="Every change, with its reasons, is in the changelog." links={[{ href: "/docs/changelog", label: "THE CHANGELOG" }, { href: "/record", label: "WHAT IS STILL OPEN" }, { href: "/get-started", label: "GET STARTED" }]} />
		</main>
	);
}
