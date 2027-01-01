"use client";
import { useState, useEffect } from "react";
import variants from "@/lib/qlm/variants.json";
import changes from "@/lib/qlm/interventions.json";
import examples from "@/lib/qlm/guide.json";
import measured from "@/lib/qlm/measured.json";
import vocabulary from "@/lib/qlm/vocabulary.json";
import recorded from "@/lib/qlm/sources.json";
import { bytes, format, percent } from "@/lib/qlm";

const lessons = {
	words: [
		"Words & bytes",
		"Why does Café take five bytes?",
		"C, a and f use one byte each. In UTF-8, é takes two. A spelling ID is a fingerprint of a word’s exact bytes. Both copies of Café start in different places but share an ID.",
		"Replace just one é with e. Do the IDs still match?",
	],
	spans: [
		"Overlapping spans",
		"Can two useful pieces share letters?",
		"In “unhappiness”, “un” and “nh” share the n. Each can help predict what follows. Pick a piece to withdraw its evidence.",
		"Try one story, then 100. Which pieces have enough evidence now?",
	],
	next: [
		"Next word",
		"What could come next?",
		"Choose a sentence beginning. Which word does the model expect after a space?",
		"Switch off one source of evidence at a time. Which one was holding “girl” back?",
	],
	invent: [
		"Invent a word",
		"Can QLM use a word you just made up?",
		"Put a new word in a short story twice. Can QLM spell it, suggest it and actually write it?",
		"Try “happy”, then “girl”. Both are in the lesson. What does QLM write each time? Copying alone can’t show understanding.",
	],
};
type Lesson = keyof typeof lessons;
type Report = typeof examples.spans;
function Candidates({ rows }: { rows: { form: string; probability: number; sources: string[] }[] }) {
	if (!rows.length) return <p>No complete word was proposed. The model can still predict individual bytes.</p>;
	const ranked = [...rows].sort((a, b) => b.probability - a.probability);
	return (
		<>
			<p>Chance of each spelling given a word starts after one space. Other spellings remain possible.</p>
			{ranked.map((p) => (
				<div key={p.form} className="guess">
					<strong>{p.form}</strong>
					<meter aria-label={p.form} min="0" max="1" value={p.probability} />
					<span>{(100 * p.probability).toFixed(3)}%</span>
				</div>
			))}
			<details>
				<summary>Where did these guesses come from?</summary>
				<p>
					Earlier words, text in your prompt, overlapping pieces and spelling can all point to one candidate. It gets one probability even if
					several routes suggest it.
				</p>
				{ranked.map((p) => (
					<p key={p.form}>
						<b>{p.form}</b> · {p.sources.join(", ")}
					</p>
				))}
			</details>
		</>
	);
}
function Occurrences() {
	const [text, edit] = useState(examples.words.text);
	const [ids, show] = useState<string[]>([]);
	const words = Array.from(text.matchAll(/\S+/gu), (m) => {
		const start = bytes(text.slice(0, m.index)).length;
		return { start, end: start + bytes(m[0]).length, form: m[0] };
	});
	useEffect(() => {
		let active = true;
		show([]);
		void Promise.all(
			Array.from(text.matchAll(/\S+/gu))
				.slice(0, 8)
				.map(async ([form]) => {
					const id = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(form));
					return Array.from(new Uint8Array(id), (v) => v.toString(16).padStart(2, "0")).join("");
				}),
		).then((ids) => {
			if (active) show(ids);
		});
		return () => {
			active = false;
		};
	}, [text]);
	const r = { words: words.map((w, i) => ({ ...w, identity: ids[i] ?? "…" })), text, bytes: new TextEncoder().encode(text) };

	const raw = Uint8Array.from(r.bytes!);
	return (
		<>
			<p>
				<textarea aria-label="Text to explore" rows={2} maxLength={256} value={text} onChange={(e) => edit(e.target.value)} />
				<button onClick={() => edit(examples.words.text)}>Reset example</button>
			</p>
			<small>Computed in your browser · UTF-8 and spelling IDs</small>
			<p>
				{r.words!.length} occurrences · {raw.length} bytes
			</p>
			{r.words!.slice(0, 8).map((w) => {
				const chunk = raw.slice(w.start, w.end),
					form = new TextDecoder().decode(chunk);
				return (
					<div className="occurrence" key={w.start}>
						<strong>{form}</strong>
						<span>
							Byte {w.start} · {chunk.length} bytes
						</span>
						<code title={w.identity}>ID {w.identity.slice(0, 10)}</code>
						<code>{bytes(form).join(" ")}</code>
					</div>
				);
			})}
			{r.words!.length > 8 && <small>Showing the first eight.</small>}
			<details>
				<summary>See every byte, including spaces</summary>
				<p>Each pair is one hexadecimal byte. A tab is 09, a line break is 0a and a space is 20.</p>
				<code>{bytes(r.text!).join(" ")}</code>
			</details>
		</>
	);
}
function Evidence() {
	const [key, select] = useState("un");
	const [one, small] = useState(false);
	const selected = Object.hasOwn(changes, key) ? changes[key as keyof typeof changes] : undefined;
	const x = selected ? { ...selected, key, restored: selected.restored } : undefined;
	const r: Report = examples.spans;

	const [kept, filter] = useState(true),
		[stage, set] = useState<"before" | "withdrawn" | "restored">("before");
	const rows = one ? [] : r.spans.filter((s) => !kept || s.evidence.contributes);
	const choose = (form: string) => {
		select(form);
		set("before");
	};
	const changed = x
		? x.before
				.map((v, i) => ({ v, i, change: Math.abs(v - x.withdrawn[i]) }))
				.filter((p) => p.change > 0)
				.sort((a, b) => b.change - a.change)
				.slice(0, 4)
		: [];
	return (
		<>
			<div className="q-row">
				<small>Recorded Rust CLI · unhappiness</small>
				<div className="toolbar">
					{[1, 100].map((n) => (
						<button
							key={n}
							aria-pressed={one === (n === 1)}
							onClick={() => {
								small(n === 1);
								choose("un");
							}}
						>
							{n === 1 ? "1 story" : "100 stories"}
						</button>
					))}
				</div>
				<b>{rows.length} matching spans</b>
				<label>
					<input type="checkbox" checked={kept} onChange={(e) => filter(e.target.checked)} /> Contributing only
				</label>
			</div>
			<p className="note">Four training matches, at least two checks and over one bit saved in total. Random letters can pass this rule too.</p>
			<div className="span-menu">
				{rows.map((s) => (
					<button key={s.start + "-" + s.end} aria-pressed={s.form === key} onClick={() => choose(s.form)}>
						<b>{JSON.stringify(s.form)}</b>
						<span>
							Byte {s.start} · {s.evidence.train} seen · {s.evidence.checks} checks
						</span>
						<span>
							{s.evidence.gain?.toFixed(3) ?? "—"} bits · {s.evidence.contributes ? "Contributes" : "Recorded only"}
						</span>
					</button>
				))}
			</div>
			{!rows.length && <p>Try 100 stories. One story gives too little evidence.</p>}
			{x && !one && (
				<div className="inset">
					<h3>After “{x.key}”</h3>
					<p>Use this piece alone as the prompt. These next bytes changed most when we withdrew it.</p>
					<div className="toolbar">
						{(["before", "withdrawn", "restored"] as const).map((s, i) => (
							<button key={s} aria-pressed={stage === s} onClick={() => set(s)}>
								{["Original", "Withdraw", "Restore"][i]}
							</button>
						))}
					</div>
					{changed.length === 0 && <p>No probability changed.</p>}
					{changed.map(({ i, v }) => (
						<div className="q-row" key={i}>
							<code>{i === 256 ? "End" : i === 32 ? "Space" : i > 32 && i < 127 ? String.fromCharCode(i) : "0x" + i.toString(16)}</code>
							<span>
								{percent(v)} → {percent(x[stage][i])}
							</span>
						</div>
					))}
					{stage === "restored" && x.before.length === 257 && x.before.every((v, i) => v === x.restored[i]) && (
						<p role="status">All 257 probabilities restored exactly.</p>
					)}
				</div>
			)}
			{!x && rows.length > 0 && <p>Choose a contributing piece to test its effect.</p>}
			{key === "un" && !one && <Checks />}
		</>
	);
}
/** The later checks that decided whether “un” passed, from the recorded report. */
function Checks() {
	const { witnesses, matched } = measured.result.audit;
	const letters = witnesses.map((w) => {
		const line = vocabulary.lesson[w.occurrence.story % vocabulary.lesson.length];
		const from = line.lastIndexOf(" ", w.occurrence.start) + 1;
		return { ...w, word: line.slice(from).split(/[ .]/)[0] };
	});
	return (
		<details className="inset">
			<summary>See the {letters.length} checks behind “un”</summary>
			<p>
				Each row is one place in the last 20 stories where “un” was followed by a letter. It shows the chance QLM gave that letter from the
				shorter pieces that passed, then with “un” added. These are the pieces alone, before whole words are blended in.
			</p>
			{letters.map((w, i) => (
				<div className="q-row" key={i}>
					<b>{w.word}</b>
					<span>
						next “{String.fromCharCode(w.next)}” · story {w.occurrence.story + 1}
					</span>
					<span>
						{(100 * w.prior).toFixed(1)}% → {(100 * w.candidate).toFixed(1)}%
					</span>
					<strong>{w.candidate > w.prior ? "Better" : "Worse"}</strong>
				</div>
			))}
			<p>
				{matched.improved} better, {matched.degraded} worse. Net gain · {matched.net.toFixed(3)} bits. The ten lines repeat, so each check
				appears twice.
			</p>
		</details>
	);
}
const sourceNames: Record<string, string> = {
	"history-0": "The word so far",
	"history-1": "One word back",
	"history-2": "Two words back",
	"history-3": "Three words back",
	prompt: "Your own prompt",
};
function Next() {
	const [happy, change] = useState(false);
	const [off, withdraw] = useState("");
	const row = recorded.sources.find((s) => s.name === off);
	return (
		<>
			<small>Recorded Rust CLI · 100 synthetic stories</small>
			<div className="toolbar">
				{["little", "happy"].map((word, i) => (
					<button
						key={word}
						aria-pressed={happy === !!i}
						onClick={() => {
							change(!!i);
							withdraw("");
						}}
					>
						In the garden the {word}
					</button>
				))}
			</div>
			<Candidates rows={happy ? variants.next : (row?.withdrawn.proposals ?? recorded.original.proposals)} />
			{!happy && (
				<div className="inset">
					<h3>Where does the word evidence come from?</h3>
					<p>
						QLM looks up earlier places that match the word so far and up to three words before it, and also looks inside your own prompt. Each
						of these five sources is a record in the graph. Switch one off and the prediction is worked out again without it.
					</p>
					<div className="toolbar">
						<button aria-pressed={!off} onClick={() => withdraw("")}>
							All five on
						</button>
						{recorded.sources.map((s) => (
							<button key={s.name} aria-pressed={off === s.name} onClick={() => withdraw(s.name)}>
								Without · {sourceNames[s.name].toLowerCase()}
							</button>
						))}
					</div>
					<p aria-live="polite">
						{row
							? `${sourceNames[row.name]} (${row.name}) is off. Over ${format(row.checks)} checks in the last 20 stories it had ${row.gain < 0 ? "cost" : "saved"} ${Math.abs(row.gain).toFixed(1)} bits in the word estimate. `
							: "All five sources are on. "}
						Reading this prompt now costs {(row?.withdrawn.bits ?? recorded.original.bits).toFixed(2)} bits
						{row ? `, against ${recorded.original.bits.toFixed(2)} with everything on.` : "."}
					</p>
					<small>Restoring a source brought back every recorded number exactly.</small>
				</div>
			)}
		</>
	);
}

const controls = ["happy", "girl", "bird", "zog"] as const;
export function Invention() {
	const [word, edit] = useState("flibberwock");
	const valid = word.length > 0 && !/[\s\p{Cc}]/u.test(word) && bytes(word).length <= 96;
	const control = controls.find((w) => w === word);
	const y = word === "flibberwock" ? examples.invent.invention : control ? variants[control] : null;
	return (
		<>
			<label>
				Invent a word
				<input aria-label="Invent a word" maxLength={96} value={word} onChange={(e) => edit(e.target.value)} />
			</label>
			<div className="toolbar">
				{["flibberwock", ...controls].map((w) => (
					<button key={w} aria-pressed={w === word} onClick={() => edit(w)}>
						{w}
					</button>
				))}
			</div>
			{!valid ? (
				<p>Enter one word of up to 96 UTF-8 bytes.</p>
			) : (
				<>
					<small>
						Computed in your browser · {bytes(word).length} bytes · {bytes(word).join(" ")}
					</small>
					<p className="continuation">
						A <b>{word}</b> is a small furry animal. The <b>{word}</b> lives in a tree. Yesterday I saw a{" "}
						<strong>{y?.generation.text || "___"}</strong>
					</p>
					{y ? (
						<>
							<small>Recorded Rust CLI · 100 synthetic stories</small>
							<p>
								Spelling cost · {y.spelling.bits.toFixed(2)} bits including stop
								<br />
								On the shortlist · {y.proposed ? "Yes" : "No"}
								<br />
								Written first · {y.generated ? "Yes" : "No"}
							</p>
							<p className="note">
								The green continuation takes the most likely next byte at each step.{" "}
								{y.generation.stop === "EndStory" ? "QLM chose to stop." : "The recording reached its byte limit."}
							</p>
							<details>
								<summary>Explore the shortlist</summary>
								<Candidates rows={y.proposals} />
							</details>
						</>
					) : (
						<p>
							The text preserves both occurrences. The byte alphabet can spell your word. To see an actual recorded prediction, choose
							one of the words above.
						</p>
					)}
				</>
			)}
		</>
	);
}

function Trial({ arm }: { arm: Lesson }) {
	const [, title, about, tip] = lessons[arm];
	return (
		<>
			<h1>{title}</h1>
			<p>{about}</p>
			<div className="lab">{arm === "words" ? <Occurrences /> : arm === "spans" ? <Evidence /> : arm === "next" ? <Next /> : <Invention />}</div>
			<p>
				<b>Try this.</b> {tip}
			</p>
		</>
	);
}
export function Guide() {
	const [arm, choose] = useState<Lesson>("words");
	return (
		<>
			<div className="toolbar">
				{(Object.keys(lessons) as Lesson[]).map((key, i) => (
					<button key={key} onClick={() => choose(key)} aria-pressed={arm === key}>
						{i + 1} · {lessons[key][0]}
					</button>
				))}
			</div>
			<Trial key={arm} arm={arm} />
		</>
	);
}
