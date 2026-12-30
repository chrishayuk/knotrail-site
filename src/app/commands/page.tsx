import type { Metadata } from "next";
import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Hero } from "@chrishayuk/hause/components/forms/Hero";
import Link from "next/link";
import runs from "@/data/runs.json";
import { COMMANDS } from "@/data/walkthrough";

export const metadata: Metadata = { title: "Knotrail Commands in Plain Words", description: "The Knotrail commands: what each one does and an example you can copy.", alternates: { canonical: "/commands" } };
export default function Page() {
	return (
		<main>
			<Hero kicker="THE COMMAND LINE" title="FOURTEEN COMMANDS" dek="Start with the first two. Come back for the rest when you need them." />
			<div className="pb-16">
				{COMMANDS.map((c) => (
					<section key={c.name} className="hause-grid gap-y-4 py-8 border-t" style={{ borderColor: "var(--color-mist)" }}>
						<div className="col-span-12 lg:col-span-5"><h2 className="voice-editorial text-3xl">{c.name}</h2><p className="voice-system text-lg opacity-85 mt-2">{c.does}</p></div>
						<div className="col-span-12 lg:col-span-7 min-w-0">
							<CodeBlock kind="shell" code={c.type} name={`the ${c.name} command`} />
							{c.note && <p className="voice-system text-base opacity-75 mt-3">{c.note}</p>}
						</div>
					</section>
				))}
				<section className="hause-grid gap-y-4 py-8 border-t" style={{ borderColor: "var(--color-mist)" }}>
					<div className="col-span-12 lg:col-span-5"><h2 className="voice-editorial text-3xl">live</h2><p className="voice-system text-lg opacity-85 mt-2">Run a graph that waits for what is missing, and limit how much work it may do.</p></div>
					<div className="col-span-12 lg:col-span-7 min-w-0"><CodeBlock kind="shell" code="knotrail live demo shop" name="the live command" /><p className="voice-system text-base opacity-75 mt-3"><Link href="/live" className="underline underline-offset-4">See what it does</Link>. It has a few commands of its own.</p></div>
				</section>
				<section id="forget-results" className="hause-grid gap-y-4 py-8 border-t scroll-mt-24" style={{ borderColor: "var(--color-mist)" }}>
					<div className="col-span-12 lg:col-span-5"><h2 className="voice-editorial text-3xl">forget-results</h2><p className="voice-system text-lg opacity-85 mt-2">Drop all saved results of a file. You need it if a save is refused because of old results that may be wrong.</p></div>
					<div className="col-span-12 lg:col-span-7 min-w-0"><CodeBlock kind="shell" code="knotrail forget-results shop.db" name="the forget-results command" /><p className="voice-system text-base opacity-75 mt-3">This only says what would go, and what to type then. Copy the file and its packs first. If an operation is gone, its results can&apos;t be worked out again. <Link href="/doubt#refused" className="underline underline-offset-4">When you need it</Link>.</p></div>
				</section>
				<section id="old-files" className="hause-grid gap-y-4 py-8 border-t scroll-mt-24" style={{ borderColor: "var(--color-mist)" }}>
					<div className="col-span-12 lg:col-span-5"><h2 className="voice-editorial text-3xl">An old file?</h2><p className="voice-system text-lg opacity-85 mt-2">Since v0.9 Knotrail doesn&apos;t read what v0.8 and earlier wrote. It says so by name, and leaves the file alone.</p></div>
					<div className="col-span-12 lg:col-span-7 min-w-0"><CodeBlock kind="shell" code={"knotrail inspect grid.ktr"} output={runs.older.refused[0].out} name="an old file is refused" /><p className="voice-system text-base opacity-75 mt-3"><Link href="/from-0-8" className="underline underline-offset-4">How to convert it, and what became of the old commands</Link>.</p></div>
				</section>
				<section id="backup" className="hause-grid gap-y-4 py-8 border-t scroll-mt-24" style={{ borderColor: "var(--color-mist)" }}>
					<div className="col-span-12 lg:col-span-5"><h2 className="voice-editorial text-3xl">No backup command</h2></div>
					<p className="col-span-12 lg:col-span-7 voice-system text-lg leading-relaxed opacity-85">Backup is a call in the library, not a command. The same goes for saving what is whole from a damaged file. <Link href="/recovery#backup" className="underline underline-offset-4">See both</Link>.</p>
				</section>
			</div>
			<Connection text="Nothing you do here changes an old version. If something goes wrong, start again from it." links={[{ href: "/explorer", label: "TRY THEM HERE" }, { href: "/tutorials", label: "WATCH THEM" }, { href: "/docs/cli", label: "THE FULL GUIDE" }]} />
		</main>
	);
}
