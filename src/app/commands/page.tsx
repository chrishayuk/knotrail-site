import type { Metadata } from "next";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Hero } from "@chrishayuk/hause/components/forms/Hero";
import Link from "next/link";
import { COMMANDS } from "@/data/walkthrough";

export const metadata: Metadata = { title: "Knotrail Commands in Plain Words", description: "The nine Knotrail commands: what each one does and an example you can copy.", alternates: { canonical: "/commands" } };
export default function Page() {
	return (
		<main>
			<Hero kicker="THE COMMAND LINE" title="NINE COMMANDS" dek="Start with the first two. Come back for the rest when you need them." />
			<div className="pb-16">
				{COMMANDS.map((c) => (
					<section key={c.name} className="hause-grid gap-y-4 py-8 border-t" style={{ borderColor: "var(--color-mist)" }}>
						<div className="col-span-12 lg:col-span-5"><h2 className="voice-editorial text-3xl">{c.name}</h2><p className="voice-system text-lg opacity-85 mt-2">{c.does}</p></div>
						<div className="col-span-12 lg:col-span-7 min-w-0">
							<pre className="voice-evidence text-sm border p-4 whitespace-pre-wrap break-words" style={{ borderColor: "var(--color-mist)", background: "var(--color-ink)", color: "var(--color-white)" }}>{c.type}</pre>
							{c.note && <p className="voice-system text-base opacity-75 mt-3">{c.note}</p>}
						</div>
					</section>
				))}
				<section className="hause-grid gap-y-4 py-8 border-t" style={{ borderColor: "var(--color-mist)" }}>
					<div className="col-span-12 lg:col-span-5"><h2 className="voice-editorial text-3xl">live</h2><p className="voice-system text-lg opacity-85 mt-2">An experiment. Run a graph that waits for what is missing, and limit how much work it may do.</p></div>
					<div className="col-span-12 lg:col-span-7 min-w-0"><pre className="voice-evidence text-sm border p-4 whitespace-pre-wrap break-words" style={{ borderColor: "var(--color-mist)", background: "var(--color-ink)", color: "var(--color-white)" }}>knotrail live demo shop</pre><p className="voice-system text-base opacity-75 mt-3"><Link href="/live" className="underline underline-offset-4">See what it does</Link>. It has a few commands of its own.</p></div>
				</section>
			</div>
			<Connection text="Knotrail never writes over a file. If a name is taken, pick another." links={[{ href: "/explorer", label: "TRY THEM HERE" }, { href: "/tutorials", label: "WATCH THEM" }, { href: "/docs/cli", label: "THE FULL GUIDE" }]} />
		</main>
	);
}
