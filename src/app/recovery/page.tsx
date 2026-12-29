import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Measured } from "@/components/Exhibit";
import { Terms } from "@/components/Plain";
import { RecoveryPicture } from "@/components/RecoveryPicture";
import { RECORDED_AT, RECOVERS, WHAT_HAPPENS } from "@/data/recovery";

export const metadata: Metadata = { title: "When Something Goes Wrong: Damage, Backup and Recovery", description: "A program that is killed while it saves, results that are gone or wrong, a damaged file: what Knotrail does in each case, recorded from the engine, and what it cannot notice.", alternates: { canonical: "/recovery" } };
const LINE = { borderColor: "var(--color-mist)" };
const RULES: [string, string][] = [
	["1. Keep what was told.", "What somebody told it can't be worked out from anything else. So it is never thrown away to make room, and never replaced by a guess."],
	["2. Never a wrong answer in silence.", "If a part doesn't fit its fingerprint, it isn't used."],
	["3. Repair only what follows.", "Results can be worked out again, so they are. Nothing else is repaired by itself."],
	["4. Refuse clearly.", "If it can't go on safely, it says what is damaged, and leaves the file as it is."],
];
const BACKUP = `use knotrail::ordered2::{Durability, Repository, Verify};
use std::path::Path;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let shop = Repository::open(Path::new("shop.db"), Durability::Device)?;
    let copy = shop.backup(Path::new("backup.db"))?;
    // Read all of the copy once, and look where its branches end.
    copy.load(Verify::Now)?;
    println!("{:?}", copy.branches()?);
    Ok(())
}`;
const RECOVER = `let (new, done) = Repository::recover(
    Path::new("damaged.db"), Path::new("recovered.db"))?;
println!("{done:?}");`;

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-8 sm:pt-14 pb-12">
				<h1 className="col-span-12 voice-editorial text-5xl sm:text-7xl leading-none">When something goes wrong.</h1>
				<p className="col-span-12 md:col-span-8 voice-system text-lg sm:text-xl leading-relaxed opacity-85">Programs crash, and disks go bad. Choose what breaks, then press the button to see what Knotrail does about it.</p>
			</header>
			<section className="pb-20 sm:pb-28" aria-label="Break it and see"><RecoveryPicture scenarios={WHAT_HAPPENS} source={RECORDED_AT} /></section>
			<section className="hause-grid gap-y-10 py-20 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-5xl leading-none">Four rules, in this order.</h2>
				{RULES.map(([title, text]) => <div key={title} className="col-span-12 sm:col-span-6 lg:col-span-3"><h3 className="voice-editorial text-2xl">{title}</h3><p className="voice-system text-base leading-relaxed opacity-85 mt-3">{text}</p></div>)}
			</section>
			<section id="backup" className="hause-grid gap-y-10 py-20 border-t scroll-mt-24" style={LINE}>
				<div className="col-span-12 lg:col-span-5"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">Make a backup.</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-6">It is the only thing that helps against every kind of damage. Don&apos;t copy the .db file by itself, because newer or older parts may lie in files beside it. Let Knotrail make the copy. Since v0.10 it has the whole original checked first, and refuses if anything but saved results or an index may be damaged. The copy gets its name when it is complete, so an interrupted backup never looks like a finished one.</p><p className="voice-system text-lg leading-relaxed opacity-85 mt-4">There is no command for this. It is a call in the library.</p></div>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 min-w-0"><CodeBlock code={BACKUP} name="a backup in Rust" />{RECOVERS && <><p className="voice-system text-base leading-relaxed opacity-85 mt-8 mb-3">Without a backup, this may help. It makes a new file from a damaged one, if only the order of rows, an index or saved results are wrong. Otherwise it refuses, also if a page can&apos;t be read or a saved session isn&apos;t whole. There is no command for it.</p><CodeBlock code={RECOVER} name="a recovery in Rust" /></>}</div>
			</section>
			<section id="check" className="hause-grid gap-y-8 py-20 border-t scroll-mt-24" style={LINE}>
				<div className="col-span-12 lg:col-span-5"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">Check the whole file.</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-6">Ordinary work checks the parts that it reads. Damage in a part that nobody has read stays unseen. An audit reads all of it. Run one before a long calculation, and after you copied or restored a file. Run it on the original too, and not only on the backup. It finds more than the check that a backup makes, and some damage can no longer be seen in the copy. Keep each backup until the next one has passed.</p></div>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 min-w-0"><CodeBlock kind="shell" code="knotrail audit shop.db 1000" name="the audit" /><p className="voice-system text-base opacity-75 mt-3">The 1000 is the most versions it may check.</p></div>
			</section>
			<section id="limits" className="hause-grid gap-y-8 py-20 border-t scroll-mt-24" style={LINE}>
				<h2 className="col-span-12 lg:col-span-4 voice-editorial text-4xl sm:text-5xl leading-none">What it can&apos;t promise.</h2>
				<div className="col-span-12 lg:col-span-8"><Terms items={[
					["A power cut", "A program that is killed is not the same as a computer that loses power. The disk may still hold back what it said it had written. This was simulated, and thousands of states that such a disk could be left in were opened and checked. Nobody has tried it on a real device. The full simulation was not run again for this release, and has to be before 1.0."],
					["The two settings", "Durability::Device asks the disk to finish before a save counts. Durability::System doesn't, and is quicker. With it, a power cut on a Mac can take the newest saves away without an error."],
					["An older copy", "If somebody puts last week's file in place of today's, nothing in it is wrong. The same goes for a lost end of the -wal file. Only a commit that you wrote down somewhere else tells you."],
					["Unread damage", "If the file itself is broken and nobody has noticed, an ordinary save can lose data, also older data. That is outside what Knotrail promises. And since v0.10 a save no longer reads the whole record each time, so some old damage is noticed later than before. An audit finds it. Run one from time to time."],
					["A dying disk", "Knotrail can't make a disk return what it no longer has. Keep the backup on another one."],
				]} /></div>
			</section>
			<Measured doc="ordered2" heading="What faults do" caption="Every fault that the tests cause, and what came of it" note="From the guide, word for word. The faults at every step of saving were tried on macOS. Windows and network file systems were not tried." />
			<section className="hause-grid py-16 border-t" style={LINE}><p className="col-span-12 md:col-span-8 voice-system text-lg leading-relaxed opacity-85">Is the answer right, is it still there, and can the next version read it? Those are <Link href="/conformance#three-promises" className="underline underline-offset-4">three different promises</Link>, each with its own evidence.</p></section>
			<section className="hause-grid py-16 border-t" style={LINE}><p className="col-span-12 md:col-span-8 voice-system text-lg leading-relaxed opacity-85">A result can be whole and still be wrong, because the step that made it was. Once that is found, a graph that learned from it <Link href="/doubt" className="underline underline-offset-4">stays in doubt until it has learned again</Link>. If you only suspect it, <Link href="/memory#recover" className="underline underline-offset-4">it takes more than one check</Link>.</p></section>
			<Connection text="Why can results be thrown away at all?" links={[{ href: "/evidence", label: "WHAT KNOTRAIL REMEMBERS" }, { href: "/forget", label: "FORGET EVERYTHING YOU CAN" }, { href: "/docs/ordered2#what-faults-do", label: "THE GUIDE: WHAT FAULTS DO" }]} />
		</main>
	);
}
