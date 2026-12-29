import type { Metadata } from "next";
import Link from "next/link";
import { REPO } from "@/data/docs";
import { APP_SHA256, APP_VERSION, VERSION } from "@/data/version";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Hero } from "@chrishayuk/hause/components/forms/Hero";
import { Snippet } from "@chrishayuk/hause/components/forms/Snippet";
import { Terms } from "@/components/Plain";
import { Screen } from "@/components/Screen";
import { SCREENS, Video } from "@/components/Video";

const RELEASE = `${REPO}/releases/tag/v${APP_VERSION}`;
const DOWNLOAD = `${REPO}/releases/download/v${APP_VERSION}/Knotrail-Workbench-${APP_VERSION}-macos.zip`;

export const metadata: Metadata = { title: "Knotrail Workbench: A Native Mac Graph Explorer", description: "A Mac app for looking at a graph: see what is connected, move one connection, compare versions and go back. Download it, or watch the videos.", alternates: { canonical: "/workbench" } };
export default function Page() {
	return (
		<main>
			<Hero kicker="THE MAC APP" title="SEE THE WIRE MOVE" dek="Click a thing to see what it feeds. Move a wire. Compare before and after." />
			<section id="download" className="hause-grid gap-y-8 pb-16 scroll-mt-8">
				<div className="col-span-12 lg:col-start-2 lg:col-span-4">
					<a href={DOWNLOAD} className="inline-block px-7 py-4 voice-system text-lg" style={{ background: "var(--color-accent)", color: "#111" }}>Download for Mac</a>
					<p className="voice-system text-base opacity-85 mt-4">Version {APP_VERSION}, 6 MB, free. For macOS 14 or later, on any Mac.</p>
					<p className="voice-system text-base opacity-85 mt-4">SHA-256: <code className="voice-evidence text-xs break-all">{APP_SHA256}</code></p>
					<p className="voice-system text-base mt-4"><Link href="/playground" className="border-b">No Mac? Try it in your browser</Link></p>
				</div>
				<div className="col-span-12 lg:col-start-7 lg:col-span-5 border-l-2 pl-5" style={{ borderColor: "var(--color-accent)" }}>
					<h2 className="voice-editorial text-2xl sm:text-3xl">Your Mac will stop it the first time.</h2>
					<p className="voice-system text-base leading-relaxed opacity-85 mt-3">The app is not signed with an Apple developer account, so Apple has not checked it. If you trust it:</p>
					<ol className="voice-system text-base leading-relaxed list-decimal pl-5 mt-3 space-y-2">
						<li>Unpack the download and move Knotrail Workbench to Applications.</li>
						<li>Open it. Your Mac refuses.</li>
						<li>Go to System Settings, then Privacy &amp; Security, and choose Open Anyway. You do this once.</li>
					</ol>
					<p className="voice-system text-base mt-4"><a href={RELEASE} className="border-b">Release notes</a> · <a href="#build" className="border-b">Build it yourself instead</a></p>
				</div>
			</section>
			<section className="hause-grid pb-20"><div className="col-span-12 lg:col-start-2 lg:col-span-10"><Video slug="move-a-wire" /></div></section>
			<section className="hause-grid gap-y-14 py-20 border-t" style={{ borderColor: "var(--color-mist)" }}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-6xl leading-none">What it looks like.</h2>
				<p className="col-span-12 md:col-span-8 voice-system text-base opacity-75">These pictures were made with version {SCREENS}.</p>
				<Screen wide file="move-1" title="The whole graph." text="Your graph is in the middle. Details of what you clicked are on the right." alt="Knotrail Workbench showing twelve connected parts of a power grid, with Generator 1 selected and its three wires highlighted" />
				<Screen file="move-3" title="Move a wire." text="Press Repoint, type where it should go, then Apply." alt="The second of Generator 1's wires being changed, with 5 typed in the box beside an Apply button" />
				<Screen file="move-6" title="Compare versions." text="Only what changed is listed." alt="A comparison of two versions listing one changed wire, from 4 to 5" />
			</section>
			<section id="open" className="hause-grid gap-y-8 py-20 border-t scroll-mt-8" style={{ borderColor: "var(--color-mist)" }}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">Open your own.</h2></div>
				<div className="col-span-12 lg:col-span-8"><Terms items={[
					["Open", "Press ⌘O and choose a repository, which is a .db file that Knotrail made. If it has several branches, pick one under Branches."],
					["Save", "⌘S writes a new file, with every branch and your changes. The file that you opened is never changed."],
					["Older files", "The app doesn't open .ktr files and histories of v0.8 and before. Turn them into the new kind first."],
					["Size", "It is made for small graphs, up to 512 things and 4,096 wires."],
				]} /><Link href="/from-0-8" className="voice-system text-base inline-block border-b pb-1 mt-6" style={{ borderColor: "var(--color-accent)" }}>Convert an older file →</Link></div>
			</section>
			<section id="run" className="hause-grid gap-y-10 py-20 border-t" style={{ borderColor: "var(--color-mist)" }}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">Run one yourself.</h2><p className="voice-system text-lg opacity-85 mt-4">Choose Run, then Live Graph. Type what you know and press Run. The graph waits for the rest, and you can go back and fix a mistake. It is saved after every step, so you can close the app and go on later. The folder that it makes will change in a later version.</p></div>
				<div className="col-span-12 lg:col-span-8 min-w-0"><Video slug="run-it" /></div>
			</section>
			<section id="try" className="hause-grid gap-y-10 py-20 border-t" style={{ borderColor: "var(--color-mist)" }}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">Try it before you change it.</h2><p className="voice-system text-lg opacity-85 mt-4">Press Try Another Plan. The app lists what would change. Nothing is saved until you press Follow This Plan.</p></div>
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
			<Snippet label="OR BUILD IT YOURSELF" kind="shell" code={`git clone --branch v${VERSION} https://github.com/chrishayuk/knotrail.git\ncd knotrail\nworkbench/build.sh\nopen "target/Knotrail Workbench.app"`} aside="Needs macOS 14 or later with Xcode, Rust and a C compiler. The app works offline." />
			<Connection text="No Mac? Make the same change in your browser." links={[{ href: "/playground", label: "THE PLAYGROUND" }, { href: "/docs/workbench", label: "THE FULL GUIDE" }]} />
		</main>
	);
}
