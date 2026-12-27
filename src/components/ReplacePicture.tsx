"use client";

import { useEffect, useState } from "react";
import { refuse, swap } from "@chrishayuk/hause/sound";
import { Stage } from "@/components/Stage";
import { NEEDED, OFFERS, replace, sum, type Replace, type Sheet, type Trial } from "@/lib/replace";

const A = "var(--color-accent)", QUIET = "var(--color-mist)", FG = "var(--fg)";
const DISPLAY = { fontFamily: "var(--font-display)" }, SYSTEM = { fontFamily: "var(--font-system)" };
const FADE = "opacity var(--motion-considered) var(--ease-hause)";
const TO_ADD = [-1, 0, 1, 2, 3, 5];
const n = (value: number | null) => (value === null ? "nothing" : String(value).replace("-", "−"));
/** The steps as playground/replace/src/lib.rs numbers them: where each is drawn and what it does. */
const STEPS: [id: number, x: number, y: number, name: string, does: (x: number) => number][] = [
	[2, 135, 14, "x + 2", (x) => x + 2], [3, 270, 14, "squared", (x) => (x + 2) ** 2], [4, 202, 150, "x squared", (x) => x ** 2], [5, 405, 82, "minus", sum],
];
type Asked = { offer: number; inputs: number[]; trial: Trial; again: boolean };

/** Four steps and one that could take their place. Knotrail itself tries it, compiled for the browser. */
export function ReplacePicture() {
	const [play, setPlay] = useState<Replace | null>(null);
	const [failed, setFailed] = useState(false);
	const [sheet, setSheet] = useState<Sheet | null>(null);
	const [inputs, setInputs] = useState([2]);
	const [asked, setAsked] = useState<Asked | null>(null);
	useEffect(() => {
		let gone = false;
		replace().then((r) => { if (!gone) { setPlay(r); setSheet(r.restart()); } }).catch(() => !gone && setFailed(true));
		return () => { gone = true; };
	}, []);
	if (failed) return <p className="voice-system text-lg">This browser couldn&apos;t load the demo. Reload the page, or try another browser.</p>;
	const x = sheet?.x ?? 2, shown = sheet?.shown ?? 12, used = sheet?.published ?? -1, one = used >= 0, wrong = one && shown !== sum(x);
	const ran = (id: number) => Boolean(sheet?.ran.includes(id));
	const put = (next: number) => { if (play && Math.abs(next) <= 20) { const now = play.put(next); setSheet(now); if (now.published >= 0 && now.shown !== sum(next)) refuse(); else swap(); } };
	const ask = (offer: number, how: "tryOut" | "use" | "askAgain") => {
		if (!play) return;
		const { trial, ...now } = how === "askAgain" ? play.askAgain(inputs) : play[how](offer, inputs);
		setSheet(now); if (trial) setAsked({ offer, inputs, trial, again: how === "askAgain" });
		if (trial?.verdict === "rejected") refuse(); else swap();
	};
	const back = () => { if (play) { setSheet(play.takeBack()); setAsked(null); swap(); } };
	const again = () => { if (play) { setSheet(play.restart()); setInputs([2]); setAsked(null); swap(); } };
	const box = (bx: number, by: number, title: string, text: string, hot: boolean, gone = false, wide = 110) => (
		<g style={{ opacity: gone ? 0 : 1, transition: FADE }}>
			<rect x={bx} y={by} width={wide} height={62} fill="var(--bg)" stroke={hot ? A : QUIET} strokeWidth={hot ? 3 : 1.5} />
			{hot && <rect x={bx} y={by} width={wide} height={62} fill={A} opacity={0.16} />}
			<text x={bx + 10} y={by + 27} fill={FG} fontSize={20} style={DISPLAY}>{title}</text>
			<text x={bx + 10} y={by + 50} fill={FG} opacity={0.8} fontSize={17} style={SYSTEM}>{text}</text>
		</g>
	);
	const wire = (d: string, there: boolean) => <path d={d} stroke={QUIET} strokeWidth={2} style={{ opacity: there ? 1 : 0, transition: FADE }} />;
	const t = asked?.trial, offer = asked ? OFFERS[asked.offer] : null;
	const different = (all: number[]) => new Set(all).size, counted = (all: number[]) => `${all.length} tried, ${different(all)} different`;
	// Agreement that rests on one input asked several times.
	const thin = Boolean(t && asked && t.verdict === "accepted" && different(asked.inputs) < NEEDED);
	const headline = !t || !offer ? "" : t.verdict === "accepted" ? (asked.again ? "It still holds." : one ? `${offer.name} is in use.` : thin ? `Accepted, on ${different(asked.inputs) === 1 ? "one input asked" : `${different(asked.inputs)} inputs asked`} ${asked.inputs.length} times.` : `${offer.name} can take their place.`) : t.verdict === "rejected" ? `No. With ${n(asked.inputs[t.differs])} it gives ${n(t.after[t.differs])}, not ${n(t.before[t.differs])}.` : "Can't tell yet.";
	const says = !t || !offer ? "" : t.verdict === "accepted" ? (asked.again ? "The recorded trial was run again with these inputs, and both versions agree on all of them." : one ? `${t.region.length} steps went and ${t.candidate.length} came. The result is read as before, and the trial is kept with the new graph. Now change x.` : thin ? `Knotrail counts ${asked.inputs.length} agreements, and ${NEEDED} are enough for this check. It does not judge whether they are ${asked.inputs.length} different questions. That is for you.` : `Knotrail ran both versions on ${asked.inputs.length} inputs, ${different(asked.inputs)} of them different. What reads the result saw the same every time.`) : t.verdict === "rejected" ? (asked.again ? "The trial that was recorded with the replacement fails with this input. The replacement is still in use. Take it back." : "One difference is enough. Nothing was changed.") : `They agree on ${asked.inputs.length === 1 ? "the one input" : `the ${asked.inputs.length} inputs`} tried. This check wants ${NEEDED} before agreement counts. Add more inputs. Nothing was changed.`;
	return (
		<Stage keys={[{ key: "ArrowLeft", label: "x down", run: () => put(x - 1) }, { key: "ArrowRight", label: "x up", run: () => put(x + 1) }, { key: "1", label: "try 4x + 4", run: () => !one && ask(0, "tryOut") }, { key: "2", label: "try 6x", run: () => !one && ask(1, "tryOut") }, { key: "u", label: "use it", run: () => { if (!one && asked && t?.verdict === "accepted") ask(asked.offer, "use"); } }, { key: "a", label: "run the trial again", run: () => one && ask(used, "askAgain") }, { key: "b", label: "take it back", run: () => one && back() }, { key: "r", label: "start again", run: again }]}>
			<svg viewBox="-3 -3 666 236" className="w-full h-auto" role="img" fill="none" aria-label={`x is ${n(x)}. ${one ? `One step, ${OFFERS[used].name}` : "Four steps, x plus 2 squared minus x squared"}, gives ${n(shown)}${wrong ? `. The four steps would give ${n(sum(x))}` : ""}.`}>
				<rect x={122} y={2} width={406} height={222} stroke={A} strokeWidth={1.5} strokeDasharray="6 5" opacity={0.8} />
				<text x={516} y={214} textAnchor="end" fill={FG} opacity={0.8} fontSize={15} style={SYSTEM}>{one ? "one step now" : "the part to replace"}</text>
				{wire("M100 100C118 100 118 45 135 45M245 45H270M100 126C150 126 160 181 202 181M380 45C400 45 392 100 405 100M312 181C370 181 380 126 405 126", !one)}
				{wire("M100 113H405", one)}
				<path d="M515 113H550" stroke={QUIET} strokeWidth={2} />
				{box(0, 82, "x", n(x), ran(1), false, 100)}
				{STEPS.map(([id, bx, by, name, does]) => <g key={id}>{box(bx, by, name, n(does(x)), !one && ran(id), one)}</g>)}
				{box(405, 82, one ? OFFERS[used].name : "", n(shown), ran(5), !one)}
				{box(550, 82, "Result", n(shown), wrong, false)}
			</svg>
			<div className="flex flex-wrap items-center gap-3 mt-6">
				<button onClick={() => put(x - 1)} disabled={!play} aria-label="Make x one less" className="voice-system text-xl min-h-12 w-12 border-2" style={{ borderColor: QUIET }}>−</button>
				<p className="voice-editorial text-3xl sm:text-4xl leading-none min-w-40 text-center" aria-live="polite">x = {n(x)} gives {n(shown)}</p>
				<button onClick={() => put(x + 1)} disabled={!play} aria-label="Make x one more" className="voice-system text-xl min-h-12 w-12 border-2" style={{ borderColor: QUIET }}>+</button>
			</div>
			<p className="voice-evidence text-sm mt-4" style={{ color: wrong ? "var(--color-status-refuted)" : A }}>{wrong ? `THE FOUR STEPS WOULD GIVE ${n(sum(x))}` : sheet ? `GRAPH ${sheet.graph} · ${sheet.ran.length ? `${sheet.ran.length} OF ${sheet.steps.length} STEPS RAN` : "NOTHING RAN, THIS INPUT WAS SEEN BEFORE"}` : "LOADING"}</p>
			<div className="border-t mt-8 pt-6" style={{ borderColor: QUIET }}>
				<h3 className="voice-editorial text-2xl">{one ? "Is it still right?" : "Could one step do it?"}</h3>
				<p className="voice-system text-base opacity-75 mt-2">{one ? "Add inputs and run the recorded trial again. Or take the replacement back." : "Knotrail tries a replacement on inputs you choose, and compares what the result's reader sees."}</p>
				<p className="voice-system text-base mt-4">Inputs to try: <span className="voice-evidence">{inputs.map(n).join(", ")}</span> <span className="opacity-75">({counted(inputs)})</span></p>
				<div className="flex flex-wrap items-center gap-2 mt-3">
					<span className="voice-system text-base opacity-75">Add</span>
					{TO_ADD.map((v) => <button key={v} onClick={() => { if (inputs.length < 12) setInputs([...inputs, v]); }} aria-label={`Add ${v} to the inputs`} className="voice-system text-base min-h-11 min-w-11 px-3 border" style={{ borderColor: QUIET }}>{n(v)}</button>)}
					<button onClick={() => setInputs([2])} className="voice-system text-base min-h-11 px-3 border-b" style={{ borderColor: A }}>Only 2 again</button>
				</div>
				<div className="flex flex-wrap gap-3 mt-5">
					{one ? <>
						<button onClick={() => ask(used, "askAgain")} className="voice-system text-lg font-medium min-h-14 px-6" style={{ background: A, color: "var(--color-ink)" }}>Run the trial again</button>
						<button onClick={back} className="voice-system text-lg min-h-14 px-6 border" style={{ borderColor: QUIET }}>Take it back</button>
					</> : OFFERS.map((o, i) => <button key={o.name} onClick={() => ask(i, "tryOut")} disabled={!play} className="voice-system text-lg font-medium min-h-14 px-6" style={{ background: A, color: "var(--color-ink)" }}>Try {o.name}</button>)}
					<button onClick={again} disabled={!play} className="voice-system text-lg min-h-14 px-6 border" style={{ borderColor: QUIET }}>Start again</button>
				</div>
			</div>
			{t && offer && asked && (
				<div aria-live="polite" className="mt-8">
					<p className="voice-editorial text-3xl sm:text-4xl leading-tight">{headline}</p>
					<p className="voice-system text-lg leading-relaxed opacity-85 mt-3">{says}</p>
					<table className="voice-evidence text-sm mt-5 w-full max-w-md" style={{ fontVariantNumeric: "tabular-nums" }}>
						<thead><tr className="text-left opacity-75"><th className="font-normal py-2">x</th><th className="font-normal">four steps</th><th className="font-normal">{offer.name}</th><th className="font-normal">same?</th></tr></thead>
						<tbody>{asked.inputs.map((input, i) => { const same = t.before[i] === t.after[i]; return <tr key={i} className="border-t" style={{ borderColor: QUIET }}><td className="py-2">{n(input)}</td><td>{n(t.before[i])}</td><td>{n(t.after[i])}</td><td style={{ color: same ? undefined : "var(--color-status-refuted)" }}>{same ? "yes" : "no"}</td></tr>; })}</tbody>
					</table>
					<p className="voice-system text-base opacity-75 mt-4">The part has {t.region.length} steps. It reads x in {t.reads} places, and {t.readers === 1 ? "one thing reads" : `${t.readers} things read`} it. Knotrail found that edge by itself.</p>
					{!one && t.verdict === "accepted" && <button onClick={() => ask(asked.offer, "use")} className="voice-system text-lg font-medium min-h-14 px-8 mt-5" style={{ background: A, color: "var(--color-ink)" }}>Use {offer.name}</button>}
				</div>
			)}
			<a href="https://github.com/chrishayuk/knotrail-site/blob/main/playground/replace/src/lib.rs" className="voice-system text-lg inline-block border-b pb-1 mt-10" style={{ borderColor: A }}>Read the Rust behind it →</a>
		</Stage>
	);
}
