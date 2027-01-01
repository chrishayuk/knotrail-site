"use client";
import { useState } from "react";
import { bytes, format, percent, reach, show, source, type Analysis, type Unit } from "@/lib/qlm";
import samples from "@/lib/qlm/pieces.json";
import history from "@/lib/qlm/snapshots.json";
import graph from "@/lib/qlm/measured.json";
import changes from "@/lib/qlm/interventions.json";
import vocabulary from "@/lib/qlm/vocabulary.json";
import { Invention } from "./Guide";

const sentence = samples[0].text;
const fixed = new Set(vocabulary.lesson.join(" ").split(/\s+/));
function analyse(text: string, arm: string): Analysis {
	const words: Unit[] = Array.from(text.matchAll(/\S+/gu), (m, i) => {
		const start = bytes(text.slice(0, m.index)).length;
		return [m[0], start, start + bytes(m[0]).length, i, fixed.has(m[0])];
	});
	const trace = samples.find((s) => s.text === text && s.arm === arm);
	const pieces: Unit[] = trace?.pieces.map((p) => [p.token, p.start, p.end, words.findIndex((w) => w[1] < p.end && w[2] > p.start), true]) ?? [];
	const overlaps: Analysis["overlaps"] = [];
	for (const form of Object.keys(vocabulary.spans)) {
		for (let i = text.indexOf(form); i !== -1; i = text.indexOf(form, i + 1)) {
			const start = bytes(text.slice(0, i)).length;
			overlaps.push([form, start, start + bytes(form).length]);
		}
	}
	return { words, pieces, overlaps };
}

const modes = ["Words", "Subwords", "UTF-8", "QLM"];
function unitsForBytes(text: string, words: Unit[]): Unit[] {
	return bytes(text).map((b, i) => [b, i, i + 1, words.findIndex((w) => w[1] <= i && w[2] > i), true]);
}
export function Compare() {
	const [text, setText] = useState(sentence);
	const [mode, setMode] = useState(1);
	const [arm, setArm] = useState("v11");
	const [at, select] = useState<number | null>(null);
	const data = analyse(text, arm);
	const words = data?.words ?? [];
	const pieces = data?.pieces ?? [];
	const buffer = unitsForBytes(text, words);
	const units = [words, pieces, buffer, words][mode];
	const chosen =
		at !== null && units[at]
			? at
			: Math.max(
					0,
					units.findLastIndex((u) => u[3] === words.findIndex((w) => w[0] === "flibberwock")),
				);
	const focus = units[chosen];
	const matches = data?.overlaps.filter((s) => focus && s[1] < focus[2] && s[2] > focus[1]).sort((a, b) => b[2] - b[1] - (a[2] - a[1])) ?? [];
	const [key, pick] = useState("");
	const current = matches.find((m) => m[0] === key) ?? matches[0];
	const change = (value: string) => {
		setText(value);
		select(null);
		pick("");
	};
	return (
		<div className="lab compare">
			<div className="q-row">
				<label className="eyebrow" htmlFor="sentence">
					Edit the sentence
				</label>
				<button className="subtle" onClick={() => change(sentence)}>
					Reset ↺
				</button>
			</div>
			<textarea rows={2} id="sentence" maxLength={200} value={text} onChange={(e) => change(e.target.value.replace(/[\r\n]/g, " "))} />
			<div className="toolbar">
				{modes.map((label, i) => (
					<button
						key={label}
						aria-pressed={mode === i}
						onClick={() => {
							setMode(i);
							select(null);
						}}
					>
						{label}
					</button>
				))}
				{mode === 1 && (
					<select
						aria-label="Subword tokenizer"
						value={arm}
						onChange={(e) => {
							setArm(e.target.value);
							select(null);
						}}
					>
						<option value="v11">v11 · 71,260</option>
						<option value="v12">v12 · Unigram 16K</option>
						<option value="o200k">GPT-4o · o200k_base</option>
					</select>
				)}
			</div>
			{!text.trim() && <p>Type a sentence to begin.</p>}
			{mode === 1 && (
				<div className="toolbar">
					<button onClick={() => change(sentence)}>Garden sentence</button>
					<button onClick={() => change("unhappiness")}>unhappiness</button>
					{arm === "o200k" && <button onClick={() => change(" unhappiness")}>␣unhappiness, with a space in front</button>}
				</div>
			)}
			{mode === 1 && !pieces.length && (
				<p>Subword traces are recorded for the examples above. Choose Words, UTF-8 or QLM to explore your edit.</p>
			)}
			{units.length > 0 && text.trim() && (
				<>
					<div className={"tokens view" + mode}>
						{units.map(([word, start, end, index, known], i) => (
							<button
								key={i}
								className={mode === 0 && !known ? "unknown" : ""}
								title={word + " · bytes " + start + "–" + end}
								aria-pressed={i === chosen}
								data-reach={mode < 2 && i < chosen && i >= chosen - 2}
								onClick={() => {
									select(i);
									pick("");
								}}
							>
								{mode === 0 && !known ? "UNK" : show(word)}
							</button>
						))}
					</div>
					{focus && (
						<div aria-live="polite" className="readout">
							<b>
								{units.length} {["words", "pieces", "bytes", "words"][mode]}
							</b>
							<span>
								{show(focus[0])} · bytes [{focus[1]}, {focus[2]})
							</span>
							<span>{units.filter((u) => u[0] === focus[0]).length}× here</span>
							{mode < 2 && (
								<span>
									{Math.min(3, chosen + 1)} inputs → {reach(units, chosen)} {reach(units, chosen) === 1 ? "word" : "words"}
								</span>
							)}
						</div>
					)}
					{mode === 3 && (
						<>
							<p>{matches.length} contributing spans touch this word. Select a span to inspect the evidence.</p>
							<div className="tokens small">
								{matches.map(([form, start, end]) => (
									<button key={start + "-" + end} aria-pressed={form === current?.[0]} onClick={() => pick(form)}>
										{show(form)}
									</button>
								))}
							</div>
							{current && <Inspect form={current[0]} />}
						</>
					)}
					<p className="note">
						{
							[
								"Browser illustration · A fixed, case-sensitive word list from ten synthetic lines. Unseen spellings map to UNK. Punctuation stays attached.",
								arm === "o200k"
									? "Recorded from OpenAI’s published o200k_base tokenizer, the one GPT-4o uses · ▁ marks a space inside a piece. A space in front changes the pieces."
									: "Recorded tokenizer · ▁ marks the word boundary. Select any piece to highlight up to three consecutive inputs.",
								"Computed in your browser · Each pair of hexadecimal digits is one byte. Spaces survive, and one character may occupy several bytes.",
								"Browser lookup · Contributing UTF-8 spans recorded in the 100-story synthetic graph. Word boundaries here are handles for exploring overlaps. A span can cross them.",
							][mode]
						}
					</p>
				</>
			)}
		</div>
	);
}

function byteName(n: number) {
	return n === 32 ? "space" : n === 256 ? "stop" : n >= 33 && n < 127 ? "“" + String.fromCharCode(n) + "”" : "byte " + n;
}
function gain(n: number | null) {
	return n === null ? "—" : n !== 0 && Math.abs(n) < 0.001 ? (n < 0 ? "−" : "") + "<0.001" : n.toFixed(2);
}
function Inspect({ form }: { form: string }) {
	const [train, checks, bits] = vocabulary.spans[form as keyof typeof vocabulary.spans];
	return (
		<div className="inset">
			<b>{show(form)}</b> · {train} training matches · {checks} later checks · {gain(bits)} bits saved over the shorter endings that passed.
		</div>
	);
}
// The CLI says contributing and recorded. The page keeps its own two states.
const verdict = (d: string) => (d === "contributing" ? "retained" : d === "recorded" ? "rejected" : d);
function decision(d: string) {
	return d === "retained" ? "contributes" : d === "rejected" ? "recorded only" : d;
}
export function Growth() {
	const [step, setStep] = useState(2);
	const [all, expand] = useState(false);
	const [index, setIndex] = useState(1);
	const s = history.snapshots[step],
		c = s.candidates[index];
	const first = history.snapshots.find((r) => r.candidates[index].train !== null);
	const qualified = history.snapshots.find((r) => r.candidates[index].contributes);
	return (
		<div className="lab">
			<div className="q-row">
				<span className="eyebrow">Recorded · Synthetic lesson</span>
				<strong>
					{format(s.stories)} {step ? "stories" : "story"}
				</strong>
			</div>
			<input
				aria-label="Training stories"
				aria-valuetext={format(s.stories)}
				type="range"
				min={0}
				max={5}
				value={step}
				onChange={(e) => setStep(+e.target.value)}
			/>
			<div className="ticks">
				{["1", "10", "100", "1k", "10k", "100k"].map((v, i) => (
					<button key={v} aria-pressed={i === step} onClick={() => setStep(i)}>
						{v}
					</button>
				))}
			</div>
			<div className="timeline">
				{history.keys.slice(0, all ? undefined : 5).map((span, i) => (
					<div className="track" key={span}>
						<button className="label" aria-pressed={index === i} onClick={() => setIndex(i)}>
							{show(span)}
						</button>
						{history.snapshots.map((r, j) => {
							const d = r.candidates[i];
							const state = j > step ? "future" : verdict(d.decision);
							const label = show(span) + " · " + format(r.stories) + " · " + (state === "absent" ? "below threshold" : decision(state));
							return (
								<button
									key={j}
									className={"point " + state}
									aria-label={label}
									title={label}
									data-now={j === step}
									onClick={() => {
										setIndex(i);
										setStep(j);
									}}
								>
									<span>{state === "future" ? "" : state === "retained" ? "✓" : state === "rejected" ? "×" : "·"}</span>
								</button>
							);
						})}
					</div>
				))}
			</div>
			<div className="legend">
				<span>· Unlisted</span>
				<span>× Recorded only</span>
				<strong>✓ Contributes</strong>
			</div>
			<button
				className="subtle"
				onClick={() => {
					if (all && index >= 5) setIndex(1);
					expand(!all);
				}}
			>
				{all ? "Show five examples" : "Show all 14 candidates"}
			</button>
			<div className="inset" aria-live="polite">
				<h3>
					{show(c.span)} · {format(c.occurrences)} observations · {c.decision === "absent" ? "unlisted" : decision(verdict(c.decision))}
				</h3>
				<p>
					{c.train === null
						? "Below the discovery threshold."
						: format(c.train) + " discovery matches · " + format(c.checks ?? 0) + " checks · " + gain(c.gain) + " bits gained."}
				</p>
				<p>
					{first ? "First listed at " + format(first.stories) + " stories. " : ""}
					{qualified ? "First contributed at " + format(qualified.stories) + "." : "Did not contribute at these six stops."}
				</p>
				<small>Graph revision {s.pin.slice(0, 12)}</small>
			</div>
			<p className="note">
				Ten short stories repeat in order. At 100 stories the same ten appear in both the first 80 and the last 20. The checks can reward repetition. These 14 examples need at least four discovery matches, two
				later checks and more than one bit of total gain over the shorter suffixes that passed. None of these 14 examples stopped contributing at a later
				checkpoint. ␣ marks a space.
			</p>
			<p className="note">
				<strong>Could this happen by chance?</strong> Yes. We shuffled the letters, spaces and punctuation in the 100-story lesson.
				All 64 shuffles produced at least one passing piece. Across those runs, 1,290 of 25,312 recorded candidates passed (5.10%).
				Passing alone tells us little about meaning or performance on new stories.
			</p>
			<p className="note">
				<strong>And with nothing there to find?</strong> A separate study gave the same rule random letters, a to h, 64 times. Every one of the 64
				runs kept at least one piece: 3,768 of 98,068 candidates (3.8%). The same happened in all 64 runs where some letters were commoner than
				others.
			</p>
			<p className="note">
				<strong>Does the rule help on ordinary stories?</strong> Slightly. Four models each learned from 1,000 stories and were scored on the next
				100. Using only the pieces that passed beat using every recorded piece on 235 of the 400 stories and lost on 165. The saving was 1,303
				bits, about a third of one per cent. About one recorded piece in fifteen passed. A stricter rule that kept no random pieces lost on all
				400. These are development measurements on stories used in earlier research.{" "}
				<a className="action" href={source.replace("/tree/", "/blob/") + "/docs/lexical-qualification.md"}>
					Read the measurements →
				</a>
			</p>
			<details>
				<summary>How we tested shuffled text</summary>
				<p>
					We mixed all 4,470 bytes, then cut the text back into the original story lengths. Each run used the first 80 stories for discovery
					and the last 20 for checks. We counted every distinct candidate once per run, including single bytes. A piece can recur across runs.
					The percentage describes this particular shuffle test.
				</p>
				<p>
					We used Fisher–Yates with SplitMix64 seeds 1 to 64. Row zero gives the original lesson.{" "}
					<a className="action" href="/qlm/shuffled-lesson.csv" download>Download counts for every run (CSV)</a>
				</p>
			</details>
		</div>
	);
}

function Intervention({ form }: { form: string }) {
	const result = changes[form as keyof typeof changes];
	const [state, choose] = useState<"before" | "withdrawn" | "restored">("before");
	if (!result) return null;
	const i = result.before.indexOf(Math.max(...result.before));
	return (
		<div className="intervention">
			{form === "un" && (
				<p>Across ten checks, “un” helped eight times and hurt twice. Net gain · {graph.result.audit.matched.net.toFixed(3)} bits.</p>
			)}
			<p aria-live="polite">
				Chance of {byteName(i)} after <b>{form}</b> · <strong>{percent(result[state][i])}</strong>
			</p>
			<meter min="0" max="1" value={result[state][i]} aria-label="Probability" />
			<div className="toolbar">
				{(["before", "withdrawn", "restored"] as const).map((k, i) => (
					<button key={k} aria-pressed={k === state} onClick={() => choose(k)}>
						{["Original", "Withdraw", "Restore"][i]}
					</button>
				))}
			</div>
			<small>
				Recorded Rust CLI ·{" "}
				{state === "restored" ? "All 257 probabilities restored exactly." : "Only the selected span is suspended in the withdrawal trial."}
			</small>
		</div>
	);
}
export function Structure() {
	const [form, select] = useState("un");
	const record = graph.result.spans.find((s) => s.form === form);
	const actual = graph.result.spans.filter((s) => s.evidence?.contributes && s.form.length > 1);
	return (
		<div className="lab">
			<p className="eyebrow">Recorded · Synthetic graph at 100 stories</p>
			<div className="structure">
				<button onClick={() => select("phrase")} className="ghost">
					She spoke softly until his unhappiness faded.
				</button>
				<span>↓</span>
				<button className="big" onClick={() => select("unhappiness")}>
					unhappiness
				</button>
				<div className="branches">
					{["un", "happi", "ness", "happy"].map((f) => (
						<button key={f} onClick={() => select(f)} className={f === "un" ? "active" : "ghost"} aria-pressed={form === f}>
							{f}
						</button>
					))}
				</div>
				<code>{bytes("unhappiness").join(" ")}</code>
			</div>
			<p className="note">
				Solid green marks spans that contribute to the joint predictor. Dashed outlines are possible groupings. The link from “happi” to “happy”
				is illustrative. QLM learned no spelling change.
			</p>
			<h3>Contributing multi-byte overlaps</h3>
			<div className="letters" aria-hidden="true">
				{[..."unhappiness"].map((l, i) => (
					<span key={i}>{l}</span>
				))}
			</div>
			<div className="lanes">
				{actual.map((s) => (
					<button
						key={s.start + "-" + s.end}
						aria-pressed={form === s.form}
						style={{ gridColumn: s.start + 1 + " / " + (s.end + 1) }}
						onClick={() => select(s.form)}
					>
						{s.form}
					</button>
				))}
			</div>
			<div className="inset">
				<p>
					{form === "phrase" ? (
						"This is the original training sentence. It exceeds the 16-byte search limit."
					) : !record ? (
						"“happy” isn’t a substring of “unhappiness”. No link was acquired."
					) : (
						<>
							<b>{form}</b> · Bytes [{record.start}, {record.end}) · {record.evidence?.train} discovery matches · {record.evidence?.checks}{" "}
							checks · {gain(record.evidence?.gain ?? null)} bits gained. {record.evidence?.contributes ? "Contributes." : "Recorded only."}
						</>
					)}
				</p>
				{record?.evidence?.contributes && (
					<>
						<p>First listed at {["un", "ha", "ap", "pp"].includes(form) ? 10 : 100} stories. First contributed at 100.</p>
						<Intervention key={form} form={form} />
					</>
				)}
			</div>
		</div>
	);
}

export function Invent() {
	return (
		<div className="lab">
			<Invention />
		</div>
	);
}
