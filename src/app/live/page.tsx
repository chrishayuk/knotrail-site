import type { Metadata } from "next";
import Link from "next/link";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { LimitPicture } from "@/components/LimitPicture";
import { LivePicture } from "@/components/LivePicture";
import { Step, Terms } from "@/components/Plain";
import { Video } from "@/components/Video";
import { LIMIT, LIVE } from "@/data/runs";

export const metadata: Metadata = { title: "Graphs That Wait and Change Themselves", description: "A step can wait for what is missing and finish on its own when it arrives. You can also limit how much work a change may do.", alternates: { canonical: "/live" } };
const LINE = { borderColor: "var(--color-mist)" };

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-8 sm:pt-14 pb-10">
				<p className="col-span-12 voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>EXPERIMENTAL</p>
				<h1 className="col-span-12 voice-editorial text-5xl sm:text-7xl leading-none">Some answers have to wait.</h1>
				<p className="col-span-12 md:col-span-8 voice-system text-lg sm:text-xl opacity-85">You can&apos;t pay an order before someone approves it. Knotrail can hold a step until what it needs arrives, then finish it. Press the button to watch one small shop.</p>
			</header>
			<LivePicture steps={LIVE.slice(1)} />
			<section className="hause-grid gap-y-8 py-20 border-t" style={LINE}>
				<h2 className="col-span-12 lg:col-span-4 voice-editorial text-4xl sm:text-5xl leading-none">What is new here.</h2>
				<div className="col-span-12 lg:col-span-8"><Terms items={[
					["It waits", "A missing answer is not zero and not an error. Each waiting step can say exactly what it is waiting for."],
					["It wakes up", "When the missing piece arrives, that step finishes, and so does everything waiting behind it."],
					["It changes", "A step can add a connection to the graph. The change starts from the next round, so the past stays as it was."],
					["It corrects", "Fix an old value and the later rounds are worked out again, including any connection that should not have been added."],
				]} /></div>
			</section>
			<section className="hause-grid gap-y-10 py-20 border-t" style={LINE}>
				<div className="col-span-12 lg:col-span-4"><p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>EXPERIMENTAL</p><h2 className="voice-editorial text-4xl sm:text-5xl leading-none mt-4">Set a limit.</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-6">One small change can wake up a lot of work. Say how much you will allow. If it needs more, Knotrail says no and changes nothing.</p></div>
				<div className="col-span-12 lg:col-start-6 lg:col-span-7 min-w-0"><LimitPicture limit={LIMIT} /></div>
			</section>
			<Step n={1} title="Start the shop" why="This makes a folder called shop with the example inside." code="knotrail live demo shop" />
			<Step n={2} title="Tell it what you know" why="Ada approves, and the price is 2.5." code="knotrail live observe shop ada=1 price=2.5" result="The payment lists grace and edsger under waits_for." />
			<Step n={3} title="Give it the missing piece" why="Any second approval will do." code="knotrail live observe shop grace=1" result="The payment is 30." />
			<section className="hause-grid gap-y-8 py-20 border-t" style={LINE}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl leading-none">Watch the whole story.</h2><p className="voice-system text-lg opacity-85 mt-4">In the Mac app, choose Learn, then Waiting and changing.</p></div>
				<div className="col-span-12 lg:col-span-8 min-w-0"><Video slug="waiting" /></div>
			</section>
			<section className="hause-grid py-16 border-t" style={LINE}><p className="col-span-12 md:col-span-8 voice-system text-lg leading-relaxed opacity-85">This is an experiment. The folder it makes will change in a later version, so don&apos;t keep anything important in it. You can describe your own graph in <Link className="underline underline-offset-4" href="/docs/cli#write-a-plan">a small text file</Link>.</p></section>
			<Connection text="Want to go further?" links={[{ href: "/docs/cli#run-a-graph-that-waits-and-changes", label: "EVERY LIVE COMMAND" }, { href: "/demos#clinics", label: "SIX TOWNS WAITING FOR A CLINIC" }, { href: "/workbench#try", label: "TRY A CHANGE FIRST" }, { href: "/docs/compute", label: "USE IT IN A RUST PROGRAM" }]} />
		</main>
	);
}
