"use client";

import { useEffect, useRef, useState } from "react";
import { swap, tick } from "@chrishayuk/hause/sound";
import { Behind, Dots, timed, type Dot, type Version, type Wire } from "@/components/Behind";
import DATA from "@/data/tinystories.json";
import { load, type Guess, type Read, type Reader } from "@/lib/stories";

const A = "var(--color-accent)", QUIET = "var(--color-mist)", LENGTH = 24, FIRST = 9, END = 50256;
const PARTS = Array.from({ length: 16 }, (_, i) => i + 1);
type State = { start: number; tokens: number[]; added: string[]; off: number[]; read: Read; said: string };
type Saved = Version & { state: State };
const CHAIN: Wire[] = Array.from({ length: 17 }, (_, i) => [i, i + 1]);

/** A very small language model. Knotrail itself decides which parts run, compiled for the browser. */
export function StoryPicture() {
	const reader = useRef<Reader | null>(null);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const [now, setNow] = useState<State | null>(null);
	const [versions, setVersions] = useState<Saved[]>([]);
	const [status, setStatus] = useState<"" | "loading" | "writing" | "failed">("");
	useEffect(() => () => clearTimeout(timer.current), []);

	/** Ask the model, and keep what happened as a version. */
	const show = (name: string, s: Omit<State, "read" | "said">, say: (r: Read) => string, first = false): State => {
		const [read, ms] = timed(() => reader.current!(s.tokens, s.off)), state = { ...s, read, said: say(read) };
		setNow(state); setVersions((v) => [...v, { name, ran: first ? null : read.ran.length, kept: read.kept, ms, state }]);
		return state;
	};
	const begin = (start: number, off: number[], said: string, first = false) => show(DATA.starts[start].text, { start, tokens: DATA.starts[start].tokens, added: [], off }, () => said, first);
	const open = async () => {
		setStatus("loading");
		try {
			const [program, model] = await Promise.all(["/stories.wasm", "/tinystories.bin"].map(async (name) => {
				const file = await fetch(name);
				if (!file.ok) throw new Error("missing");
				return file.arrayBuffer();
			}));
			reader.current = await load(program, new Uint8Array(model));
			begin(0, [], "The model has read these words. The bars show what it thinks comes next.", true);
			setStatus("");
		} catch { setStatus("failed"); }
	};
	const write = (from: State) => {
		setStatus("writing");
		const step = (s: State) => {
			const next: Guess = s.read.guesses[0], tokens = [...s.tokens, next.token], added = [...s.added, next.text];
			let done = false;
			const next2 = show(`Added “${next.text.trim() || "new line"}”`, { ...s, tokens, added }, (read) => {
				const ended = read.guesses[0].token === END;
				done = ended || added.length >= LENGTH;
				return ended ? "Its best guess is now that the story ends here, so it stops." : done ? "It took its best guess each time. A new word changes everything, so every step ran for each one." : "Writing.";
			});
			tick();
			if (done) setStatus(""); else timer.current = setTimeout(() => step(next2), 110);
		};
		step(from);
	};
	const flip = (part: number) => {
		if (!now) return;
		const was = now.off.includes(part), off = was ? now.off.filter((p) => p !== part) : [...now.off, part].sort((a, b) => a - b);
		show(`Part ${part} ${was ? "on" : "off"}`, { ...now, off }, (read) => (read.ran.length === 0 ? "Knotrail remembered this, so nothing ran." : `${read.ran.length} of 18 steps ran. Everything before part ${part} was kept.`));
		swap();
	};

	if (!now) return (
		<div className="border-2 p-6 sm:p-10" style={{ borderColor: QUIET }}>
			<p className="voice-editorial text-3xl sm:text-4xl leading-tight">“{DATA.starts[0].text}…”</p>
			<p className="voice-system text-lg leading-relaxed opacity-85 mt-5">{status === "failed" ? "The model couldn't be loaded. Check your connection and try again." : "What comes next? The model has to be fetched first. It is about the size of a photo."}</p>
			<button onClick={open} disabled={status === "loading"} className="voice-system text-lg font-medium min-h-14 px-8 mt-7 w-full sm:w-auto" style={{ background: A, color: "var(--color-ink)" }}>{status === "loading" ? "Fetching" : status === "failed" ? "Try again" : "Fetch the model (5 MB)"}</button>
		</div>
	);
	const { start, added, off, read, said } = now, busy = status === "writing", full = added.length >= LENGTH || (added.length > 0 && read.guesses[0].token === END);
	const [label, go] = !full ? ["Write the story", () => write(now)] as const
		: off.length ? [off.length === 1 ? `Switch part ${off[0]} back on` : `Switch part ${off[off.length - 1]} back on`, () => flip(off[off.length - 1])] as const
		: [`Switch off part ${FIRST}`, () => flip(FIRST)] as const;
	const again = (next: number) => { begin(next, off, off.length ? (off.length === 1 ? "A part is" : "Some parts are") + " switched off. Let it write and compare." : "What will it write?"); tick(); };
	return (
		<div>
			<p className="voice-editorial text-2xl sm:text-3xl leading-snug min-h-44 sm:min-h-40">{DATA.starts[start].text}<span style={{ color: A }}>{added.join("")}</span></p>
			<div className="mt-8" role="group" aria-label="The model's 16 parts">
				<div className="grid grid-cols-8 sm:grid-cols-[repeat(16,minmax(0,1fr))] gap-1.5">
					{PARTS.map((p) => {
						const out = off.includes(p), ran = read.ran.includes(p) && !busy;
						return <button key={p} onClick={() => flip(p)} disabled={busy} aria-pressed={!out} aria-label={`Part ${p}, ${out ? "off" : "on"}${ran ? ", just ran" : ""}`} className="min-h-12 min-w-0 border-2 voice-system text-base" style={{ borderColor: ran ? A : QUIET, borderStyle: out ? "dashed" : "solid", background: out ? "transparent" : ran ? A : "color-mix(in srgb, var(--fg) 14%, var(--bg))", color: ran && !out ? "var(--color-ink)" : undefined }}>{out ? "off" : p}</button>;
					})}
				</div>
				<p className="voice-system text-base opacity-75 mt-3">The model&apos;s 16 parts, in order. One step before them reads the words, and one after them makes the guess. Orange ones just ran. Press one to switch it off.</p>
			</div>
			<div className="mt-8">
				<p className="voice-system text-lg">What comes next?</p>
				<ol className="mt-3 space-y-2">
					{read.guesses.map((g, i) => (
						<li key={i} className="grid grid-cols-[7rem_1fr_3rem] gap-3 items-center voice-system text-lg">
							<span className="truncate" style={{ color: i === 0 ? A : undefined }}>{g.token === END ? "(the end)" : g.text.trim() || "(new line)"}</span>
							<span className="h-4" aria-hidden="true"><span className="block h-full" style={{ width: `${Math.max(1, g.chance * 100)}%`, background: i === 0 ? A : QUIET }} /></span>
							<span className="text-right text-base opacity-85">{Math.round(g.chance * 100)}%</span>
						</li>
					))}
				</ol>
			</div>
			<p aria-live={busy ? "off" : "polite"} className="voice-system text-lg leading-relaxed mt-8 min-h-16">{said}</p>
			<div className="flex flex-wrap gap-3 mt-4">
				<button onClick={go} disabled={busy} className="voice-system text-lg font-medium min-h-14 px-8 w-full sm:w-auto" style={{ background: A, color: "var(--color-ink)" }}>{busy ? "Writing" : label}</button>
				<button onClick={() => again(start)} disabled={busy || !added.length} className="voice-system text-lg min-h-14 px-6 border flex-1 sm:flex-none" style={{ borderColor: QUIET }}>Start over</button>
				<button onClick={() => again((start + 1) % DATA.starts.length)} disabled={busy} className="voice-system text-lg min-h-14 px-6 border flex-1 sm:flex-none" style={{ borderColor: QUIET }}>Another start</button>
			</div>
			<Behind things={18} links={17} code="stories/src/lib.rs" versions={versions.map((v) => ({ ...v, back: busy ? undefined : () => { show(v.name, v.state, (r) => (r.ran.length === 0 ? "Knotrail remembered this, so nothing ran." : `${r.ran.length} of 18 steps ran.`)); swap(); } }))} says="Each step reads the one before it. Start at the top left and follow the line. The words go in first, then come the 16 parts, and the guess is last.">
				<Dots width={400} height={190} r={17} label="18 steps in one long line" wires={CHAIN} dots={Array.from({ length: 18 }, (_, i): Dot => { const row = Math.floor(i / 6), x = i % 6; return { id: i, x: 36 + (row === 1 ? 5 - x : x) * 65, y: 30 + row * 65, label: i === 0 ? "in" : i === 17 ? "out" : String(i), shape: i === 0 || i === 17 ? "round" : "square", ran: read.ran.includes(i), hollow: off.includes(i) }; })} />
			</Behind>
		</div>
	);
}
