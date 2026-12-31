"use client";
import { useState } from "react";
import evidence from "./evidence.json";

const steps = [
	"Absolute addresses",
	"The limit",
	"A new origin",
	"Relative addresses",
	"Thirteen conditions",
	"Challenge the rule",
	"Change the board",
];
const sizes = [
	[7, 6],
	[8, 7],
	[9, 6],
];
const prior = "83dd6a1cc6e49bae3ffdfea04e87e0b695819acb2e9148edd502cf777e66a254";
const point = (x: number, y: number) => "(" + x + ", " + y + ")";

export default function Lab() {
	const [step, setStep] = useState(0);
	const [index, setIndex] = useState(7);
	const [size, setSize] = useState(0);
	const [cut, setCut] = useState(-1);
	const [off, setOff] = useState(false);
	const rule = evidence.rules[index];
	const [width, height] = sizes[size];
	const witness = size ? rule.larger[size - 1] : rule.witness;
	const { path, x, y } = cut < 0 ? witness : rule.cases[cut];
	const board: number[][] = Array.from({ length: width }, () => []);
	Array.from(path).forEach((move, i) => board[Number(move)].push(1 + (i % 2)));
	const relative = step >= 3;
	const hits = evidence.rules.filter((r) => r.tests.every(([u, v]) => board[x + u]?.[y + v] === 1));
	const active = hits.filter((r) => !off || r.n !== rule.n);
	const ax = (i: number) => i - (relative ? x : 0),
		ay = (j: number) => j - (relative ? y : 0);
	const targets = rule.tests.map(([u, v]) => point(ax(x + u), ay(y + v)));
	const absolute = hits.some((r) => r.placements.some(([a, b]) => a === x && b === y));
	const narrow = step <= 1 && size === 0;
	const description = [
		"Orange is about to move. The dotted circle marks the proposed landing. Each square has a fixed column and row, counted from zero at the bottom left.",
		"The earlier learner recognised just 28 specific placements. Move through the examples below and see where that memory runs out.",
		"The learner subtracted the proposed column from each column. For the row, it counted the pieces in that column and subtracted the count.",
		"The proposed move is now the origin. Three orange pieces can complete the same pattern anywhere the board allows it.",
		"Try another pattern. The new piece can occupy four slots horizontally and four on each diagonal. Gravity leaves just one vertical slot.",
		"Withdraw a whole condition to test coverage. Or omit one observation to see a recorded position that fools the weakened test.",
		"All observations are restored. Each larger board shows a new legal example of the selected condition. The offsets stay the same.",
	][step];
	function reset() {
		setCut(-1);
		setOff(false);
	}
	function jump(i: number) {
		reset();
		setSize(0);
		setStep(i);
	}
	const status = narrow
		? absolute
			? "Found at this address"
			: "Missed at this address"
		: cut >= 0
			? "False positive"
			: active.length
				? "Immediate win"
				: "No condition fires";
	return (
		<section className="hause-grid rp-lab" aria-label="Representation experiment">
			<div className="col-span-12 rp-track">
				{steps.map((s, i) => (
					<button
						key={s}
						aria-label={s}
						aria-current={step === i ? "step" : undefined}
						onClick={() => jump(i)}
					>
						{String(i + 1).padStart(2, "0")}
					</button>
				))}
			</div>
			<figure className="col-span-12 lg:col-span-7 rp-board">
				<figcaption>
					<span>
						{relative ? "Action-relative" : "Absolute"} &nbsp; / &nbsp; {width} × {height}
					</span>
					<span>Landing {point(ax(x), ay(y))}</span>
				</figcaption>
				<svg
					viewBox={[-0.32, -0.22, width + 1.12, height + 1.04].join(" ")}
					role="img"
					aria-label={
						"Proposed move " +
						point(ax(x), ay(y)) +
						". Required orange pieces at " +
						targets.join(", ") +
						". " +
						status
					}
				>
					{board.map((col, i) => (
						<g key={i}>
							<text x={i + 1} y={height + 0.57}>
								{ax(i)}
							</text>
							{Array.from({ length: height }, (_, j) => {
								const focus = rule.tests.findIndex(([u, v]) => i === x + u && j === y + v);
								const marked = focus >= 0 && !off && (step > 0 || absolute);
								const landing = i === x && j === y;
								return (
									<g key={j} transform={"translate(" + (i + 1) + " " + (height - j - 0.5) + ")"}>
										<title>
											{point(ax(i), ay(j)) +
												" · " +
												(landing
													? "proposed"
													: col[j] === 1
														? "orange"
														: col[j] === 2
															? "blue"
															: "empty")}
										</title>
										{!i && (
											<text x={-0.78} y={0.075}>
												{ay(j)}
											</text>
										)}
										<circle
											r={0.413}
											fill={col[j] === 1 ? "#ff9666" : col[j] === 2 ? "#748eab" : "#303f50"}
										/>
										{landing && (
											<>
												<circle
													r={0.415}
													stroke="#ff9666"
													fill="none"
													strokeDasharray=".133 .073"
													strokeWidth=".052"
												/>
												<path d="M-.17 0H.17M0-.17V.17" stroke="#ff9666" strokeWidth=".058" />
											</>
										)}
										{marked && (
											<>
												<circle
													r={0.465}
													fill="none"
													stroke={focus === cut ? "#ffd17f" : "white"}
													strokeWidth=".045"
												/>
												<text className="rp-num" y=".1">
													{focus === cut ? "×" : focus + 1}
												</text>
											</>
										)}
									</g>
								);
							})}
						</g>
					))}
				</svg>
				<div className="rp-legend">
					<span>＋ Proposed</span>
					<span>① ② ③ Required</span>
					<span>× Omitted</span>
				</div>
			</figure>
			<div className="col-span-12 lg:col-span-5 rp-controls">
				<div aria-live="polite">
					<small>Step {step + 1} of 7</small>
					<h2 className="voice-editorial">{steps[step]}</h2>
					<p>{description}</p>
					{step === 2 && (
						<pre>
							u = x − {x}
							{"\n"}v = y − {y}
						</pre>
					)}
					<div className="rp-status">
						<strong>{status}</strong>
						<p>
							{cut >= 0
								? "The remaining two checks pass. Orange cannot win immediately here. This counterexample blocks approval."
								: off
									? active.length
										? "Another acquired condition still covers this move."
										: "This move still wins on the board, but the learner has lost its reason to select it."
									: narrow
										? "The proposed piece completes a line. The absolute learner needs the entire placement in memory."
										: rule.axis + " · landing in slot " + rule.slot + " of 4"}
						</p>
					</div>
				</div>
				<div className="rp-choices rp-patterns" role="group" aria-label="Examples">
					{evidence.rules.map((r, i) => (
						<button
							key={i}
							aria-pressed={index === i}
							aria-label={"Condition " + r.n + ", " + r.axis + ", slot " + r.slot}
							onClick={() => {
								reset();
								setIndex(i);
							}}
						>
							{i + 1}
						</button>
					))}
				</div>
				{step === 5 ? (
					<div className="rp-intervene">
						<button
							aria-pressed={off}
							onClick={() => {
								setCut(-1);
								setOff(!off);
							}}
						>
							{off ? "Restore condition" : "Withdraw condition"}
						</button>
						{targets.map((t, i) => (
							<button
								key={i}
								aria-pressed={cut === i}
								onClick={() => {
									setOff(false);
									setCut(cut === i ? -1 : i);
								}}
							>
								{cut === i ? "Restore" : "Omit"} {i + 1} · {t}
							</button>
						))}
					</div>
				) : (
					<p className="rp-coords">
						{targets.map((t, i) => (
							<span key={i}>
								{i + 1} · {t}
							</span>
						))}
					</p>
				)}
				{step === 6 && (
					<div className="rp-choices">
						{sizes.map(([w, h], i) => (
							<button key={w} aria-pressed={size === i} onClick={() => setSize(i)}>
								{w} × {h}
							</button>
						))}
					</div>
				)}
				<div className="rp-actions">
					<button disabled={!step} onClick={() => jump(step - 1)}>
						← Back
					</button>
					<button onClick={() => jump((step + 1) % 7)}>
						{
							[
								"See the limit",
								"Find the origin",
								"Switch coordinates",
								"See all 13",
								"Test a withdrawal",
								"Restore and resize",
								"Start again",
							][step]
						}{" "}
						→
					</button>
				</div>
			</div>
			<details className="col-span-12">
				<summary>Inspect condition {rule.n} and its graph evidence</summary>
				<p>
					The original certification graph records the counterexamples. The later search recovered the
					same three tests as clause #{rule.acquired}. Each graph has its own node numbers. The
					interactive changes affect this local replay only.
				</p>
				<code>
					Acquired · {evidence.pin}
					<br />
					Certified · {prior}
					<br />
					Moves by column · {path}
				</code>
				<ul>
					{rule.graph.nodes.map((n) => (
						<li key={n.id}>
							<b>
								#{n.id} {n.type}
							</b>{" "}
							{n.xyz
								? point(n.xyz[0], n.xyz[1]) + " orange"
								: n.edges?.map(([edge, id]) => edge + " → #" + id).join(" · ")}
						</li>
					))}
				</ul>
			</details>
		</section>
	);
}
