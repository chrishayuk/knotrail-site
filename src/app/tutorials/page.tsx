import type { Metadata } from "next";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Hero } from "@chrishayuk/hause/components/forms/Hero";
import { TUTORIALS, Video } from "@/components/Video";

export const metadata: Metadata = { title: "Knotrail Video Tutorials", description: "Eight short, silent videos with captions: your first graph, moving a wire, what one change does to a power grid, a graph that waits, the same answer for a different reason, running a shop yourself, trying a change first, and saving only what changed.", alternates: { canonical: "/tutorials" } };
export default function Page() {
	return (
		<main>
			<Hero kicker="TUTORIALS" title="WATCH IT WORK" dek="Eight short videos. No sound, just captions." />
			{TUTORIALS.map((t) => (
				<section key={t.slug} id={t.slug} className="hause-grid items-start gap-y-8 py-16 border-t" style={{ borderColor: "var(--color-mist)" }}>
					<div className="col-span-12 lg:col-span-4">
						<p className="voice-evidence text-sm opacity-70">{t.where}</p>
						<h2 className="voice-editorial text-4xl leading-none mt-3">{t.title}</h2>
						<p className="voice-system text-lg opacity-85 mt-4">{t.text}</p>
					</div>
					<div className="col-span-12 lg:col-span-8 min-w-0"><Video slug={t.slug} /></div>
				</section>
			))}
			<Connection text="Your turn." links={[{ href: "/explorer", label: "TRY IT IN YOUR BROWSER" }, { href: "/get-started", label: "PUT IT ON YOUR COMPUTER" }, { href: "/workbench", label: "GET THE MAC APP" }]} />
		</main>
	);
}
