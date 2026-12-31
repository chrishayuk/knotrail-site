"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { percent } from "@/lib/qlm";
import recordings from "@/lib/qlm/relational.json";

type Run = keyof typeof recordings;

const lessons = [
	{
		tab: "Neighbours",
		title: "Who looks like Dax?",
		prompt: "Dax drinks milk. Look for another animal associated with the same action and the same drink.",
		options: [["similarity", "Shared clues"]],
	},
	{
		tab: "Withdraw a clue",
		title: "What if we forget the milk?",
		prompt: "We know what four other animals chased. Our only observation about Dax is “dax drinks milk”. Withdraw it, then bring it back.",
		options: [
			["dax", "Original"],
			["withdrawn", "Withdraw milk"],
			["restored", "Restore milk"],
		],
	},
	{
		tab: "Witnesses",
		title: "How many witnesses saw a kite?",
		prompt: "Four reports say kite. One says ball. Keep the words fixed and change where the reports came from.",
		options: [
			["independent", "Independent reports"],
			["witnesses", "Three copies"],
			["unknown", "Origin unknown"],
		],
	},
	{
		tab: "Two hops",
		title: "Can a kitten connect Dax to a cat?",
		prompt: "In this lesson the kitten drinks milk and sleeps in a basket. It has never chased anything we know of. Try allowing a second hop.",
		options: [
			["short", "One hop"],
			["transfer", "Two hops"],
		],
	},
] as const;

const interpretation: Record<Run, string> = {
	similarity:
		"Cat and kitten share both “drinks” and “milk” with Dax. Dog shares only “drinks”. The sparse model combines context similarity with how often each answer appears.",
	dax: "The cat and kitten both drink milk and chase a mouse. Their experience supplies a possible answer for Dax.",
	withdrawn: "Dax has lost the only recorded link to those animals. There is no evidence to transfer.",
	restored: "The milk observation is back. Compare the candidates with the original run.",
	independent: "With a separate source for each report, the four kite reports carry more weight.",
	witnesses: "Three kite reports repeat the first. That leaves one source for kite and one for ball.",
	unknown: "One report has an unknown origin. We can no longer establish how many independent sources we have.",
	short: "The kitten shares the milk clue with Dax. It has no chase observation to offer.",
	transfer: "Milk links Dax to the kitten. The basket links the kitten to the cat. Only the cat supplies a mouse chase.",
};

export function RecordedAnswer({ run }: { run: Run }) {
	const result = recordings[run];
	return (
		<div className="qe-answer">
			<small>Recorded Rust v1 · {result.mode.replaceAll("_", " ")}</small>
			<div>
				{result.query} <em>{result.selected ?? "___"}</em>
			</div>
			{!result.selected && <strong>No choice · {result.reason.replaceAll("_", " ")}</strong>}
			{result.candidates.length > 0 && <small>Share of candidate support</small>}
			{result.candidates.map((c) => (
				<div className="qe-score" key={c.form}>
					<span>{c.form}</span>
					<meter min={0} max={1} value={c.probability} aria-label={c.form} />
					<b>{percent(c.probability)}</b>
				</div>
			))}
		</div>
	);
}

export function DaxReplay() {
	const [run, set] = useState<"dax" | "withdrawn" | "restored">("dax");
	return (
		<div className="lab qe-split">
			<div>
				<small>Recorded experiment · Dax</small>
				<h3>Take away the only fact about Dax.</h3>
				<p>We have four animals with a recorded chase. Only the cat and kitten drink milk. Try removing “dax drinks milk” from the graph.</p>
				<div className="toolbar">
					<button aria-pressed={run === "withdrawn"} onClick={() => set("withdrawn")}>
						Withdraw milk
					</button>
					<button disabled={run !== "withdrawn"} onClick={() => set("restored")}>
						Restore milk
					</button>
				</div>
			</div>
			<div aria-live="polite" aria-atomic="true">
				<RecordedAnswer run={run} />
				<p className="note">
					{run === "withdrawn" ? interpretation.withdrawn : "The only proposed answer gets all the support. The model could still be wrong."}
				</p>
			</div>
		</div>
	);
}

function Evidence({ run }: { run: Run }) {
	const result = recordings[run];
	const [trace, select] = useState("");
	const candidate = result.candidates.find((c) => c.form === trace);
	return (
		<div>
			<small>Observations · {result.facts.length} rows</small>
			{result.candidates.length > 0 && (
				<div className="toolbar" role="group" aria-label="Trace evidence">
					<button aria-pressed={!candidate} onClick={() => select("")}>
						All
					</button>
					{result.candidates.map((c) => (
						<button key={c.form} aria-pressed={trace === c.form} onClick={() => select(c.form)}>
							Trace {c.form}
						</button>
					))}
				</div>
			)}
			{candidate && (
				<p role="status" className="note">
					{candidate.form} · {candidate.evidence.length} cited {candidate.evidence.length === 1 ? "observation" : "observations"} ·{" "}
					{candidate.roots.length} original {candidate.roots.length === 1 ? "source" : "sources"}
				</p>
			)}
			<ol className="qe-ledger">
				{result.facts.map((fact, i) => {
					const cited = candidate && fact.relations.some((id) => candidate.evidence.includes(id));
					return (
						<li key={fact.id} className={cited ? "qe-cited" : ""}>
							<span>{String(i + 1).padStart(2, "0")}</span>
							{fact.enabled ? <b>{fact.text}</b> : <s>{fact.text}</s>}
							<small>
								{cited ? "✓ " : ""}
								{!fact.enabled ? "Withdrawn" : typeof fact.source === "object" ? "Copy of " + (fact.source.derived + 1) : fact.source}
							</small>
						</li>
					);
				})}
			</ol>
			<details>
				<summary>Inspect this recording</summary>
				<p className="note">
					The pin identifies the recorded graph revision. Evidence lists relation IDs. Roots identify the original observations in that revision.
				</p>
				<pre tabIndex={0}>{JSON.stringify(result, null, 2)}</pre>
			</details>
		</div>
	);
}

export function RelationalLab() {
	const [section, setSection] = useState(0);
	const [choice, pick] = useState(0);
	const heading = useRef<HTMLHeadingElement>(null);
	const focusHeading = useRef(false);
	useLayoutEffect(() => {
		if (focusHeading.current) {
			heading.current?.focus();
			focusHeading.current = false;
		}
	}, [section]);
	const goToLesson = (index: number) => {
		if (index === section) heading.current?.focus();
		else focusHeading.current = true;
		setSection(index);
		pick(0);
	};
	const lesson = lessons[section];
	const [run] = lesson.options[choice];
	return (
		<>
			<div className="toolbar" role="group" aria-label="Exercises">
				{lessons.map(({ tab }, i) => (
					<button
						key={tab}
						aria-pressed={section === i}
						onClick={() => {
							setSection(i);
							pick(0);
						}}
					>
						{i + 1} · {tab}
					</button>
				))}
			</div>
			<h1 ref={heading} tabIndex={-1}>
				{lesson.title}
			</h1>
			<p className="lead">{lesson.prompt}</p>
			{lesson.options.length > 1 && (
				<div className="toolbar" role="group" aria-label="Recorded states">
					{lesson.options.map(([key, label], i) => (
						<button key={key} aria-pressed={choice === i} onClick={() => pick(i)}>
							{label}
						</button>
					))}
				</div>
			)}
			<div className="lab qe-split qe-evidence">
				<div aria-live="polite" aria-atomic="true">
					<RecordedAnswer run={run} />
					<p>{interpretation[run]}</p>
					{run === "similarity" && (
						<>
							<h3>Neighbours of Dax</h3>
							<table>
								<thead>
									<tr>
										<th>Word</th>
										<th>Shared</th>
										<th>Cosine</th>
									</tr>
								</thead>
								<tbody>
									{recordings.similarity.neighbours.map((n) => (
										<tr key={n.form}>
											<td>{n.form}</td>
											<td>{n.shared}</td>
											<td>{n.cosine.toFixed(3)}</td>
										</tr>
									))}
								</tbody>
							</table>
							<p className="note">
								Cosine compares the directions of two vectors. Here each axis represents a context. A value of 1 means the directions match.
								“Shared” counts contexts in the same relative positions.
							</p>
						</>
					)}
				</div>
				<Evidence key={run} run={run} />
			</div>
			<div className="qe-links">
				<button className="subtle" onClick={() => goToLesson(0)}>
					Reset lab
				</button>
				{section + 1 < lessons.length && <button onClick={() => goToLesson(section + 1)}>Next · {lessons[section + 1].tab} →</button>}
			</div>
		</>
	);
}
