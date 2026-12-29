import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Measured } from "@/components/Exhibit";
import { Step, Terms } from "@/components/Plain";
import { Stability } from "@/components/Stability";
import runs from "@/data/runs.json";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "Move from Knotrail v0.8 or Earlier", description: "Sessions and archives saved by v0.8 are not converted. Graphs, histories and repositories are, with a small program. What to do with each old file, command and piece of code.", alternates: { canonical: "/from-0-8" } };
const LINE = { borderColor: "var(--color-mist)" };
/** The line of the converter's report that a reader has to compare, from a real conversion. */
const made = JSON.parse(runs.older.convert[1].out) as { branch: string; revisions: { commit: string; root: string }[]; bytes_before: number };
const REPORT = `"branch": "${made.branch}"\n` + made.revisions.slice(0, 2).map((r) => `"commit": "${r.commit.slice(0, 16)}…", "root": "${r.root.slice(0, 16)}…"`).join("\n") + `\n… ${made.revisions.length} versions`;
const FILES: [string, string][] = [
	["A graph, .ktr", "Converted. It becomes the first version in a new repository."],
	["A history, .db", "Converted. Each version becomes a commit on main, and comes back byte for byte before it is accepted."],
	["A repository of v0.4 to v0.8", "Converted, with the same branches, the same notes and every version that a branch reaches."],
	["Sessions and archives", "Not converted. v0.8.0 still reads those that v0.4.2 or later wrote. Older ones need v0.7.7."],
];
const CODE: [string, string][] = [
	["compute::Archive", "compute::Sessions. It saves into the repository of the graph. Open that with Durability::Device, which is what Archive always did."],
	["snapshot and journal", "ordered2. load builds a first version from a complete graph, and commit and publish add the next."],
	["Query::inspect", "Query::run, on a graph of a repository."],
	["Operations::method", "Operations::methods, which also names all of them together."],
	["Codec", "Needs a version, which names how values are written."],
	["Error::Stale", "Now only means that something moved on. Damage is Error::Damaged, so don't try again in a loop."],
];

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-8 sm:pt-14 pb-14">
				<div className="col-span-12 lg:col-span-9 border-l-4 pl-6 py-2" style={{ borderColor: "var(--color-accent)" }}>
					<p className="voice-editorial text-3xl sm:text-5xl leading-tight">Sessions and archives saved by v0.8 are not converted.</p>
					<p className="voice-system text-lg leading-relaxed opacity-85 mt-5">v0.9 and later don&apos;t read them, and there is no tool that does it for you. If you need one, keep v0.8.0 beside the new version and finish there, or give the new version the same information again from the start.</p>
				</div>
				<h1 className="col-span-12 voice-editorial text-4xl sm:text-6xl leading-none mt-14">Move from v0.8.</h1>
				<p className="col-span-12 md:col-span-8 voice-system text-lg sm:text-xl leading-relaxed opacity-85">v0.9 was a clean break. Since then there is one kind of file, and older ones don&apos;t open. Graphs and their histories can be turned into the new kind. Your old files are only read, and stay as they are.</p>
			</header>
			<section className="hause-grid gap-y-8 py-20 border-t" style={LINE}><h2 className="col-span-12 lg:col-span-4 voice-editorial text-4xl sm:text-5xl leading-none">Which file is it?</h2><div className="col-span-12 lg:col-span-8"><Terms items={FILES} /></div></section>
			<div className="py-12 border-t" style={LINE}>
				<Step n={1} title="Ask the new version what it is" why="If you aren't sure, let the new version look at the file. It says what it is and what to do, and changes nothing." />
				<section className="hause-grid pb-6"><div className="col-span-12 md:col-start-2 md:col-span-9 sm:pl-20 min-w-0"><CodeBlock kind="shell" code="knotrail inspect history.db" output={runs.older.refused[1].out} name="the question" /></div></section>
				<Step n={2} title="Make a copy" why="Close every program that uses the old file. Then copy it, with all files beside it whose names begin the same way." />
				<Step n={3} title="Build the converter" why="The converter isn't on crates.io. You build it from the source, with the same tools that install Knotrail." code={`git clone --branch v${VERSION} https://github.com/chrishayuk/knotrail\ncd knotrail\ncargo build --locked --manifest-path convert/Cargo.toml`} result={<>It is then at <code className="voice-evidence">convert/target/debug/knotrail-convert</code>.</>} />
				<Step n={4} title="Convert" why="Name the old file and a new one. It makes each version again and compares. If one doesn't come out the same, it stops and there is no new file." code="convert/target/debug/knotrail-convert history.db new.db" />
				<Step n={5} title="Read the report" why="It lists every branch and version, with the old name, called root, and the new one, called commit. It also says what stays only in the old file. Old files couldn't notice a lost branch, so check that all of yours are there." />
				<section className="hause-grid pb-6"><div className="col-span-12 md:col-start-2 md:col-span-9 sm:pl-20 min-w-0"><CodeBlock code={REPORT} name="a part of a real report" /></div></section>
				<Step n={6} title="Check the new file, and keep the old one" why="Keep it as long as you may need a session, or anything else that the report says was left behind." code="knotrail audit new.db 1000" />
			</div>
			<section id="commands" className="hause-grid gap-y-4 pt-20 border-t scroll-mt-24" style={LINE}><h2 className="col-span-12 voice-editorial text-4xl sm:text-5xl leading-none">The commands.</h2><p className="col-span-12 md:col-span-8 voice-system text-lg opacity-85">Name the repository, then a branch such as main, or a commit.</p></section>
			<Measured doc="cli" heading="Files of earlier versions" nth={2} caption="Before and now" />
			<section id="code" className="hause-grid gap-y-8 py-20 border-t scroll-mt-24" style={LINE}><div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">Your Rust code.</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-6">These are the changes of v0.9 that most programs meet. The changelog marks every breaking one. Then read <Link href="/from-0-9#code" className="underline underline-offset-4">what v0.10 changed</Link>.</p><Link href="/docs/changelog" className="voice-system text-base inline-block border-b pb-1 mt-5" style={{ borderColor: "var(--color-accent)" }}>The changelog →</Link></div><div className="col-span-12 lg:col-span-8"><Terms items={CODE} /></div></section>
			<section className="hause-grid gap-y-6 py-20 border-t" style={LINE}><h2 className="col-span-12 lg:col-span-4 voice-editorial text-4xl leading-none">Set a limit.</h2><p className="col-span-12 lg:col-span-8 voice-system text-lg leading-relaxed opacity-85">A long session without a limit on kept results opens more slowly than it did in v0.8.0. Give Sessions::of a limit in bytes. <Link href="/measurements#kept-results" className="underline underline-offset-4">How to choose one</Link>.</p></section>
			<Stability guide={false} />
			<Connection text="Why change the files at all?" links={[{ href: "/from-0-9", label: "MOVE FROM V0.9" }, { href: "/new-in-0-9", label: "WHAT WAS NEW IN V0.9" }, { href: "/file-format", label: "ONE FILE FOR ALL OF IT" }, { href: "/docs/storage-format", label: "THE OLD FILES, BYTE BY BYTE" }, { href: "/docs/cli#files-of-earlier-versions", label: "THE GUIDE: FILES OF EARLIER VERSIONS" }]} />
		</main>
	);
}
