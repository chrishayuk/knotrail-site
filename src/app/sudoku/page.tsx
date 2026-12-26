import type { Metadata } from "next";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { SudokuPicture } from "@/components/SudokuPicture";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "A Sudoku That Explains Itself", description: "Add one number to a Sudoku and watch the rest follow. Press any number to see why it is there, or take yours out again. Knotrail runs in your browser.", alternates: { canonical: "/sudoku" } };
const LINE = { borderColor: "var(--color-mist)" };
const PARTS = [
	["When something changes", "One new number can settle another, which settles the next. Knotrail finds what a change touches and works only on that."],
	["When you ask why", "It keeps what each answer was based on. That's how this page can point at the squares."],
	["When you were wrong", "Take a number out and everything that rested on it goes too. A number that can't fit is refused before it spoils the board."],
];

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-10 pb-12 sm:pt-16">
				<div className="col-span-12 lg:col-span-9">
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>SUDOKU · EXPERIMENT</p>
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none mt-5">Add one number. Watch the rest follow.</h1>
					<p className="voice-system text-xl leading-relaxed opacity-85 mt-6 max-w-3xl">Knotrail is a free tool for programmers. It keeps track of what depends on what. A Sudoku is a good way to see that, because every number depends on others.</p>
				</div>
			</header>
			<section className="hause-grid pb-20"><div className="col-span-12 min-w-0"><SudokuPicture /></div></section>
			<section className="hause-grid gap-y-10 py-20 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-6xl leading-none">It isn&apos;t only for puzzles.</h2>
				{PARTS.map(([title, text]) => <div key={title} className="col-span-12 md:col-span-4"><h3 className="voice-editorial text-2xl sm:text-3xl">{title}</h3><p className="voice-system text-lg leading-relaxed opacity-85 mt-3">{text}</p></div>)}
				<p className="col-span-12 md:col-span-9 voice-system text-lg leading-relaxed opacity-85">Prices, schedules and program builds work the same way: change one thing, and other things have to change with it.</p>
			</section>
			<section className="hause-grid py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-3xl sm:text-4xl">What is real here?</h2>
				<p className="col-span-12 md:col-span-9 voice-system text-base leading-relaxed opacity-80 mt-4">All of it. This is Knotrail {VERSION} running in your browser, and nothing you do is sent anywhere. The Sudoku rules are a small program written for this page. They only fill in what must be true and never guess, so some hard puzzles stay stuck. Knotrail isn&apos;t a puzzle solver by itself, and the part used here is still an experiment.</p>
			</section>
			<Connection text="See it on something bigger." links={[{ href: "/playground", label: "THE PLAYGROUND" }, { href: "/how-it-works", label: "HOW IT WORKS" }, { href: "/get-started", label: "GET STARTED" }]} />
		</main>
	);
}
