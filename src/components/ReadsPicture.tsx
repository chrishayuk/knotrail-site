"use client";

import { useEffect, useRef, useState } from "react";
import { swap as sound } from "@chrishayuk/hause/sound";
import { Stage } from "@/components/Stage";
import { inside, LONGEST, type Inside, type Read, type Reader, type Work } from "@/lib/inside";
import { MISHEARD, PUMP, running, scaleName, spliced, STORY } from "@/lib/reads";

const A = "var(--color-accent)", QUIET = "var(--color-mist)", FG = "var(--fg)";
const SYSTEM = { fontFamily: "var(--font-system)" };
const TEXTS: [name: string, text: string][] = [["Instructions for a pump", PUMP], ["A story for children", STORY]];
const W = 640, H = 200, LEFT = 34, BOTTOM = 22;
const time = (ms: number) => (ms < 1 ? "under 1 ms" : ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`);
const percent = (log: number) => { const p = Math.exp(log) * 100; return p >= 10 ? p.toFixed(0) : p >= 1 ? p.toFixed(1) : "under 1"; };
type Other = { from: number; word: string; reads: Read[]; work: Work; ms: number };

/** TinyStories 1M reads a text one token at a time. A learner in the graph changes weights on uses after every token. Knotrail itself runs it, compiled for the browser. */
export function ReadsPicture() {
	const [play, setPlay] = useState<Inside | null>(null);
	const [state, setState] = useState<"idle" | "loading" | "failed">("idle");
	const [which, setWhich] = useState(0);
	const [own, setOwn] = useState("");
	const [tokens, setTokens] = useState<number[]>([]);
	const [reads, setReads] = useState<Read[]>([]);
	const [work, setWork] = useState<Work | null>(null);
	const [running_, setRunning] = useState(false);
	const [picked, setPicked] = useState<number | null>(null);
	const [word, setWord] = useState(MISHEARD.trim());
	const [other, setOther] = useState<Other | null>(null);
	const [busy, setBusy] = useState(false);
	const [problem, setProblem] = useState("");
	const reader = useRef<Reader | null>(null);
	const live = useRef({ tokens, reads });
	live.current = { tokens, reads };
	const begin = (m: Inside, text: string) => {
		const next = m.encode(text);
		if (next.length < 2 || next.length > LONGEST) { setProblem(next.length < 2 ? "Type a sentence or two first." : `That is ${next.length} tokens. ${LONGEST} is the most: the graph looks back that far.`); return false; }
		reader.current = m.reader();
		setProblem(""); setTokens(next); setReads([]); setWork(null); setRunning(false); setPicked(null); setOther(null);
		return true;
	};
	const fetchIt = () => { setState("loading"); inside().then((m) => { setPlay(m); setState("idle"); begin(m, TEXTS[0][1]); }).catch(() => setState("failed")); };
	/** Read one more token. False once the text is read. */
	const one = () => {
		const { tokens: all, reads: so } = live.current;
		if (!reader.current || so.length >= all.length) return false;
		const found = reader.current.read(all[so.length]);
		live.current = { tokens: all, reads: [...so, found.read] };
		setReads(live.current.reads); setWork(found.work); setOther(null);
		return so.length + 1 < all.length;
	};
	useEffect(() => {
		if (!running_) return;
		const timer = setInterval(() => { if (!one()) setRunning(false); }, 70);
		return () => clearInterval(timer);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [running_]);
	if (state === "failed") return <p className="voice-system text-lg">This browser couldn&apos;t load the model. Reload the page, or try another browser.</p>;
	if (!play) return (
		<div>
			<button onClick={fetchIt} disabled={state === "loading"} className="voice-system text-lg font-medium min-h-14 px-8" style={{ background: A, color: "var(--color-ink)" }}>{state === "loading" ? "Fetching 15 MB" : "Fetch the model (15 MB)"}</button>
			<p className="voice-system text-base opacity-75 mt-4 max-w-2xl">The model&apos;s numbers come as they were trained, not rounded. They stay in this tab, and nothing you type is sent anywhere.</p>
		</div>
	);
	const n = reads.length, total = tokens.length, done = n >= total, last = reads[n - 1];
	const choose = (at: number) => { setWhich(at); begin(play, at < TEXTS.length ? TEXTS[at][1] : own); };
	const again = () => { begin(play, which < TEXTS.length ? TEXTS[which][1] : own); };
	const step = () => { setRunning(false); if (one()) sound(); };
	const toggle = () => { if (!done) setRunning(!running_); };
	const pick = (at: number) => { if (at < n) { setPicked(at === picked ? null : at); setOther(null); setRunning(false); } };
	const whatIf = () => {
		if (picked === null || !reader.current || busy) return;
		const heard = play.encode(" " + word.trim());
		if (heard.length !== 1) { setProblem(`"${word.trim()}" is ${heard.length} tokens for this model. One word that is one token will do, such as time, water or dog.`); return; }
		if (heard[0] === tokens[picked]) { setProblem("That is the word that came."); return; }
		setProblem(""); setBusy(true);
		// The call takes seconds, so say that first.
		setTimeout(() => {
			try { const start = performance.now(), found = reader.current!.whatIf(picked, heard[0]); setOther({ from: picked, word: word.trim(), ...found, ms: performance.now() - start }); sound(); } catch { setProblem("That did not work. Start again."); }
			setBusy(false);
		}, 40);
	};
	// The picture: the mean loss so far of the model as trained, and of the graph that learns.
	const trained = running(reads.map((r) => r.trained)), learning = running(reads.map((r) => r.loss));
	const tried = other ? running(spliced(reads, other.reads)) : null;
	const top = Math.max(1, ...[...trained, ...learning, ...(tried ?? [])].filter((v): v is number => v !== null)) * 1.08;
	const x = (tick: number) => LEFT + (tick / Math.max(1, total - 1)) * (W - LEFT - 4), y = (v: number) => (H - BOTTOM) * (1 - v / top) + 4;
	const path = (line: (number | null)[], from = 0) => line.map((v, i) => (v === null || i < from ? "" : `${i === from || line[i - 1] === null ? "M" : "L"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`)).join("");
	const meanT = trained[n - 1] ?? null, meanL = learning[n - 1] ?? null, meanO = tried ? tried[n - 1] : null;
	const starts = reads.find((r) => r.starts), scales = last?.scales ?? Array<number>(17).fill(1), far = Math.max(0.05, ...scales.map((s) => Math.abs(s - 1)));
	const title = !n ? "It has read nothing yet." : other ? "Another past, tried." : last.starts ? "It gave itself a new connection." : done ? (meanL !== null && meanT !== null && meanL < meanT - 0.005 ? "It learned something here." : meanL !== null && meanT !== null && meanL > meanT + 0.005 ? "Here, learning did not help." : "No difference to speak of.") : n === 1 ? "The first token. Nothing to learn from yet." : "It reads, and learns from each miss.";
	const says = !n ? `${total} tokens wait. A token is roughly a word. At each one the model says what it expects next, and a learner inside the graph compares that with the token that comes.`
		: other ? `Had token ${other.from + 1} been "${other.word}", every later tick would have learned something else. Knotrail learned ${other.work.graphs} graphs again and ran ${other.work.ran.toLocaleString("en-GB")} operations, in ${time(other.ms)}. The dashed line is that other past. Nothing of it is kept: the graph is as it was.`
		: last.starts ? `Three misses in a row were large. So the learner edited the graph: from the next token on, the scores also read what followed this token the last time it came. Nobody outside the graph did that.`
		: done ? `The model as it was trained missed by ${meanT?.toFixed(3)} on average, and the graph that learned by ${meanL?.toFixed(3)}. Lower is better. The trained numbers never changed: the learner moved 17 weights on what the layers add${starts ? ", and one on what it recalls" : ""}. Pick a token to try another past.`
		: `Knotrail ran ${work?.ran ?? 0} operations for this token and kept ${work?.kept ?? 0}. Nothing of an earlier token ran again: attention reads what earlier ticks worked out. Then the learner changed the weights for the next token.`;
	const button = "voice-system text-lg min-h-14 px-6";
	return (
		<Stage keys={[{ key: " ", label: "one token", run: step }, { key: "p", label: "read on or pause", run: toggle }, { key: "ArrowLeft", label: "", run: () => pick(Math.max(0, (picked ?? n) - 1)) }, { key: "ArrowRight", label: "pick a token", run: () => pick(Math.min(n - 1, (picked ?? -1) + 1)) }, { key: "w", label: "what if", run: whatIf }, { key: "r", label: "start again", run: again }]}>
			<div className="flex flex-wrap gap-3">
				{[...TEXTS.map(([name]) => name), "Your own text"].map((name, at) => <button key={name} onClick={() => choose(at)} aria-pressed={which === at} className="voice-system text-base min-h-11 px-4 border" style={{ borderColor: which === at ? A : QUIET, borderWidth: which === at ? 2 : 1 }}>{name}</button>)}
			</div>
			{which === TEXTS.length && (
				<form onSubmit={(e) => { e.preventDefault(); begin(play, own); }} className="mt-4">
					<textarea value={own} onChange={(e) => setOwn(e.target.value)} rows={4} aria-label="Your own text" placeholder="A few sentences. Words that come back help it most." className="voice-system text-lg p-4 border w-full bg-transparent" style={{ borderColor: QUIET }} />
					<button className={button + " border-2 mt-3"} style={{ borderColor: A }}>Use this text</button>
				</form>
			)}
			{problem && <p className="voice-system text-base mt-3" role="alert">{problem}</p>}
			<p className="voice-system text-xl leading-relaxed mt-6">{tokens.map((t, i) => <span key={i} onClick={() => pick(i)} className={i < n ? "cursor-pointer" : undefined} style={{ opacity: i < n ? 1 : 0.35, borderBottom: picked === i ? `2px solid ${A}` : i === n - 1 ? `2px solid ${FG}` : "2px solid transparent", background: i < n && i % 2 ? "color-mix(in srgb, var(--fg) 7%, transparent)" : "transparent" }}>{play.decode([t])}</span>)}</p>
			<svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto mt-6" role="img" fill="none" aria-label={n > 1 ? `After ${n} tokens the model as trained misses by ${meanT?.toFixed(2)} on average, and the graph that learns by ${meanL?.toFixed(2)}.` : "Nothing to compare yet."}>
				<path d={`M${LEFT} 4V${H - BOTTOM}H${W - 4}`} stroke={QUIET} />
				{[0, Math.round(top / 2), Math.floor(top)].filter((v, i, all) => all.indexOf(v) === i).map((v) => <text key={v} x={LEFT - 6} y={y(v) + 3} textAnchor="end" fill={FG} opacity={0.7} fontSize={10} style={SYSTEM}>{v}</text>)}
				<text x={LEFT} y={H - 6} fill={FG} opacity={0.7} fontSize={10} style={SYSTEM}>first token</text>
				<text x={W - 4} y={H - 6} textAnchor="end" fill={FG} opacity={0.7} fontSize={10} style={SYSTEM}>token {total}</text>
				<path d={path(trained)} stroke={FG} strokeOpacity={0.55} strokeWidth={1.6} />
				<path d={path(learning)} stroke={A} strokeWidth={2.2} />
				{tried && other && <path d={path(tried, Math.max(1, other.from))} stroke={A} strokeWidth={1.6} strokeDasharray="5 4" />}
				{starts && <path d={`M${x(starts.tick)} 4V${H - BOTTOM}`} stroke={A} strokeOpacity={0.6} strokeDasharray="2 3" />}
				{picked !== null && <path d={`M${x(picked)} 4V${H - BOTTOM}`} stroke={FG} strokeOpacity={0.7} />}
			</svg>
			<p className="voice-system text-base opacity-75 mt-2">How far off it was on average so far, lower is better. Grey: the model as it was trained. Orange: the graph that learns.{starts ? " Dotted: where it gave itself a new connection." : ""}{tried ? " Dashed: the other past." : ""}</p>
			<div className="grid gap-8 md:grid-cols-2 mt-8">
				<div aria-live="polite">
					<p className="voice-evidence text-sm" style={{ color: A }}>{n ? `TOKEN ${n} OF ${total}${work ? ` · ${work.ran} RAN · ${work.kept} KEPT · ${time(work.micros / 1000).toUpperCase()}` : ""}` : `${total} TOKENS WAITING`}</p>
					<p className="voice-editorial text-4xl leading-none mt-3">{title}</p>
					<p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{says}</p>
					{n > 1 && <p className="voice-evidence text-sm mt-5">AS TRAINED {meanT?.toFixed(3)} · LEARNING {meanL?.toFixed(3)}{meanO !== null ? ` · THE OTHER PAST ${meanO.toFixed(3)}` : ""}</p>}
				</div>
				<div>
					<p className="voice-evidence text-sm">WHAT IT HAS LEARNED</p>
					<svg viewBox="0 0 340 84" className="w-full h-auto mt-3" role="img" aria-label={`17 weights, each 1 as trained. The one furthest from 1 is ${scaleName(scales.reduce((best, s, i) => (Math.abs(s - 1) > Math.abs(scales[best] - 1) ? i : best), 0))}.`}>
						<path d="M0 42H340" stroke={QUIET} />
						{scales.map((s, i) => <rect key={i} x={i * 20 + 2} width={16} y={s >= 1 ? 42 - ((s - 1) / far) * 38 : 42} height={Math.max(0.6, (Math.abs(s - 1) / far) * 38)} fill={A}><title>{`${scaleName(i)}: ${s.toFixed(3)}`}</title></rect>)}
					</svg>
					<p className="voice-system text-base opacity-75 mt-2">17 weights on what the layers add. On the line is 1, as trained. The tallest bar is {far.toFixed(2)} away.</p>
					<p className="voice-system text-base mt-3" style={{ opacity: !last || (last.bonus === null && !last.starts) ? 0.6 : 1 }}>{last?.starts ? "A connection it added itself, to what followed last time. It counts from the next token on." : !last || last.bonus === null ? "No new connection yet." : `A connection it added itself, to what followed last time. Its weight is ${last.bonus.toFixed(2)}.`}</p>
					{last && !done && <p className="voice-system text-base opacity-75 mt-3">It expects <span className="voice-editorial text-xl" style={{ opacity: 1 }}>{JSON.stringify(play.decode([last.top[0][0]]))}</span> next, at {percent(last.top[0][1])}%. Then comes {JSON.stringify(play.decode([tokens[n]]))}.</p>}
				</div>
			</div>
			<div className="flex flex-wrap gap-3 mt-8">
				<button onClick={toggle} disabled={done} className={button + " font-medium"} style={{ background: A, color: "var(--color-ink)", opacity: done ? 0.4 : 1 }}>{running_ ? "Pause" : n ? "Read on" : "Start reading"}</button>
				<button onClick={step} disabled={done} className={button + " border"} style={{ borderColor: QUIET, opacity: done ? 0.4 : 1 }}>One token</button>
				<button onClick={again} disabled={!n} className={button + " border"} style={{ borderColor: QUIET, opacity: n ? 1 : 0.4 }}>Start again</button>
			</div>
			{picked !== null && reads[picked] && (
				<div className="border-t mt-10 pt-6" style={{ borderColor: QUIET }}>
					<p className="voice-evidence text-sm" style={{ color: A }}>TOKEN {picked + 1}, {JSON.stringify(play.decode([tokens[picked]]))}{reads[picked].loss !== null ? ` · MISSED BY ${reads[picked].loss!.toFixed(2)} · AS TRAINED ${reads[picked].trained?.toFixed(2)}` : ""}</p>
					<h3 className="voice-editorial text-3xl mt-2">What if another word had come here?</h3>
					<p className="voice-system text-base opacity-75 mt-2 max-w-2xl">Knotrail changes this one token in the past, learns every later graph again, lets you look, and takes it all back. It takes longer the earlier the token is: a few seconds from the start of a long text.</p>
					<form onSubmit={(e) => { e.preventDefault(); whatIf(); }} className="flex flex-wrap gap-3 mt-4">
						<input value={word} onChange={(e) => setWord(e.target.value)} aria-label="The other word" className="voice-system text-lg min-h-14 px-4 border w-40 bg-transparent" style={{ borderColor: QUIET }} />
						<button disabled={busy} className={button + " border-2"} style={{ borderColor: A }}>{busy ? "Learning it all again" : "Try that past"}</button>
					</form>
				</div>
			)}
			<a href="https://github.com/chrishayuk/knotrail-site/blob/main/playground/inside/src/learn/rules.rs" className="voice-system text-lg inline-block border-b pb-1 mt-10" style={{ borderColor: A }}>Read the Rust behind it →</a>
		</Stage>
	);
}
