"use client";

import { useEffect, useRef, useState } from "react";
import { swap } from "@chrishayuk/hause/sound";
import { timed } from "@/components/Behind";
import { Stage } from "@/components/Stage";
import { clear, read, write } from "@/lib/kept";
import { CALM, learner, switches, type Learner, type Opened, type Tick, type Work, type World } from "@/lib/learner";

const A = "var(--color-accent)", QUIET = "var(--color-mist)", FG = "var(--fg)";
const DISPLAY = { fontFamily: "var(--font-display)" }, SYSTEM = { fontFamily: "var(--font-system)" };
const NAMES = ["Temperature", "Pressure", "Speed"];
/** The course ends here, so that the picture stays readable and a save stays small. */
export const MOST = 200;
/** While it runs, what was learned is saved every so many ticks. */
const EVERY = 25;
const KEPT = "knotrail-learner-2";
/** Where the page kept it before v0.9. That version saved in two files that later ones do not read. It is left alone. */
const OLDER = "knotrail-learner";
const FIRST = "The model reads temperature only, and gives it a weight of zero. So its first guess is zero.";
const W = 600, TOP = 100, BASE = 190;
const n2 = (n: number) => (Math.abs(n) < 0.005 ? "0.00" : n.toFixed(2));
const off = (ticks: Tick[]) => ticks.slice(-10).reduce((sum, t) => sum + Math.abs(t.error), 0) / Math.max(1, Math.min(10, ticks.length));
type Other = { from: number; label: string; ticks: Tick[]; ms: number } & Work;

/** What moving one switch at an earlier tick would have meant, in words. */
function moved(world: World, i: number) {
	if (i === 0) return world.changed ? "the machine had not changed" : "the machine had changed";
	if (i === 1) return world.noisy ? "the measuring had been exact" : "the measuring had been noisy";
	return `${NAMES[i - 2].toLowerCase()} had been ${world.off[i - 2] ? "on" : "off"}`;
}

/** Three sensors, a guess and a learner that edits the graph it runs in. Knotrail itself runs it, compiled for the browser. */
export function LearnPicture() {
	const [play, setPlay] = useState<Learner | null>(null);
	const [failed, setFailed] = useState(false);
	const [ticks, setTicks] = useState<Tick[]>([]);
	const [worlds, setWorlds] = useState<World[]>([]);
	const [world, setWorld] = useState<World>(CALM);
	const [work, setWork] = useState<Work | null>(null);
	const [running, setRunning] = useState(false);
	const [look, setLook] = useState<number | null>(null);
	const [other, setOther] = useState<Other | null>(null);
	const [said, setSaid] = useState(FIRST);
	/** How many ticks are kept in this browser, and null if keeping failed. */
	const [kept, setKept] = useState<number | null>(0);
	const now = useRef(world), count = useRef(0), file = useRef<HTMLInputElement>(null);
	now.current = world; count.current = ticks.length;
	/** Show what opening found. */
	const show = (found: Opened, words: (n: number, did: Work) => string) => {
		setTicks(found.ticks); setWorlds(found.worlds); setWorld(found.worlds[found.worlds.length - 1] ?? CALM);
		setWork(null); setOther(null); setLook(null); setRunning(false); setKept(found.ticks.length);
		setSaid(found.resumed && found.ticks.length ? words(found.ticks.length, found.resumed) : FIRST);
	};
	const resumed = (n: number, did: Work) => `This is where you left it: ${n} ticks, kept in this browser. Knotrail read them back and ran ${did.ran === 0 ? "nothing" : did.ran + " steps"} again. Go on, or go back to any of them.`;
	/** Save into Knotrail's files, then put those files into the browser's storage. */
	const keep = async (l: Learner | null = play) => {
		if (!l || !count.current) return;
		try { const saved = count.current; l.save(); await write(KEPT, l.snapshot()); setKept(saved); } catch { setKept(null); }
	};
	const save = useRef(keep);
	save.current = keep;
	useEffect(() => {
		let gone = false;
		(async () => {
			const l = await learner(), bytes = await read(KEPT).catch(() => undefined), older = bytes ? undefined : await read(OLDER).catch(() => undefined);
			let found: Opened, lost = false;
			try { found = await l.open(bytes); } catch { found = await l.open(); lost = true; }
			if (gone) return;
			setPlay(l); show(found, resumed);
			if (lost) setSaid("What was kept in this browser could not be read, so this is a new graph.");
			else if (older) setSaid("This browser still has a learner that an older Knotrail saved. This version can't read it, and leaves it as it is. So this is a new graph.");
		})().catch(() => !gone && setFailed(true));
		// A page that is hidden may never come back.
		const hidden = () => { if (document.visibilityState === "hidden") void save.current(); };
		document.addEventListener("visibilitychange", hidden);
		return () => { gone = true; document.removeEventListener("visibilitychange", hidden); };
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);
	useEffect(() => {
		if (!running || !play) return;
		const timer = setInterval(() => {
			const { at, ...did } = play.step(now.current);
			setTicks((all) => [...all, at]); setWorlds((all) => [...all, now.current]); setWork(did);
			if (at.added) setSaid(`The guess was far off three times in a row. So the learner gave the model ${NAMES[at.added - 1].toLowerCase()} to read. That is an edit to the graph, made by the graph.`);
			count.current = at.tick + 1;
			if (at.tick + 1 >= MOST) { setRunning(false); setSaid(`That is ${MOST} ticks, and ${MOST} graphs. Go back to any of them, or start again.`); }
			if ((at.tick + 1) % EVERY === 0 || at.tick + 1 >= MOST) void save.current(play);
		}, 140);
		return () => clearInterval(timer);
	}, [running, play]);
	if (failed) return <p className="voice-system text-lg">This browser couldn&apos;t load the demo. Reload the page, or try another browser.</p>;

	const last = ticks.length - 1, at = look ?? last, shown = ticks[at], full = ticks.length >= MOST;
	const start = () => { setOther(null); setLook(null); setRunning(!running); if (running) void keep(); swap(); };
	const again = () => { if (!play) return; setRunning(false); void play.open().then(async (found) => { show(found, resumed); setSaid("A new graph. The model reads temperature only. Nothing is kept of the one before."); await clear(KEPT).catch(() => setKept(null)); }); swap(); };
	const download = async () => {
		if (!play) return;
		await keep();
		const link = document.createElement("a");
		link.href = URL.createObjectURL(new Blob([play.snapshot() as BlobPart], { type: "application/octet-stream" }));
		link.download = `knotrail-learner-${ticks.length}-ticks.bin`;
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href), 1000);
	};
	const take = async (from: File | undefined) => {
		if (!play || !from) return;
		setRunning(false);
		try {
			const bytes = new Uint8Array(await from.arrayBuffer());
			show(await play.open(bytes), (n, did) => `That file held ${n} ticks. Knotrail read them back and ran ${did.ran === 0 ? "nothing" : did.ran + " steps"} again.`);
			await write(KEPT, bytes).catch(() => setKept(null));
		} catch { setSaid("That file is not a learner that Knotrail saved. Nothing was changed."); }
	};
	/** Close the engine and let a new one open the saved file. */
	const restart = async () => {
		if (!play) return;
		await keep();
		show(await play.open(play.snapshot()), (n, did) => `The engine was closed, and all it had in memory is gone. A new one opened the file with ${n} ticks and ran ${did.ran === 0 ? "nothing" : did.ran + " steps"} again. Go on from here.`);
		swap();
	};
	const checkpoint = () => {
		if (!play) return;
		const [made, ms] = timed(() => play.checkpoint());
		void keep();
		setSaid(`A checkpoint at tick ${made.ticks}. Knotrail learned all ${made.ticks} ticks a second time from what it was told, in ${ms < 1 ? "under 1" : Math.round(ms)} ms, and got the same. Only then does a checkpoint count.`); swap();
	};
	const flip = (i: number) => { const on = switches(world); on[i] = !on[i]; setWorld({ changed: on[0], noisy: on[1], off: on.slice(2) }); swap(); };
	const ask = (i: number) => {
		if (!play || !shown) return;
		const label = moved(worlds[at], i), [{ ticks: others, ...did }, ms] = timed(() => play.whatIf(at, i));
		setRunning(false); setOther({ from: at, label, ticks: others, ms, ...did }); swap();
	};
	const span = Math.max(60, ticks.length), x = (tick: number) => (tick + 0.5) * W / span;
	const line = (all: Tick[], y: (t: Tick) => number) => all.map((t) => `${x(t.tick).toFixed(1)},${y(t).toFixed(1)}`).join(" ");
	const value = (t: Tick, key: "truth" | "guess") => TOP / 2 - Math.max(-6, Math.min(6, t[key])) * (TOP / 12);
	const error = (t: Tick) => BASE - Math.min(3, Math.abs(t.error)) * 24;
	const box = (bx: number, by: number, title: string, text: string, hot = false, faint = false) => (
		<g opacity={faint ? 0.45 : 1}>
			<rect x={bx} y={by} width={bx ? 130 : 150} height={54} fill="var(--bg)" stroke={hot ? A : QUIET} strokeWidth={hot ? 3 : 1.5} />
			<text x={bx + 12} y={by + 24} fill={FG} fontSize={21} style={DISPLAY}>{title}</text>
			<text x={bx + 12} y={by + 44} fill={FG} opacity={0.8} fontSize={16} style={SYSTEM}>{text}</text>
		</g>
	);
	const weight = (i: number) => (shown ? shown.weights[i] : i === 0 ? 0 : null);
	const toggle = (i: number, label: string) => {
		const on = switches(world)[i];
		return <button key={i} onClick={() => flip(i)} aria-pressed={on} className="voice-system text-base min-h-12 px-4 border-2" style={{ borderColor: on ? A : QUIET, background: on ? A : "transparent", color: on ? "var(--color-ink)" : undefined }}>{label}</button>;
	};
	const move = (by: number) => { if (!running && ticks.length) { setLook(Math.max(0, Math.min(last, at + by))); setOther(null); } };
	return (
		<Stage keys={[{ key: " ", label: "start or pause", run: () => { if (play && !full) start(); } }, { key: "m", label: "change the machine", run: () => flip(0) }, { key: "ArrowLeft", label: "a tick back", run: () => move(-1) }, { key: "ArrowRight", label: "a tick on", run: () => move(1) }, { key: "w", label: "what if the machine had changed", run: () => { if (!running && ticks.length > 1) ask(0); } }, { key: "r", label: "start again", run: again }]}>
			<svg viewBox="-3 -3 606 296" className="w-full h-auto" role="img" fill="none" aria-label={shown ? `Tick ${shown.tick}. The machine made ${n2(shown.truth)} and the model guessed ${n2(shown.guess)}. Weights: ${NAMES.map((name, i) => `${name} ${shown.weights[i] === null ? "not read" : n2(shown.weights[i]!)}`).join(", ")}.` : "Three sensors, a model that reads the first one, the measured output, and a learner that compares the two."}>
				{NAMES.map((name, i) => {
					const y = 35 + 90 * i, fresh = shown?.tick !== undefined && ticks[at - 1]?.added === i + 1;
					return (
						<g key={name}>
							<path d={`M150 ${y}C200 ${y} 200 125 250 125`} stroke={weight(i) === null ? QUIET : A} strokeWidth={weight(i) === null ? 1.5 : 1.5 + Math.min(3, Math.abs(weight(i)!)) * 2} strokeDasharray={weight(i) === null ? "4 5" : undefined} opacity={weight(i) === null ? 0.7 : fresh ? 1 : 0.8} />
						</g>
					);
				})}
				<path d="M380 125C430 125 420 215 470 215M535 62V188" stroke={QUIET} strokeWidth={2} />
				<path d="M535 242V276H215V190" stroke={A} strokeWidth={2} strokeDasharray="6 5" />
				<path d="M208 200L215 188L222 200" stroke={A} strokeWidth={2} />
				<text x={368} y={268} textAnchor="middle" fill={FG} opacity={0.8} fontSize={15} style={SYSTEM}>changes the weights, adds inputs</text>
				{NAMES.map((name, i) => <g key={name}>{box(0, 8 + 90 * i, name, ((shown ? worlds[at] : world).off[i] ? "off · " : "") + (weight(i) === null ? "not read yet" : "weight " + n2(weight(i)!)), false, (shown ? worlds[at] : world).off[i])}</g>)}
				{box(250, 98, "Model", shown ? "guesses " + n2(shown.guess) : "guesses")}
				{box(470, 8, "Machine", shown ? "made " + n2(shown.truth) : "makes")}
				{box(470, 188, "Learner", shown ? "off by " + n2(Math.abs(shown.error)) : "compares", Boolean(shown && Math.abs(shown.error) > 0.5))}
			</svg>
			<p className="voice-evidence text-sm mt-6" style={{ color: shown ? A : undefined }}>{shown ? `TICK ${shown.tick} · GRAPH ${shown.graph}${look === null && work ? ` · ${work.ran} STEPS RAN` : ""}` : "NOTHING HAS RUN YET"}</p>
			<svg viewBox={`0 0 ${W} ${BASE + 6}`} className="w-full h-auto mt-3" role="img" aria-label={ticks.length ? `Over the last ten ticks the guess was off by ${n2(off(ticks))} on average.` : "An empty chart."} fill="none">
				<path d={`M0 ${TOP / 2}H${W}M0 ${BASE}H${W}`} stroke={QUIET} strokeWidth={1} />
				{ticks.map((t) => t.added > 0 && <g key={t.tick}><path d={`M${x(t.tick)} 0V${BASE}`} stroke={QUIET} strokeDasharray="2 4" /><text x={x(t.tick) + 4} y={12} fill={FG} opacity={0.8} fontSize={12} style={SYSTEM}>+ {NAMES[t.added - 1].toLowerCase()}</text></g>)}
				<polyline points={line(ticks, (t) => value(t, "truth"))} stroke={FG} strokeWidth={1.5} opacity={0.55} />
				<polyline points={line(ticks, (t) => value(t, "guess"))} stroke={A} strokeWidth={2} />
				<polyline points={line(ticks, error)} stroke={A} strokeWidth={2} />
				{other && <polyline points={line(other.ticks, error)} stroke={FG} strokeWidth={2} strokeDasharray="5 4" />}
				{shown && look !== null && <path d={`M${x(shown.tick)} 0V${BASE}`} stroke={FG} strokeWidth={1.5} />}
			</svg>
			<p className="voice-system text-base opacity-75 mt-2">Above: what the machine made in grey, and the guess in orange. Below: how far off the guess was{other ? ", and dashed, how far off in the other past" : ""}.</p>
			<div aria-live="polite" className="sm:min-h-24 mt-5"><p className="voice-system text-lg leading-relaxed opacity-85">{said}</p></div>
			<div className="flex flex-wrap gap-3 mt-4">
				<button onClick={start} disabled={!play || full} className="voice-system text-lg font-medium min-h-14 px-8" style={{ background: A, color: "var(--color-ink)" }}>{!play ? "Loading" : running ? "Pause" : ticks.length ? "Go on learning" : "Start learning"}</button>
				<button onClick={again} disabled={!ticks.length} className="voice-system text-lg min-h-14 px-6 border" style={{ borderColor: QUIET }}>Start again</button>
			</div>
			<p className="voice-system text-base opacity-75 mt-4" aria-live="polite">{kept === null ? "This browser would not keep it. Download it instead." : !ticks.length ? "What it learns is kept in this browser when you pause, and every " + EVERY + " ticks." : kept >= ticks.length ? `All ${ticks.length} ticks are kept in this browser. Close the page and come back: it goes on from here.` : `${kept} of ${ticks.length} ticks are kept in this browser. The rest is kept when you pause.`}</p>
			<div className="flex flex-wrap gap-x-6 gap-y-2 mt-2">
				<button onClick={() => void download()} disabled={!ticks.length || running} className="voice-system text-base border-b pb-0.5 min-h-9" style={{ borderColor: A, opacity: !ticks.length || running ? 0.4 : 1 }}>Download what it learned</button>
				<button onClick={() => file.current?.click()} disabled={!play || running} className="voice-system text-base border-b pb-0.5 min-h-9" style={{ borderColor: A, opacity: !play || running ? 0.4 : 1 }}>Open a download</button>
				<input ref={file} type="file" accept=".bin,application/octet-stream" className="hidden" onChange={(e) => { void take(e.target.files?.[0]); e.target.value = ""; }} />
			</div>
			<h3 className="voice-editorial text-2xl mt-10">Stop it, and go on</h3>
			<p className="voice-system text-base opacity-75 mt-2">Close Knotrail and open what it saved. Or write a checkpoint first: a point in the course that was worked out twice.</p>
			<div className="flex flex-wrap gap-2 mt-4">
				<button onClick={() => void restart()} disabled={!ticks.length || running} className="voice-system text-base min-h-12 px-4 border-2" style={{ borderColor: QUIET, opacity: !ticks.length || running ? 0.4 : 1 }}>Close it and open it again</button>
				<button onClick={checkpoint} disabled={!ticks.length || running} className="voice-system text-base min-h-12 px-4 border-2" style={{ borderColor: QUIET, opacity: !ticks.length || running ? 0.4 : 1 }}>Write a checkpoint</button>
			</div>
			<h3 className="voice-editorial text-2xl mt-10">Make it harder</h3>
			<p className="voice-system text-base opacity-75 mt-2">These hold from the next tick on. The machine feels a sensor that is switched off, but the model can&apos;t read it.</p>
			<div className="flex flex-wrap gap-2 mt-4">{toggle(0, "Change the machine")}{toggle(1, "Measure less exactly")}{NAMES.map((name, i) => toggle(i + 2, name + " off"))}</div>
			{ticks.length > 1 && !running && (
				<div className="border-t mt-10 pt-6" style={{ borderColor: QUIET }}>
					<h3 className="voice-editorial text-2xl">Go back</h3>
					<p className="voice-system text-base opacity-75 mt-2">Every tick left a graph, and every one is still there. Pick a tick to see the graph it ran on.</p>
					<input type="range" min={0} max={last} value={at} onChange={(e) => { setLook(Number(e.target.value)); setOther(null); }} aria-label="The tick to look at" className="w-full mt-4" style={{ accentColor: A }} />
					<p className="voice-system text-lg mt-4">What if, from tick {at} on,</p>
					<div className="flex flex-wrap gap-2 mt-3">{[0, 1, 2, 3, 4].map((i) => <button key={i} onClick={() => ask(i)} className="voice-system text-base min-h-12 px-4 border" style={{ borderColor: QUIET }}>{moved(worlds[at], i)}?</button>)}</div>
					{other && (
						<div aria-live="polite" className="mt-6">
							<p className="voice-editorial text-3xl leading-tight">{other.ran === 0 ? "Nothing would be different." : `Off by ${n2(off(other.ticks))}, not ${n2(off(ticks))}.`}</p>
							<p className="voice-system text-lg leading-relaxed opacity-85 mt-3">That is the guess over the last ten ticks, if {other.label} at tick {other.from}. Knotrail changed that one moment, ran {other.ran.toLocaleString("en-GB")} steps again and learned {other.graphs.toLocaleString("en-GB")} graphs again, in {other.ms < 1 ? "under 1" : Math.round(other.ms)} ms. Then it took all of it back. The first course is untouched, and you can go on with it.</p>
							<p className="voice-system text-base opacity-75 mt-3">Weights at the end: {NAMES.map((name, i) => { const w = other.ticks[other.ticks.length - 1].weights[i], was = ticks[last].weights[i]; return `${name.toLowerCase()} ${w === null ? "not read" : n2(w)} (${was === null ? "not read" : n2(was)})`; }).join(", ")}. In brackets: the first course.</p>
						</div>
					)}
				</div>
			)}
			<a href="https://github.com/chrishayuk/knotrail-site/blob/main/playground/learner/src/rules.rs" className="voice-system text-lg inline-block border-b pb-1 mt-10" style={{ borderColor: A }}>Read the Rust behind it →</a>
		</Stage>
	);
}
