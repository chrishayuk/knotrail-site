import type { Metadata } from "next";
import Link from "next/link";
import { VERSION } from "@/data/version";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Hero } from "@chrishayuk/hause/components/forms/Hero";
import { Snippet } from "@chrishayuk/hause/components/forms/Snippet";
import { Screen } from "@/components/Screen";
import { Video } from "@/components/Video";

export const metadata: Metadata = { title: "Knotrail Workbench: A Native Mac Graph Explorer", description: "A Mac app for looking at a graph: see what is connected, move one connection, compare versions and go back. Screenshots, videos and how to build it.", alternates: { canonical: "/workbench" } };
export default function Page() {
	return (
		<main>
			<Hero kicker="THE MAC APP" title="SEE THE WIRE MOVE" dek="Click a thing to see what it feeds. Move a wire. Compare before and after." />
			<section className="hause-grid pb-12"><div className="col-span-12 lg:col-start-2 lg:col-span-10 border-l-2 pl-5" style={{ borderColor: "var(--color-accent)" }}><p className="voice-system text-lg leading-relaxed">There is no download yet. To use the app you have to build it, with Xcode and Rust. Watch it below, or <Link href="/playground" className="border-b">try Knotrail in your browser</Link> now.</p><p className="voice-system text-lg mt-3"><a href="#build" className="border-b">How to build it</a></p></div></section>
			<section className="hause-grid pb-20"><div className="col-span-12 lg:col-start-2 lg:col-span-10"><Video slug="move-a-wire" /></div></section>
			<section className="hause-grid gap-y-14 py-20 border-t" style={{ borderColor: "var(--color-mist)" }}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-6xl leading-none">What it looks like.</h2>
				<Screen wide file="move-1" title="The whole graph." text="Your graph is in the middle. Details of what you clicked are on the right." alt="Knotrail Workbench showing twelve connected parts of a power grid, with Generator 1 selected and its three wires highlighted" />
				<Screen file="move-3" title="Move a wire." text="Press Repoint, type where it should go, then Apply." alt="The second of Generator 1's wires being changed, with 5 typed in the box beside an Apply button" />
				<Screen file="move-6" title="Compare versions." text="Only what changed is listed." alt="A comparison of two versions listing one changed wire, from 4 to 5" />
			</section>
			<section id="run" className="hause-grid gap-y-10 py-20 border-t" style={{ borderColor: "var(--color-mist)" }}>
				<div className="col-span-12 lg:col-span-4"><p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>EXPERIMENTAL</p><h2 className="voice-editorial text-4xl sm:text-5xl leading-none mt-4">Run one yourself.</h2><p className="voice-system text-lg opacity-85 mt-4">Choose Run, then Live Graph. Type what you know and press Run. The graph waits for the rest, and you can go back and fix a mistake.</p></div>
				<div className="col-span-12 lg:col-span-8 min-w-0"><Video slug="run-it" /></div>
			</section>
			<section id="try" className="hause-grid gap-y-10 py-20 border-t" style={{ borderColor: "var(--color-mist)" }}>
				<div className="col-span-12 lg:col-span-4"><p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>EXPERIMENTAL</p><h2 className="voice-editorial text-4xl sm:text-5xl leading-none mt-4">Try it before you change it.</h2><p className="voice-system text-lg opacity-85 mt-4">Press Try Another Plan. The app lists what would change. Nothing is saved until you press Follow This Plan.</p></div>
				<div className="col-span-12 lg:col-span-8 min-w-0"><Video slug="try-a-change" /></div>
			</section>
			<section className="hause-grid gap-y-10 py-20 border-t" style={{ borderColor: "var(--color-mist)" }}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">Take the tour.</h2><p className="voice-system text-lg opacity-85 mt-4">Choose Learn, then Grid operations. Ten steps show what one change does. Your own graph is left alone.</p></div>
				<div className="col-span-12 lg:col-span-8 min-w-0"><Video slug="power-grid" /></div>
			</section>
			<section className="hause-grid gap-y-10 py-20 border-t" style={{ borderColor: "var(--color-mist)" }}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">See a graph wait.</h2><p className="voice-system text-lg opacity-85 mt-4">Choose Learn, then Waiting and changing. It replays a small shop.</p></div>
				<div className="col-span-12 lg:col-span-8 min-w-0"><Video slug="waiting" /></div>
			</section>
			<section className="hause-grid gap-y-10 py-20 border-t" style={{ borderColor: "var(--color-mist)" }}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">Same answer, different reason.</h2><p className="voice-system text-lg opacity-85 mt-4">Choose Learn, then the lesson with this name. Swap two numbers and see what runs again.</p></div>
				<div className="col-span-12 lg:col-span-8 min-w-0"><Video slug="reason" /></div>
			</section>
			<div id="build" className="scroll-mt-8" />
			<Snippet label="BUILD IT" kind="shell" code={`git clone --branch v${VERSION} https://github.com/chrishayuk/knotrail.git\ncd knotrail\nworkbench/build.sh\nopen "target/Knotrail Workbench.app"`} aside="There is no download yet, so you build it yourself. Needs macOS 14 or later with Xcode, Rust and a C compiler. It works offline and is an early version for small graphs." />
			<Connection text="No Mac? Make the same change in your browser." links={[{ href: "/playground", label: "THE PLAYGROUND" }, { href: "/docs/workbench", label: "THE FULL GUIDE" }]} />
		</main>
	);
}
