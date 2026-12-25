import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { BackPicture, ChangePicture, FollowPicture } from "@/components/Pictures";
import { ProblemPicture } from "@/components/Problem";
import { LookAround } from "@/components/LookAround";
import { Video } from "@/components/Video";
import { STEPS } from "@/data/runs";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** One idea, one picture. Anything longer belongs on another page. */
function Idea({ title, text, more, children, first = false }: { title: string; text: string; more?: [href: string, label: string]; children: ReactNode; first?: boolean }) {
	const H = first ? "h1" : "h2";
	return (
		<section className={`hause-grid items-center gap-y-10 ${first ? "pt-8 pb-20 sm:pt-16 sm:pb-28" : "py-20 sm:py-28 border-t"}`} style={{ borderColor: "var(--color-mist)" }}>
			<div className="col-span-12 lg:col-span-5">
				<H className={`voice-editorial leading-[1] ${first ? "text-5xl sm:text-7xl" : "text-4xl sm:text-6xl"}`}>{title}</H>
				<p className="voice-system text-lg sm:text-xl leading-relaxed opacity-85 mt-6 max-w-md">{text}</p>
				{more && <Link href={more[0]} className="voice-system text-base inline-block border-b pb-1 mt-6" style={{ borderColor: "var(--color-accent)" }}>{more[1]} →</Link>}
			</div>
			<div className="col-span-12 lg:col-start-7 lg:col-span-6 min-w-0">{children}</div>
		</section>
	);
}

export default function Home() {
	return (
		<main>
			<Idea first title="Change one thing. See what it affects." text="Knotrail is a free tool for programmers. It keeps track of computational graphs: calculations where one step feeds the next." more={["/execution", "How it knows what to redo"]}><ChangePicture steps={STEPS} /></Idea>
			<Idea title="The problem it solves." text="Spreadsheets, software builds and AI models are all computational graphs. Change one step and you need to know three things. What is out of date? What is still good? What was it before? Knotrail is built to answer them." more={["/how-it-works", "How it works"]}><ProblemPicture /></Idea>
			<Idea title="Follow any connection." text="Press a place to see everything that depends on it." more={["/graph", "How connections are stored"]}><FollowPicture /></Idea>
			<Idea title="Go back any time." text="Every change is a new version. The old one is never lost." more={["/revisions", "How versions are kept"]}><BackPicture /></Idea>
			<Idea title="Prefer to click?" text="Knotrail Workbench is a Mac app. See the graph, move a wire and compare versions." more={["/workbench", "See the Mac app"]}>
				<Video slug="move-a-wire" steps={false} />
			</Idea>
			<LookAround />
			<Idea title="Try it on your computer." text="It runs inside your own program. No server and no account.">
				<pre className="voice-evidence text-sm sm:text-base border p-5 sm:p-6 overflow-x-auto" style={{ borderColor: "var(--color-mist)", background: "var(--color-ink)", color: "var(--color-white)" }}>cargo install --locked knotrail-cli</pre>
				<div className="flex flex-wrap items-center gap-x-6 gap-y-4 mt-6">
					<Link href="/get-started" className="voice-system text-base font-medium min-h-12 px-6 inline-flex items-center" style={{ background: "var(--color-accent)", color: "var(--color-ink)" }}>Get started</Link>
					<p className="voice-system text-base opacity-70 flex-1 basis-56">An early version. The first demo uses an experimental feature.</p>
				</div>
			</Idea>
		</main>
	);
}
