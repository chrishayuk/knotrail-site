"use client";
import { useState } from "react";
import { learn, split } from "@/lib/qlm/bpe";
import vocabulary from "@/lib/qlm/vocabulary.json";

const lesson = vocabulary.lesson.join("\n");
const all = learn(lesson, 400);
const starter = "happy unhappy unhappiness found flibberwock";
/** Byte pair encoding on the ten-line lesson, one merge at a time. */
export function Builder() {
	const [count, set] = useState(0);
	const [text, edit] = useState(starter);
	const rules = all.slice(0, count);
	const last = rules.at(-1);
	const words = text.toLowerCase().match(/[a-z]+/g)?.slice(0, 8) ?? [];
	return (
		<div className="lab">
			<details>
				<summary>The ten sentences it learns from</summary>
				{vocabulary.lesson.map((line) => (
					<p key={line}>{line}</p>
				))}
			</details>
			<div className="q-row">
				<label htmlFor="merges">
					Merges · <b>{count}</b>
				</label>
				<input id="merges" type="range" min="0" max={all.length} value={count} onChange={(e) => set(Number(e.target.value))} />
				<div className="toolbar">
					<button onClick={() => set(Math.min(all.length, count + 1))} disabled={count === all.length}>
						Glue one more pair
					</button>
					<button onClick={() => set(20)}>20 merges</button>
					<button className="subtle" onClick={() => set(0)}>
						Start again ↺
					</button>
				</div>
			</div>
			<p aria-live="polite">
				{last
					? `Merge ${count} glued “${last[0]}” and “${last[1]}”. That pair of neighbours appeared ${last[2]} ${last[2] === 1 ? "time" : "times"}. No pair appeared more often.`
					: "No merges yet. Every word is single letters."}
			</p>
			{rules.length > 0 && (
				<div className="tokens small">
					{rules.map(([left, right], i) => (
						<button key={i} aria-pressed={i === count - 1} title={`Merge ${i + 1} · ${left} + ${right}`} onClick={() => set(i + 1)}>
							{left + right}
						</button>
					))}
				</div>
			)}
			<label className="eyebrow" htmlFor="split">
				Words to split
			</label>
			<input id="split" maxLength={120} value={text} onChange={(e) => edit(e.target.value)} />
			{words.map((word, i) => {
				const pieces = split(word, rules);
				return (
					<div className="q-row" key={i}>
						<b>{word}</b>
						<div className="tokens small">
							{pieces.map((piece, j) => (
								<span key={j}>{piece}</span>
							))}
						</div>
						<span>
							{pieces.length} {pieces.length === 1 ? "piece" : "pieces"}
						</span>
					</div>
				);
			})}
			<p className="note">
				Computed in your browser · A teaching version of byte pair encoding. It lower-cases the text, keeps letters only and never glues across a space. Published tokenizers learn
				from far more text, so their pieces differ. When two pairs are equally common, the one it met first wins.
			</p>
		</div>
	);
}
