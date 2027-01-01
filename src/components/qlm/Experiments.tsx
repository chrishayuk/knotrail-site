"use client";
import { useState } from "react";
import { donors, percent, weigh } from "@/lib/qlm";
import recordings from "@/lib/qlm/lesson.json";
import { inside } from "@/lib/inside";

const original = ["animal", "milk", "basket", "whiskers"];
const revised = ["animal", "water", "kennel", "fur"];
export function Dax() {
	const [facts, set] = useState(original);
	const { weights, mouse } = weigh(facts);
	return (
		<div className="lab">
			<p className="eyebrow">In your browser · Controlled Dax experiment</p>
			<blockquote>
				The dax chased a <em>{mouse === null || mouse === 0.5 ? "___" : mouse > 0.5 ? "mouse" : "ball"}</em>.
			</blockquote>
			<p>Change what you know about the dax. Leave a fact out to see what it contributed.</p>
			<div className="q-facts">
				{["It is a small furry", "It likes", "It sleeps in a", "It has"].map((label, i) => (
					<label key={label}>
						{label}
						<select value={facts[i]} onChange={(e) => set(facts.map((f, j) => (i === j ? e.target.value : f)))}>
							<option value="">withheld</option>
							{[...new Set([original[i], revised[i]])].map((v) => (
								<option key={v}>{v}</option>
							))}
						</select>
					</label>
				))}
			</div>
			<div className="toolbar">
				<button onClick={() => set(revised)}>Try water, kennel and fur</button>
				<button onClick={() => set(["", "", "", ""])}>Withhold all</button>
				<button onClick={() => set(original)}>Restore</button>
			</div>
			<div className="inset" aria-live="polite">
				{mouse === null ? (
					"No shared facts. The learner abstains."
				) : (
					<>
						<strong>
							Mouse {percent(mouse)} · Ball {percent(1 - mouse)}
						</strong>
						{mouse === 0.5 ? " · Tie" : ""}
						<meter aria-label="Mouse" min="0" max="1" value={mouse} />
					</>
				)}
			</div>
			<div className="scroll">
				<table>
					<thead>
						<tr>
							{["Donor", "Kind", "Likes", "Sleeps in", "Has", "Chased", "Weight"].map((t) => (
								<th key={t}>{t}</th>
							))}
						</tr>
					</thead>
					<tbody>
						{donors.map((row, i) => (
							<tr key={row[0]}>
								{row.map((v, j) => (
									<td key={j}>{facts[j - 1] === v ? <strong>{v}</strong> : v}</td>
								))}
								<td>{weights[i].toFixed(2)}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<p>
				Each matching fact adds ¼ to a donor’s weight. Divide the weight behind mouse by all the weight to get its share. The animal description
				matches everyone. Try removing just that fact.
			</p>
			<p className="note">
				Browser calculation of the RELATE rule on the synthetic fixture. We supplied the relationships and the two possible outcomes. This tests
				transfer between examples, with no free-text generation.
			</p>
		</div>
	);
}

const prompts = ["Jo has a", "Ada has a", "Ben has a", "Eve has a", "Dax has a", "a"] as const;
type Prompt = keyof typeof recordings;
export function Lesson({ view }: { view: string }) {
	const [prompt, ask] = useState<Prompt>("Jo has a");
	const r = recordings[prompt] as {
		continuation: string;
		stop: string;
		pin: string;
		row: string;
		top: [string, number][];
		stages: [number, string, number][];
		items: [number, number, string][];
	};
	const next = prompt + " " + r.continuation.split(" ")[0];
	const canAdvance = !!r.continuation && Object.hasOwn(recordings, next);
	const [tiny, setTiny] = useState<{ prompt: string; answer: string }>();
	const comparison = view === "championship";
	async function compare() {
		setTiny({ prompt, answer: "Loading TinyStories…" });
		try {
			const engine = await inside();
			const ids = engine.encode(prompt);
			if (ids.length > 64) return setTiny({ prompt, answer: "Use a shorter prompt (up to 64 pieces)." });
			const [id] = engine.run(ids).top[0];
			setTiny({ prompt, answer: "“" + engine.decode([id]) + "”" });
		} catch {
			setTiny({ prompt, answer: "Unable to load TinyStories. Try again." });
		}
	}
	return (
		<div className="lab">
			<p className="eyebrow">Recorded Rust CLI · default learner</p>
			<p>{!["prediction", "playground"].includes(view) && "Four stories repeat 25 times each. "}Jo has a red ball, Ada a blue kite, Ben a gold boat and Eve a green hat. Try changing the name.</p>
			<p>Choose a recorded prompt to inspect its prediction.</p>
			<div className="toolbar">
				{prompts.map((p) => (
					<button key={p} aria-pressed={p === prompt} onClick={() => ask(p)}>
						{p}
					</button>
				))}
			</div>

			{r && (
				<>
					<blockquote aria-live="polite">
						{prompt} <em>{view === "generation" ? r.continuation || "…" : r.top[0][0]}</em>
					</blockquote>
					{view === "generation" && (
						<>
							<p>At each step, QLM takes its leading word and adds it to the prompt. It stops on an unknown output or after ten draws.</p>
							<button disabled={!canAdvance} onClick={() => ask(next as Prompt)}>
								{canAdvance ? "Take one step →" : "End of this recording"}
							</button>
						</>
					)}
					{comparison && (
						<>
							<p>Foundation’s first word appears above. Compare the first piece from TinyStories 1M using the same text.</p>
							<button onClick={compare}>Run TinyStories in this browser</button>
							{tiny?.prompt === prompt && <p role="status">Transformer · {tiny.answer}</p>}
						</>
					)}
					{["prediction", "playground"].includes(view) && (
						<div className="inset">
							<p className="note">
								Next-word probabilities after four short stories repeated 25 times each. A high probability here can reflect memorisation.
								Accuracy on new stories is untested in this lesson.
							</p>
							{r.top.map(([word, p], i) => (
								<div key={i}>
									<b>{word}</b> · {p < 0.0001 ? "under 0.01%" : percent(p)}
									<meter aria-label={word} value={p} min="0" max="1" />
								</div>
							))}
						</div>
					)}
					{["inside", "context", "playground"].includes(view) && (
						<>
							<p>
								Each stage can check one more earlier word. “Admitted” counts the training examples that still match the prompt at that stage.
							</p>
							<div className="scroll">
								<table>
									<thead>
										<tr>
											<th>Stage</th>
											<th>Admitted</th>
											<th>Leader</th>
											<th>Probability</th>
										</tr>
									</thead>
									<tbody>
										{r.stages.map(([n, w, p], i) => (
											<tr key={i}>
												<td>{i + 1}</td>
												<td>{n}</td>
												<td>{w}</td>
												<td>{percent(p)}</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
							{view !== "context" && (
								<details>
									<summary>Inspect the first matching observations</summary>
									{r.items.length ? (
										r.items.map(([story, slot, word], i) => (
											<p key={i}>
												Story {story + 1}, position {slot + 1} → <strong>{word}</strong>
											</p>
										))
									) : (
										<p>No historical matches on this page of evidence.</p>
									)}
									<small>
										Model {r.pin} · Prediction {r.row}
									</small>
								</details>
							)}
						</>
					)}
					<p className="note">This small synthetic lesson has a fixed output list. Each prompt uses the same training graph.</p>
				</>
			)}
		</div>
	);
}
