import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { CarryOnPicture } from "@/components/CarryOnPicture";
import { Terms } from "@/components/Plain";
import { Stability } from "@/components/Stability";
import { RECOVERS } from "@/data/recovery";

export const metadata: Metadata = { title: "What Was New in Knotrail v0.9", description: "A running calculation can have a history, survive a restart, and have its past corrected. What was new in Knotrail v0.9, what went, and what got slower.", alternates: { canonical: "/new-in-0-9" } };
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
				<p className="col-span-12 voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>WHAT WAS NEW · V0.9.0 · 28 DECEMBER 2026</p>
				<h1 className="col-span-12 voice-editorial text-5xl sm:text-7xl leading-none mt-4">A calculation with a past.</h1>
				<p className="col-span-12 md:col-span-8 voice-system text-lg sm:text-xl leading-relaxed opacity-85">A running calculation can have a history, survive a restart, and have its past corrected. Close this shop, open it again, and carry on.</p>
				<p className="col-span-12 md:col-span-8 voice-system text-base leading-relaxed opacity-85">This page is about v0.9.0, as it was released. The buttons run the Knotrail of today. <Link href="/new" className="underline underline-offset-4">What is new in v0.10</Link>.</p>
			</header>
			<section className="hause-grid pb-20 sm:pb-28" aria-label="Stop and carry on"><div className="col-span-12 lg:col-span-9 min-w-0"><CarryOnPicture short /></div></section>
			<section className="hause-grid gap-y-12 py-20 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-6xl leading-none">What it brought.</h2>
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
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">What got worse.</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-6">Against v0.8.0.</p></div>
				<div className="col-span-12 lg:col-span-8"><Terms items={[
					["Opening", "Without a limit on saved results, a long session opens much more slowly than in v0.8.0. In the guide's example it took 7 to 14 seconds and 446 MB of memory, against half a second and 2.8 MB. With a limit of 1.5 MB it was quicker than before."],
					["Saving", "The first save of a long history took 184 seconds without a limit, and 0.37 with one. v0.8.0 needed 0.11. Save every so many steps, and not after each one."],
					["Bigger files", "Without a limit, the files of one long session took 828 MB, against 150 in v0.8.0. With a limit of 3 MB they took 8.4."],
					["Old mistakes", "Set a limit before you correct something far back. One such save wrote 4.23 GB without a limit, where v0.8.0 wrote 87.9 MB. With a limit of 3 MB it wrote 23."],
					["Many small changes", "After 20,000 small commits, one more cost 4.6 million instructions, against 1.3 without the new check. Since then Knotrail looks for damage before it joins small pieces. Packing them with a compaction ends it."],
					["Small questions", "A small question costs more work than on the old .ktr files, because it finds its way through a file that holds every version."],
				]} /><p className="voice-system text-base mt-6"><Link href="/measurements#kept-results" className="underline underline-offset-4">The tables</Link> and <Link href="/docs/compute#what-long-sessions-cost" className="underline underline-offset-4">the guide</Link> that these figures come from. The machine was shared, so the times are rough.</p></div>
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
			<Connection text="Every change, with its reasons, is in the changelog." links={[{ href: "/new-in-0-10", label: "WHAT WAS NEW IN V0.10" }, { href: "/docs/changelog", label: "THE CHANGELOG" }, { href: "/record", label: "WHAT IS STILL OPEN" }, { href: "/get-started", label: "GET STARTED" }]} />
		</main>
	);
}
