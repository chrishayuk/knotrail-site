import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Terms } from "@/components/Plain";
import { Stability } from "@/components/Stability";

export const metadata: Metadata = { title: "What Is New in Knotrail v0.11", description: "An experiment that keeps a stored graph in a third of the space or less, with every identity unchanged. What is new in Knotrail v0.11, what it costs, and how to go back.", alternates: { canonical: "/new" } };
const LINE = { borderColor: "var(--color-mist)" };

function Part({ id, title, children }: { id: string; title: string; children: ReactNode }) {
	return (
		<section id={id} className="hause-grid gap-y-6 py-16 border-t scroll-mt-24" style={LINE}>
			<h2 className="col-span-12 lg:col-span-4 voice-editorial text-4xl sm:text-5xl leading-none">{title}</h2>
			<div className="col-span-12 lg:col-span-8 min-w-0 voice-system text-lg leading-relaxed opacity-85 space-y-4">{children}</div>
		</section>
	);
}
function Figures({ head, rows }: { head: string[]; rows: string[][] }) {
	return (
		<div className="overflow-x-auto"><table className="w-full text-base">
			<thead><tr className="opacity-75">{head.map((h, n) => <th key={h} scope="col" className={"font-normal py-2 pr-3 " + (n ? "text-right" : "text-left")}>{h}</th>)}</tr></thead>
			<tbody>{rows.map(([what, ...values]) => <tr key={what} className="border-t" style={LINE}><th scope="row" className="font-normal text-left py-3 pr-3">{what}</th>{values.map((v, n) => <td key={n} className="text-right py-3 pr-3 whitespace-nowrap">{v}</td>)}</tr>)}</tbody>
		</table></div>
	);
}

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-8 sm:pt-14 pb-16">
				<p className="col-span-12 voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>WHAT IS NEW · V0.11</p>
				<h1 className="col-span-12 voice-editorial text-5xl sm:text-7xl leading-none mt-4">The same graph, in far less space.</h1>
				<p className="col-span-12 md:col-span-8 voice-system text-lg sm:text-xl leading-relaxed opacity-85">Knotrail can now store a graph in a compact form. Every part of it can still be read, changed and traced by itself, and keeps the identity it had. It is an experiment, and off unless you ask for it.</p>
			</header>
			<Part id="compact" title="Say a thing once.">
				<p>A graph of many small facts repeats itself: the same labels, the same weights, numbers that lie close together. The compact form keeps such things once, and puts each piece together again when it is read. Then it compares the piece with its digest. So nothing that was squeezed wrongly or damaged is taken for right.</p>
				<p>This is one graph of a program that uses Knotrail, with about 40 million nodes and 121 million connections:</p>
				<Figures head={["How it is stored", "Size"]} rows={[["As before", "15.4 GB"], ["Compact", "5.36 GB"], ["Compact, without its two indexes", "1.92 GB"]]} />
				<p>An index answers questions such as who uses a node. It follows from the rest, so it can be left out and built again. Until then, whatever needs it says so. That includes changing a connection.</p>
				<p>Graphs that keep large blocks of bytes gain little. Two others shrank by 1 and 6 percent.</p>
				<p><Link href="/docs/compact-storage" className="underline underline-offset-4">The guide, with all the figures</Link></p>
			</Part>
			<Part id="changes" title="Small changes stay small.">
				<p>A later change is kept as what differs from before. These are the bytes for each change, scattered over a graph of five million nodes, with a thousand changes in a commit:</p>
				<Figures head={["Changed", "v0.10", "Now", "Once compacted"]} rows={[["The weight of a connection", "6,708", "199", "126"], ["Where a connection leads", "15,069", "633", "469"]]} />
				<p>A commit with a single change takes more: 864 and 1,965 bytes. Every version can still be opened.</p>
			</Part>
			<Part id="before" title="Before you try it.">
				<ol className="list-decimal pl-6 space-y-4">
					<li><strong>Make a backup, and keep it.</strong> The compact form is an experiment and can change in the next version.</li>
					<li><strong>Move every program that uses the file first.</strong> A program without the feature refuses a compact file and changes nothing in it. So do v0.10 and the Mac app.</li>
					<li><strong>Turn the feature on.</strong><div className="mt-4"><CodeBlock kind="shell" name="in your program, and for the command line" code={"cargo add knotrail@0.11 --features dense\ncargo install --locked knotrail-cli --features dense"} /></div></li>
				</ol>
				<p>There is a way back: <code>Repository::compact</code> writes the usual form again, with the same identities.</p>
			</Part>
			<Part id="everybody" title="For everybody.">
				<p>These need no feature, and your files stay as they are.</p>
				<p><strong>The first commit takes less memory.</strong> With 590,000 nodes the peak fell from 1.79 to 1.02 GB.</p>
				<p><strong>Changing one connection of a node that has very many is quicker.</strong> With a million of them it took 0.25 to 0.45 seconds, where it was 2.7 to 9.2.</p>
				<p><strong>A whole graph can be read in one pass</strong> without keeping it in memory. That came with v0.10.3. <Link href="/new-in-0-10#visit" className="underline underline-offset-4">How it works</Link></p>
			</Part>
			<section id="costs" className="hause-grid gap-y-10 py-20 border-t scroll-mt-24" style={LINE}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">What it costs.</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-6">Every release should say this too.</p></div>
				<div className="col-span-12 lg:col-span-8"><Terms items={[
					["Damage takes more with it", "Pieces share a block. One damaged byte can take about five of them, and up to 64 later versions of each. Until the next compaction there is no such limit. It is always noticed before anything of it is used, and Knotrail names what is lost. It can also stop you from saving later changes. Nothing repairs it, so keep backups."],
					["Reading is more work", "Each piece is put together and checked when it is read."],
					["An index takes time to build", "If you left one out and need it, every connection has to be read and sorted once."],
					["An edit checks less", "In every form, an edit no longer looks at the index entries of connections that it leaves alone. Damage there is found by an audit, or when it is read."],
				]} /></div>
			</section>
			<Part id="from-0-10" title="Coming from v0.10?">
				<p>Nothing in your code has to change, and files go both ways as long as they are not made compact. If a result was once found to be wrong in a file, the advice for v0.10.2 still holds.</p>
				<p><Link href="/new-in-0-10" className="underline underline-offset-4">What was new in v0.10, with its repairs</Link></p>
			</Part>
			<Stability />
			<Connection text="Every change, with its reasons, is in the changelog." links={[{ href: "/docs/changelog", label: "THE CHANGELOG" }, { href: "/new-in-0-10", label: "WHAT WAS NEW IN V0.10" }, { href: "/from-0-9", label: "MOVE FROM V0.9" }, { href: "/record", label: "WHAT IS STILL OPEN" }]} />
		</main>
	);
}
