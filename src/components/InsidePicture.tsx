"use client";

import { useEffect, useRef, useState } from "react";
import { swap as sound } from "@chrishayuk/hause/sound";
import { timed } from "@/components/Behind";
import { Stage } from "@/components/Stage";
import { idOf, inside, LAYERS, MOST, outcome, PER_LAYER, place, SCORES, STRIDE, type Inside, type Step } from "@/lib/inside";

const A = "var(--color-accent)", QUIET = "var(--color-mist)", FG = "var(--fg)";
const SYSTEM = { fontFamily: "var(--font-system)" };
const START = "Once upon a time there was a little girl named Lily. She loved to";
/** A text may start with this many tokens, so that there is room to write on. */
const LONGEST = 40;
const LEFT = 62, WIDE = 538, TALL = 6, GAP = 4;
/** The row of an operation in the picture: three at the top, eight to a layer, one at the bottom. */
const y = (offset: number) => offset * TALL + (offset < 3 ? 0 : (Math.min(LAYERS, Math.floor((offset - 3) / PER_LAYER)) + 1) * GAP);
const HEIGHT = y(STRIDE - 1) + TALL;
const percent = (log: number) => { const p = Math.exp(log) * 100; return p >= 10 ? p.toFixed(0) : p >= 1 ? p.toFixed(1) : "under 1"; };
const time = (ms: number) => (ms < 1 ? "under 1 ms" : `${Math.round(ms)} ms`);
type Did = { step: Step; ms: number; what: "run" | "word" | "exchange" | "zero" | "back" | "all back" };

/** TinyStories 1M as 68 operations for each token of the text. Knotrail itself runs them, compiled for the browser. */
export function InsidePicture() {
	const [play, setPlay] = useState<Inside | null>(null);
	const [state, setState] = useState<"idle" | "loading" | "failed">("idle");
	const [text, setText] = useState(START);
	const [tokens, setTokens] = useState<number[]>([]);
	const [did, setDid] = useState<Did | null>(null);
	/** The scores with nothing changed: their fingerprint and the best guesses. */
	const [plain, setPlain] = useState<Step | null>(null);
	const [zeroed, setZeroed] = useState<number[]>([]);
	const [swapped, setSwapped] = useState<number[]>([]);
	const [picked, setPicked] = useState<number | null>(null);
	const [row, setRow] = useState<number[] | null>(null);
	const [writing, setWriting] = useState(0);
	const [problem, setProblem] = useState("");
	const live = useRef({ tokens, did });
	live.current = { tokens, did };
	const fetchIt = () => { setState("loading"); inside().then((m) => { setPlay(m); setState("idle"); begin(m, text); }).catch(() => setState("failed")); };
	const begin = (m: Inside, from: string) => {
		const next = m.encode(from);
		if (!next.length || next.length > LONGEST) { setProblem(next.length ? `That is ${next.length} tokens. ${LONGEST} is the most, so that there is room to write on.` : "Type a few words first."); return; }
		const [step, ms] = timed(() => m.run(next));
		setProblem(""); setTokens(next); setDid({ step, ms, what: "run" }); setPlain(step); setZeroed([]); setSwapped([]); setPicked(null); setRow(null); setWriting(0);
	};
	const changed = zeroed.length + swapped.length > 0;
	const word = (m: Inside) => {
		const { tokens: now, did: last } = live.current;
		if (!last || now.length >= MOST) return false;
		const next = last.step.top[0][0], [step, ms] = timed(() => m.append(next));
		setTokens([...now, next]); setDid({ step, ms, what: "word" }); setPlain(step); setPicked(null); setRow(null);
		return now.length + 1 < MOST;
	};
	useEffect(() => {
		if (!writing || !play) return;
		const timer = setTimeout(() => { if (word(play)) setWriting(writing - 1); else setWriting(0); }, 160);
		return () => clearTimeout(timer);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [writing, play]);
	if (state === "failed") return <p className="voice-system text-lg">This browser couldn&apos;t load the model. Reload the page, or try another browser.</p>;
	if (!play) return (
		<div>
			<button onClick={fetchIt} disabled={state === "loading"} className="voice-system text-lg font-medium min-h-14 px-8" style={{ background: A, color: "var(--color-ink)" }}>{state === "loading" ? "Fetching 15 MB" : "Fetch the model (15 MB)"}</button>
			<p className="voice-system text-base opacity-75 mt-4 max-w-2xl">The model&apos;s numbers come as they were trained, not rounded. They stay in this tab, and nothing you type is sent anywhere.</p>
		</div>
	);
	const at = picked === null ? null : place(picked), n = tokens.length, wide = Math.min(26, WIDE / Math.max(n, 1));
	const pick = (id: number | null) => { setPicked(id); setRow(id === null || id === SCORES ? null : play.value(id).row); };
	const act = (what: Did["what"], run: () => Step) => { const [step, ms] = timed(run); setDid({ step, ms, what }); if (picked !== null && picked !== SCORES) setRow(play.value(picked).row); sound(); return step; };
	const exchange = () => { if (picked === null || !at?.addition) return; act("exchange", () => play.exchange(picked)); setSwapped(swapped.includes(picked) ? swapped.filter((id) => id !== picked) : [...swapped, picked]); };
	const zero = () => { if (picked === null || picked === SCORES) return; const on = !zeroed.includes(picked); act(on ? "zero" : "back", () => play.zero(picked, on)); setZeroed(on ? [...zeroed, picked] : zeroed.filter((id) => id !== picked)); };
	const back = () => {
		if (!changed) return;
		// One call for each change, and the last one tells whether every bit is back.
		const [step, ms] = timed(() => { let last: Step | null = null; for (const id of zeroed) last = play.zero(id, false); for (const id of swapped) last = play.exchange(id); return last!; });
		setDid({ step, ms, what: "all back" }); setZeroed([]); setSwapped([]); if (picked !== null && picked !== SCORES) setRow(play.value(picked).row); sound();
	};
	const move = (dx: number, dy: number) => { const p = at ?? place(idOf(n - 1, STRIDE - 1)); pick(idOf(Math.max(0, Math.min(n - 1, p.position + dx)), Math.max(0, Math.min(STRIDE - 1, p.offset + dy)))); };
	const events = new Map(did?.step.events ?? []);
	const cells = [];
	for (let position = 0; position < n; position++) for (let offset = 0; offset < STRIDE; offset++) {
		const id = idOf(position, offset), what = outcome(events.get(id) ?? 0), off = zeroed.includes(id);
		cells.push(<rect key={id} x={LEFT + position * wide + 0.5} y={y(offset) + 0.5} width={wide - 1} height={TALL - 1} onClick={() => pick(id)} style={{ cursor: "pointer" }}
			fill={off ? FG : what === "ran" ? A : "var(--bg)"} fillOpacity={off || what === "ran" ? 1 : 0} stroke={what === "kept" || swapped.includes(id) ? A : off ? FG : QUIET} strokeOpacity={what === "none" && !off && !swapped.includes(id) ? 0.45 : 1} strokeWidth={0.8} />);
	}
	const step = did?.step, same = step && plain && step.digest === plain.digest;
	const title = !did || !step ? "" : did.what === "run" ? `${step.ran.toLocaleString("en-GB")} operations.` : did.what === "word" ? "One more token, one more column." : did.what === "exchange" ? (same ? "Same scores, to the last bit." : "The scores changed.") : did.what === "zero" ? (step.top[0][0] === plain?.top[0][0] ? "It still says the same." : "Now it says something else.") : same ? "Every bit is back." : "Not all of it is back.";
	const says = !did || !step ? "" : did.what === "run" ? `Each column is a token of the text, which is roughly a word, and each of its ${STRIDE} squares is one operation of the model: ${LAYERS} layers of ${PER_LAYER}, top to bottom. All of them ran, in ${time(did.ms)}. Pick a square.`
		: did.what === "word" ? `Knotrail ran ${step.ran} operations for the new token. The columns before it were not looked at: their numbers cannot change.`
		: did.what === "exchange" ? `An addition gives the same whichever number comes first. Knotrail ran that one operation again, looked at ${step.examined}, and stopped, in ${time(did.ms)}.`
		: did.what === "zero" ? `Zeros went in where that result was. Knotrail ran the ${step.ran} operations that read it, directly or through others, in ${time(did.ms)}. Everything to the left and above stayed as it was.`
		: `${did.what === "back" ? "The operation has its result again" : "Every change is taken back"}. Knotrail ran ${step.ran} operations in ${time(did.ms)}${same ? ", and the scores have the same fingerprint as before: " + step.digest.slice(0, 8) : ""}.`;
	const guesses = (from: Step, faint: boolean) => from.top.map(([token, log]) => (
		<div key={token} className="flex items-center gap-3" style={{ opacity: faint ? 0.6 : 1 }}>
			<span className="voice-editorial text-xl w-28 truncate">{play.decode([token]).trim() || "(space)"}</span>
			<span className="h-2" style={{ width: `${Math.max(1, Math.exp(log) * 100) * 0.6}%`, background: faint ? QUIET : A }} />
			<span className="voice-evidence text-xs">{percent(log)}%</span>
		</div>
	));
	const most = row ? Math.max(1e-9, ...row.map(Math.abs)) : 1;
	const button = "voice-system text-lg min-h-14 px-6";
	return (
		<Stage keys={[{ key: " ", label: "next word", run: () => { if (!changed) { word(play); sound(); } } }, { key: "ArrowLeft", label: "", run: () => move(-1, 0) }, { key: "ArrowRight", label: "", run: () => move(1, 0) }, { key: "ArrowUp", label: "", run: () => move(0, -1) }, { key: "ArrowDown", label: "pick a square", run: () => move(0, 1) }, { key: "z", label: "zeros or back", run: zero }, { key: "x", label: "exchange", run: exchange }, { key: "b", label: "everything back", run: back }, { key: "r", label: "start again", run: () => begin(play, text) }]}>
			<form onSubmit={(e) => { e.preventDefault(); begin(play, text); }} className="flex flex-wrap gap-3">
				<input value={text} onChange={(e) => setText(e.target.value)} aria-label="The start of a story" className="voice-system text-lg min-h-14 px-4 border flex-1 min-w-64 bg-transparent" style={{ borderColor: QUIET }} />
				<button className={button + " border-2"} style={{ borderColor: A }}>Run it</button>
			</form>
			{problem && <p className="voice-system text-base mt-3" role="alert">{problem}</p>}
			<p className="voice-system text-xl leading-relaxed mt-6">{tokens.map((t, i) => <span key={i} onClick={() => pick(idOf(i, at?.offset ?? STRIDE - 1))} className="cursor-pointer" style={{ borderBottom: at?.position === i ? `2px solid ${A}` : "2px solid transparent", background: i % 2 ? "color-mix(in srgb, var(--fg) 7%, transparent)" : "transparent" }}>{play.decode([t])}</span>)}</p>
			<svg viewBox={`0 -2 ${LEFT + WIDE + 2} ${HEIGHT + 4}`} className="w-full h-auto mt-4" role="img" fill="none" aria-label={`${n} tokens, ${STRIDE} operations for each. The last change ran ${step?.ran ?? 0}.`}>
				<text x={0} y={y(1) + TALL} fill={FG} opacity={0.75} fontSize={9} style={SYSTEM}>token</text>
				{Array.from({ length: LAYERS }, (_, layer) => <text key={layer} x={0} y={y(3 + PER_LAYER * layer) + 4 * TALL + 3} fill={FG} opacity={0.75} fontSize={9} style={SYSTEM}>layer {layer + 1}</text>)}
				{cells}
				{at && picked !== SCORES && <rect x={LEFT + at.position * wide - 1} y={y(at.offset) - 1} width={wide + 2} height={TALL + 2} stroke={FG} strokeWidth={1.6} />}
			</svg>
			<p className="voice-system text-base opacity-75 mt-2">Orange: worked out again. Orange outline: looked at, and kept. White: zeros. Grey: not looked at.</p>
			<div className="grid gap-8 md:grid-cols-2 mt-8">
				<div aria-live="polite">
					<p className="voice-evidence text-sm" style={{ color: A }}>{step ? `${step.ran.toLocaleString("en-GB")} RAN${did.what === "run" ? "" : ` · ${step.examined.toLocaleString("en-GB")} LOOKED AT`} · ${time(did.ms).toUpperCase()}` : ""}</p>
					<p className="voice-editorial text-4xl leading-none mt-3">{title}</p>
					<p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{says}</p>
				</div>
				<div>
					<p className="voice-evidence text-sm">THE NEXT WORD{changed ? ", NOW" : ""}</p>
					<div className="mt-3 space-y-1">{step && guesses(step, false)}</div>
					{changed && plain && <><p className="voice-evidence text-sm mt-5 opacity-75">WITH NOTHING CHANGED</p><div className="mt-3 space-y-1">{guesses(plain, true)}</div></>}
				</div>
			</div>
			<div className="flex flex-wrap gap-3 mt-8">
				<button onClick={() => { word(play); sound(); }} disabled={changed || n >= MOST || writing > 0} className={button + " font-medium"} style={{ background: A, color: "var(--color-ink)", opacity: changed || n >= MOST ? 0.4 : 1 }}>Write the next word</button>
				<button onClick={() => setWriting(writing ? 0 : 10)} disabled={changed || n >= MOST} className={button + " border"} style={{ borderColor: QUIET, opacity: changed || n >= MOST ? 0.4 : 1 }}>{writing ? "Stop" : "Write ten more"}</button>
				<button onClick={back} disabled={!changed} className={button + " border"} style={{ borderColor: QUIET, opacity: changed ? 1 : 0.4 }}>Put everything back</button>
			</div>
			{changed && <p className="voice-system text-base opacity-75 mt-3">Put everything back to write on.</p>}
			{at && picked !== null && (
				<div className="border-t mt-10 pt-6" style={{ borderColor: QUIET }}>
					<p className="voice-evidence text-sm" style={{ color: A }}>OPERATION {picked} · {at.layer < 0 ? "" : `LAYER ${at.layer + 1} · `}TOKEN {at.position + 1}, {JSON.stringify(play.decode([tokens[at.position]]))}</p>
					<h3 className="voice-editorial text-3xl mt-2">{at.name[0].toUpperCase() + at.name.slice(1)}</h3>
					{row && (
						<svg viewBox="0 0 640 70" className="w-full h-auto mt-4" role="img" aria-label={`Its result: ${row.length} numbers, the largest ${most.toFixed(2)} either way.`}>
							<path d="M0 35H640" stroke={QUIET} />
							{row.map((v, i) => <rect key={i} x={i * 10 + 1} width={8} y={v >= 0 ? 35 - (v / most) * 33 : 35} height={Math.max(0.5, (Math.abs(v) / most) * 33)} fill={zeroed.includes(picked) ? FG : A} />)}
						</svg>
					)}
					<p className="voice-system text-base opacity-75 mt-2">{row ? `Its result: ${row.length} numbers. The tallest bar is ${most < 1e-6 ? "0" : most.toFixed(2)}.` : ""}</p>
					<div className="flex flex-wrap gap-3 mt-4">
						<button onClick={zero} className={button + " border-2"} style={{ borderColor: A }}>{zeroed.includes(picked) ? "Give it its result back" : "Put zeros in its place"}</button>
						{at.addition && <button onClick={exchange} className={button + " border"} style={{ borderColor: QUIET }}>{swapped.includes(picked) ? "Put its two inputs back in order" : "Exchange its two inputs"}</button>}
					</div>
				</div>
			)}
			<a href="https://github.com/chrishayuk/knotrail-site/blob/main/playground/inside/src/program.rs" className="voice-system text-lg inline-block border-b pb-1 mt-10" style={{ borderColor: A }}>Read the Rust behind it →</a>
		</Stage>
	);
}
