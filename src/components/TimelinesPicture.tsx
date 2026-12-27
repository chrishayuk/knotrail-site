"use client";

import { useEffect, useState } from "react";
import { swap as sound } from "@chrishayuk/hause/sound";
import { timed } from "@/components/Behind";
import { Stage } from "@/components/Stage";
import { FAIR, MOST_DAYS, STEPS_A_DAY, timelines, type Cafe, type Day, type Timelines } from "@/lib/timelines";

const A = "var(--color-accent)", QUIET = "var(--color-mist)", BAD = "var(--color-status-refuted)";
const NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const FULL = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const name = (day: number) => NAMES[day % 7] + (day >= 7 ? " 2" : "");
const full = (day: number) => (day >= 7 ? "the second " : "") + FULL[day % 7];
const pounds = (pence: number) => (pence < 0 ? "−" : "") + "£" + (Math.abs(pence) / 100).toLocaleString("en-GB", { maximumFractionDigits: 0 });
const time = (ms: number) => (ms < 1 ? "under 1 ms" : `${Math.round(ms)} ms`);
const same = (a: Day | undefined, b: Day | undefined) => JSON.stringify(a) === JSON.stringify(b);
type Said = { what: "start" | "day" | "supplier" | "fair" | "orders"; day: number; ms: number; line: number };

/** A café's fortnight, twice. Knotrail itself works out both, compiled for the browser. */
export function TimelinesPicture() {
	const [play, setPlay] = useState<Timelines | null>(null);
	const [failed, setFailed] = useState(false);
	const [cafe, setCafe] = useState<Cafe | null>(null);
	const [work, setWork] = useState<Cafe["work"]>();
	const [at, setAt] = useState(0);
	const [said, setSaid] = useState<Said>({ what: "start", day: 0, ms: 0, line: 0 });
	useEffect(() => {
		let gone = false;
		timelines().then((t) => { if (gone) return; let c = t.restart(); for (let d = 0; d < 5; d++) c = t.nextDay(); setPlay(t); setCafe(c); setAt(1); }).catch(() => !gone && setFailed(true));
		return () => { gone = true; };
	}, []);
	if (failed) return <p className="voice-system text-lg">This browser couldn&apos;t load the demo. Reload the page, or try another browser.</p>;
	const days = cafe?.days ?? 0, two = (cafe?.lines.length ?? 0) > 1, over = days >= MOST_DAYS;
	const act = (what: Said["what"], run: (t: Timelines) => Cafe, day = at, line = 0) => {
		if (!play) return;
		const [next, ms] = timed(() => run(play));
		setCafe(next); setWork(next.work); setSaid({ what, day, ms, line }); sound();
	};
	const next = () => { if (!over) act("day", (t) => t.nextDay(), days); };
	const supplier = () => act("supplier", (t) => t.supplier(at));
	const fair = () => act("fair", (t) => t.fair(at));
	const orders = (line: number) => { if (cafe?.lines[line]) act("orders", (t) => t.orderFrom(line, !cafe.lines[line].far), at, line); };
	const again = () => { if (!play) return; let c = play.restart(); for (let d = 0; d < 5; d++) c = play.nextDay(); setCafe(c); setWork(undefined); setAt(1); setSaid({ what: "start", day: 0, ms: 0, line: 0 }); };
	const move = (by: number) => setAt((d) => Math.max(0, Math.min(days - 1, d + by)));
	const [first, second] = cafe?.lines ?? [];
	const apart = two ? first.days.findIndex((d, i) => !same(d, second.days[i])) : -1;
	const ran = work?.ran.reduce((a, b) => a + b, 0) ?? 0, kept = work?.kept.reduce((a, b) => a + b, 0) ?? 0, alone = work ? work.ran.filter((n, i) => n + work.kept[i] === 0).length : 0;
	const turned = (line: number) => cafe?.lines[line]?.days.reduce((n, d) => n + d.turnedAway, 0) ?? 0;
	const total = (line: number) => cafe?.lines[line]?.days[days - 1]?.total ?? 0;
	const title = !cafe ? "One moment." : said.what === "start" ? "Monday to Friday so far." : said.what === "day" ? `${FULL[said.day % 7]} has passed${two ? ", twice" : ""}.` : said.what === "orders" ? `${said.line ? "The other" : "The first"} timeline orders from ${cafe.lines[said.line].far ? "far away" : "nearby"} next.` : apart < 0 ? "The same again." : work?.copied ? "Now there are two." : "Another past again.";
	const says = !cafe ? "" : said.what === "start" ? "The café orders its beans nearby. They cost more and come the next morning. Pick a day, and say that something else happened on it."
		: said.what === "day" ? (two ? "People wanted the same in both. What each timeline had on the shelf, and where it ordered, is its own." : "Nobody was turned away. Go back to a day and change it.")
		: said.what === "orders" ? "That is a decision for the days to come. It changes nothing that has passed."
		: `${said.what === "supplier" ? `From ${full(said.day)} on, orders went ${second?.days[said.day].far ? "to the far supplier: cheaper, and a day slower" : "to the near supplier again"}.` : `On ${full(said.day)} ${second?.days[said.day].wanted !== first.days[said.day].wanted ? `a street fair brought ${FAIR} more people` : "there was no fair after all"}.`} Knotrail worked out ${ran} of ${days * STEPS_A_DAY} steps again in ${time(said.ms)}${kept ? `, found ${kept} still good` : ""}${alone ? ` and left ${alone} ${alone === 1 ? "day" : "days"} alone` : ""}. ${apart < 0 ? "Both timelines are the same again." : `The first timeline is untouched. They part on ${full(apart)}.`}${work?.copied ? ` Giving the second timeline the same past took ${work.copied} steps first.` : ""}`;
	const cell = (line: number, day: number) => {
		const d = cafe?.lines[line]?.days[day], other = cafe?.lines[1 - line]?.days[day];
		if (!d) return <div key={day} className="border min-h-28" style={{ borderColor: QUIET, opacity: 0.25 }} />;
		const differs = two && !same(d, other), touched = line === 1 && work && work.ran[day] > 0;
		return (
			<button key={day} onClick={() => setAt(day)} aria-label={`${name(day)}, timeline ${line + 1}: ${d.served} served, ${d.turnedAway} turned away, ${d.left} left, ${d.ordered} ordered ${d.orderedFar ? "far away" : "nearby"}`} className="border-2 p-1.5 text-left min-h-28 voice-system text-[0.8125rem] leading-tight" style={{ borderColor: day === at ? A : differs ? "var(--fg)" : QUIET, background: touched ? "color-mix(in srgb, var(--color-accent) 16%, transparent)" : "transparent", transition: "background var(--motion-considered) var(--ease-hause)" }}>
				<span className="voice-editorial text-2xl block leading-none">{d.served}</span>
				<span className="block mt-1" style={{ color: d.turnedAway ? BAD : undefined, opacity: d.turnedAway ? 1 : 0.6 }}>{d.turnedAway ? `${d.turnedAway} turned away` : "all served"}</span>
				<span className="block opacity-75">{d.left} left</span>
				<span className="block opacity-75">{d.ordered ? `+${d.ordered} ${d.orderedFar ? "far" : "near"}` : "no order"}</span>
			</button>
		);
	};
	const row = (line: number) => (
		<>
			<div className="voice-system text-sm leading-tight pr-2 self-center">
				<span className="voice-evidence text-xs block" style={{ color: line ? A : undefined }}>{line ? "WHAT IF" : "AS IT WAS"}</span>
				<span className="voice-editorial text-2xl block mt-1">{pounds(total(line))}</span>
				<span className="block opacity-75">{turned(line)} turned away</span>
			</div>
			{Array.from({ length: MOST_DAYS }, (_, day) => cell(line, day))}
		</>
	);
	const button = "voice-system text-lg min-h-14 px-6";
	return (
		<Stage keys={[{ key: " ", label: "next day", run: next }, { key: "ArrowLeft", label: "a day back", run: () => move(-1) }, { key: "ArrowRight", label: "a day on", run: () => move(1) }, { key: "s", label: "other supplier from that day", run: supplier }, { key: "c", label: "street fair on that day", run: fair }, { key: "1", label: "first timeline's next orders", run: () => orders(0) }, { key: "2", label: "second timeline's", run: () => orders(1) }, { key: "r", label: "start again", run: again }]}>
			<div className="overflow-x-auto pb-2">
				<div className="grid gap-1.5" style={{ gridTemplateColumns: `7rem repeat(${MOST_DAYS}, minmax(4.2rem, 1fr))`, minWidth: "68rem" }}>
					<div />
					{Array.from({ length: MOST_DAYS }, (_, day) => <div key={day} className="voice-evidence text-xs px-1" style={{ color: day === at ? A : undefined, opacity: day < days ? 1 : 0.4 }}>{name(day).toUpperCase()}<span className="block opacity-75">{cafe && day < days ? `${first.days[day].wanted}${two && second.days[day].wanted !== first.days[day].wanted ? "/" + second.days[day].wanted : ""} WANT` : " "}</span></div>)}
					{row(0)}
					{two && row(1)}
					{two && work && <><div className="voice-evidence text-xs self-center opacity-75">STEPS RUN AGAIN</div>{Array.from({ length: MOST_DAYS }, (_, day) => <div key={day} className="voice-evidence text-xs px-1" style={{ color: work.ran[day] ? A : undefined, opacity: day < work.ran.length ? 1 : 0 }}>{work.ran[day] ?? 0}/{STEPS_A_DAY}</div>)}</>}
				</div>
			</div>
			<div aria-live="polite" className="sm:min-h-40 mt-6">
				<p className="voice-evidence text-sm" style={{ color: A }}>{cafe ? `${days} ${days === 1 ? "DAY" : "DAYS"} · ${name(at).toUpperCase()} PICKED` : "LOADING"}</p>
				<p className="voice-editorial text-4xl leading-none mt-3">{title}</p>
				<p className="voice-system text-lg leading-relaxed opacity-85 mt-4 max-w-3xl">{says}</p>
			</div>
			<p className="voice-evidence text-sm mt-6">CHANGE {name(at).toUpperCase()}, IN THE SECOND TIMELINE</p>
			<div className="flex flex-wrap gap-3 mt-3">
				<button onClick={supplier} disabled={!cafe} className={button + " font-medium"} style={{ background: A, color: "var(--color-ink)" }}>Order from the {(second ?? first)?.days[at]?.far ? "near" : "far"} supplier from {name(at)}</button>
				<button onClick={fair} disabled={!cafe} className={button + " border"} style={{ borderColor: QUIET }}>{two && second.days[at]?.wanted !== first?.days[at]?.wanted ? "No fair after all" : `A street fair on ${name(at)}`}</button>
			</div>
			<p className="voice-evidence text-sm mt-8">GO ON</p>
			<div className="flex flex-wrap gap-3 mt-3">
				<button onClick={next} disabled={!cafe || over} className={button + " border-2"} style={{ borderColor: A, opacity: over ? 0.4 : 1 }}>{over ? "Two weeks are up" : `Next day: ${name(days)}`}</button>
				{cafe?.lines.map((line, i) => <button key={i} onClick={() => orders(i)} aria-pressed={line.far} className={button + " border"} style={{ borderColor: QUIET }}>{two ? (i ? "What if: " : "As it was: ") : ""}next orders {line.far ? "far away" : "nearby"}</button>)}
				<button onClick={again} disabled={!cafe} className={button + " border"} style={{ borderColor: QUIET }}>Start again</button>
			</div>
			<a href="https://github.com/chrishayuk/knotrail-site/blob/main/playground/timelines/src/lib.rs" className="voice-system text-lg inline-block border-b pb-1 mt-8" style={{ borderColor: A }}>Read the Rust behind it →</a>
		</Stage>
	);
}
