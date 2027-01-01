import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Step, Terms } from "@/components/Plain";
import { Stability } from "@/components/Stability";

export const metadata: Metadata = { title: "Move from Knotrail v0.9 to v0.10", description: "Files of v0.9.0 open without conversion. What the first save does, which calls changed, and how to find and repair what two faults of v0.9.0 may have left behind.", alternates: { canonical: "/from-0-9" } };
const LINE = { borderColor: "var(--color-mist)" };
const ACCENT = { borderColor: "var(--color-accent)" };
const FILES: [string, string][] = [
	["A file of v0.9.0", "Opens as it is. Nothing is converted."],
	["Back to v0.9.0", "It opens files that v0.10 wrote. There are two new tables that it leaves alone. That can cost work later, and changes no answer by itself."],
	["After a wrong result", "Then don't go back. v0.9.0 doesn't know of the doubt, and goes on learning from graphs that may be wrong. Move every program that uses the file to v0.10.2 or later, before anything else is written."],
	["A save that is refused", "If a result was found to be wrong and v0.9.0 has saved results since, v0.10.2 and later refuse to save into the file until you drop them. Nothing is written then. The page about doubt says how to go on."],
	["The first save", "It has the whole file checked once, because it adds the two tables. For 1 GB that took 0.7 seconds on a quiet Mac, and up to 9 on a busy one. No other program can write to the file in that time."],
	["Files from before v0.9", "They still need the converter."],
];
const CODE: [string, string][] = [
	["Options", "Has two new fields, held_ticks and held_evidence. Set held_ticks only with v0.10.1 or later, because v0.10.0 could learn wrong graphs with it. If your code names every field, end it with ..Options::DEFAULT."],
	["Session::observed", "Each item is a Result now, because what was observed may have to be read from the file again."],
	["Refusal::Doubtful", "Every change to a graph that learned is refused once a result in the file was found wrong. Evolution::learn_again is the way out."],
	["Refusal::NoProgress", "A limit is too small for even the next step. It says what that step needs. Before, this was Refusal::Budget, and trying again did not help."],
	["Error::Incomplete", "The store lacks a part, so nobody can say whether something exists. Error::Missing now only means that it is not there. Load the repository again and repeat the call."],
	["Error::Lost", "A result was let go and can be worked out again. Some calls said Missing for that."],
	["Spent::restoring", "Results that Sessions::forget_results or a recovery dropped now count as ordinary work when they are worked out again. So a limit on ordinary work can refuse a call that passed in v0.9.0. Session::owes tells you beforehand."],
	["Refusal::Stuck", "New, and a fault of Knotrail if you ever see it. Please report it."],
];

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-8 sm:pt-14 pb-14">
				<h1 className="col-span-12 voice-editorial text-5xl sm:text-7xl leading-none">Move from v0.9.</h1>
				<p className="col-span-12 md:col-span-8 voice-system text-lg sm:text-xl leading-relaxed opacity-85">Your files open as they are. Some calls in the library changed. And two faults of v0.9.0 may have left something behind, so look for that first. Coming from an older version? <Link href="/from-0-8" className="underline underline-offset-4">Read about v0.8</Link>.</p>
			</header>
			<section id="files" className="hause-grid gap-y-8 py-20 border-t scroll-mt-24" style={LINE}><h2 className="col-span-12 lg:col-span-4 voice-editorial text-4xl sm:text-5xl leading-none">Your files.</h2><div className="col-span-12 lg:col-span-8"><Terms items={FILES} /><p className="voice-system text-base mt-6"><Link href="/doubt#refused" className="underline underline-offset-4">A save was refused</Link>, and what to do then.</p></div></section>
			<div className="py-12 border-t" style={LINE}>
				<Step n={1} title="Install v0.11.0" why="This replaces the command line tool. It doesn't touch your files." code="cargo install --locked knotrail-cli" />
				<Step n={2} title="Check each file" why="Close every program that uses it. The audit reads all of the file and writes nothing. The 1000 is the most versions it may check." code="knotrail audit shop.db 1000" />
				<Step n={3} title="Make a backup" why={<>Do it with v0.11.0, before the first save. It checks the original first. v0.9.0 could copy a damaged file and say that all was well. <Link href="/recovery#backup" className="underline underline-offset-4">How to make one</Link>.</>} />
				<Step n={4} title="Move your program" why="Then change the calls below, if your program uses them." code="cargo add knotrail@0.11.0 --features compute,sqlite" />
			</div>
			<section id="faults" className="hause-grid gap-y-10 py-20 border-t scroll-mt-24" style={LINE}>
				<div className="col-span-12"><h2 className="voice-editorial text-4xl sm:text-6xl leading-none">Two faults of v0.9.0.</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-6 max-w-3xl">Both are repaired in v0.10. But a file that v0.9.0 wrote may still carry the damage. Both need special circumstances, so most files will have neither.</p></div>
				<div id="left-out" className="col-span-12 lg:col-span-6 border-t pt-6 scroll-mt-24 voice-system text-base sm:text-lg leading-relaxed" style={ACCENT}>
					<h3 className="voice-editorial text-3xl sm:text-4xl leading-tight">A save that left versions out.</h3>
					<p className="opacity-85 mt-5"><strong>When.</strong> A graph that learns was moved, with <code>rebase</code>, onto a version that it had learned itself, and two or more versions up to that one had not been saved yet. The save said that it was done, and left some out.</p>
					<p className="opacity-85 mt-4"><strong>How to tell.</strong> The audit says that a saved session is damaged. v0.10 often refuses to open it, and names what is missing.</p>
					<p className="opacity-85 mt-4"><strong>What to do.</strong> What the graph was told is still in the file. With the same operations, the missing versions can be learned again in a copy, under the same names. Backups copy this damage, so check older ones too.</p>
					<Link href="/docs/compute#commits-that-v090-left-out" className="inline-block border-b pb-1 mt-5" style={ACCENT}>The rescue, step by step →</Link>
				</div>
				<div id="two-copies" className="col-span-12 lg:col-span-6 border-t pt-6 scroll-mt-24 voice-system text-base sm:text-lg leading-relaxed" style={ACCENT}>
					<h3 className="voice-editorial text-3xl sm:text-4xl leading-tight">One session, saved into two copies.</h3>
					<p className="opacity-85 mt-5"><strong>When.</strong> A program worked out results only on demand. Its file was copied while it ran, and the same running session was then saved into both. The second copy could lack results without saying so, and the next value could be wrong.</p>
					<p className="opacity-85 mt-4"><strong>How to tell.</strong> No check finds it. You have to know whether it was done.</p>
					<p className="opacity-85 mt-4"><strong>What to do.</strong> Close the running session first, and copy the file. If the graph always stays the same, call <code>Sessions::forget_results</code> for that file and open the session again. It works everything out from what it was told. If it has a checkpoint, have that checked again too. If the graph learns, this is not enough. Take <Link href="/docs/compute#if-you-do-not-trust-the-saved-results" className="border-b" style={ACCENT}>all of these steps</Link>.</p>
					<Link href="/docs/compute#one-session-saved-into-two-copies" className="inline-block border-b pb-1 mt-5" style={ACCENT}>All the conditions, in the guide →</Link>
				</div>
			</section>
			<section id="code" className="hause-grid gap-y-8 py-20 border-t scroll-mt-24" style={LINE}><div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">Your Rust code.</h2><p className="voice-system text-lg leading-relaxed opacity-85 mt-6">These are the changes that most programs meet. The changelog marks every breaking one. The errors have names of their own in Python and C too.</p><Link href="/docs/changelog" className="voice-system text-base inline-block border-b pb-1 mt-5" style={ACCENT}>The changelog →</Link></div><div className="col-span-12 lg:col-span-8 min-w-0"><Terms items={CODE} /><div className="mt-8"><CodeBlock kind="code" name="options that survive new fields" code={"let options = Options {\n    workers: 4,\n    ..Options::DEFAULT\n};"} /></div></div></section>
			<section className="hause-grid gap-y-6 py-20 border-t" style={LINE}><h2 className="col-span-12 lg:col-span-4 voice-editorial text-4xl leading-none">Audit now and then.</h2><p className="col-span-12 lg:col-span-8 voice-system text-lg leading-relaxed opacity-85">A save in v0.10 reads less than one in v0.9.0. So it can go on for a while in a file with old damage that v0.9.0 would have refused at once. In trials it was noticed up to 320 saves later. Nothing that was told was lost, but in 4 of them a small file could not be opened afterwards. Run <code>knotrail audit</code> from time to time, and before a backup replaces an older one.</p></section>
			<Stability guide={false} />
			<Connection text="And what do you get for it?" links={[{ href: "/new-in-0-10", label: "WHAT WAS NEW IN V0.10" }, { href: "/memory", label: "HOLD LESS IN MEMORY" }, { href: "/doubt", label: "LEARNED FROM A MISTAKE" }, { href: "/from-0-8", label: "MOVE FROM V0.8" }]} />
		</main>
	);
}
