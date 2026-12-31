"use client";
import { useState } from "react";
import { clocks, checks } from "@/data/zero/rematch.json";
import { match } from "@/data/zero/editions";

const percent = (v: number) => v.toFixed(2) + "%";
const label = (ms: number) => (ms === 1000 ? "1 second" : ms + " ms");
const range = (v: number[]) => v[1].toFixed(2) + "–" + v[2].toFixed(2);
const y = (score: number) => 22 + (65 - score) * 9;
const x = (i: number) => 119 + 150 * i;
const sides = ["guided", "uct"] as const;
const colours = ["var(--z-amber)", "var(--rm-uct)"];

/** Four discrete time controls. Keep axes identical between editions and reveals. */
export function Ladder({
	focus,
	native = true,
	visible = 4,
	intervals = true,
	pick,
}: {
	focus: number;
	native?: boolean;
	visible?: number;
	intervals?: boolean;
	pick?: (i: number) => void;
}) {
	const shown = clocks.slice(0, visible);
	return (
		<svg
			viewBox="0 0 660 350"
			className="rm-plot"
			role="img"
			aria-label="Share of points by CPU time per move. Fifty percent is level with ARENA."
		>
			<rect x={x(focus) - 63} y={9} width={126} height={295} rx={10} fill="var(--z-amber)" opacity=".06" />
			{[35, 40, 45, 50, 55, 60, 65].map((n) => (
				<g key={n}>
					<text x={48} y={y(n) + 6} textAnchor="end">
						{n}%
					</text>
					<path
						d={"M60 " + y(n) + "H644"}
						stroke={n === 50 ? "var(--z-text)" : "var(--z-edge)"}
						strokeDasharray={n === 50 ? "6 5" : undefined}
						strokeWidth={n === 50 ? 1.7 : 1}
					/>
				</g>
			))}
			{(native ? sides : (["python"] as const)).map((role, j) => {
				const data = shown.map((c) => c[role].score);
				return (
					<g key={role} stroke={colours[j]} fill={colours[j]}>
						<polyline
							fill="none"
							strokeWidth="3"
							strokeDasharray={j ? "8 6" : undefined}
							points={data.map((a, i) => x(i) + "," + y(a[0])).join(" ")}
						/>
						{data.map(([v, l, h], i) => (
							<g key={i} transform={"translate(" + x(i) + " 0)"}>
								{intervals && <path d={"M-8 " + y(h) + "h16 M0 " + y(h) + "V" + y(l) + " M-8 " + y(l) + "h16"} strokeWidth="2.5" />}
								{j ? <rect x="-6" y={y(v) - 6} width="12" height="12" /> : <circle cy={y(v)} r={focus === i ? 9 : 6} />}
								{focus === i && <circle cy={y(v)} r="14" fill="none" strokeWidth="2" />}
							</g>
						))}
					</g>
				);
			})}
			{clocks.map((c, i) => (
				<g key={c.ms} onClick={() => pick?.(i)} style={{ cursor: pick ? "pointer" : "default" }}>
					<text x={x(i)} y={331} textAnchor="middle" style={{ fill: i === focus ? "var(--z-text)" : undefined }}>
						{label(c.ms)}
					</text>
					<rect x={x(i) - 70} y={0} width="140" height="350" fill="transparent" />
				</g>
			))}
		</svg>
	);
}
export function Score({ name, score, uct = false, intervals = true }: { name: string; score: number[]; uct?: boolean; intervals?: boolean }) {
	return (
		<div className={uct ? "rm-value rm-uct" : "rm-value"}>
			<span>
				{uct ? "■" : "●"} {name}
			</span>
			<b>{percent(score[0])}</b>
			{intervals && <small>95% CI · {range(score)}%</small>}
		</div>
	);
}
export function Rematch() {
	const [native, setNative] = useState(true),
		[focus, setFocus] = useState(3);
	const c = clocks[focus],
		guided = native ? c.guided : c.python;
	const prior = match("ii", String(c.ms));
	const wdl = native ? c.guided.wdl : [prior.wins, prior.draws, prior.losses];
	return (
		<section className="z-panel rm-lab" aria-label="Compare championship scores">
			<div className="rm-switch">
				<div className="z-tabs" role="group" aria-label="Opponent implementation">
					<button aria-pressed={native} onClick={() => setNative(true)}>
						III · Native ARENA
					</button>
					<button aria-pressed={!native} onClick={() => setNative(false)}>
						II · Python ARENA
					</button>
				</div>
				<div className="z-tabs" role="group" aria-label="CPU time per move">
					{clocks.map(({ ms }, i) => (
						<button key={ms} aria-pressed={focus === i} onClick={() => setFocus(i)}>
							{label(ms)}
						</button>
					))}
				</div>
			</div>
			<div className="rm-grid">
				<div>
					<Ladder native={native} focus={focus} pick={setFocus} />
					<p className="z-note">
						Share of points against ARENA. The dashed line marks 50%. Whiskers show paired 95% confidence intervals. A draw earns half a point.
					</p>
				</div>
				<div aria-live="polite" className="rm-details">
					<h2>{label(c.ms)} per move</h2>
					<div className="rm-pair">
						<Score name="Zero Guided" score={guided.score} />
						{native && <Score name="Plain UCT" score={c.uct.score} uct />}
					</div>
					{native && (
						<p className="rm-gap">
							<b>+{c.difference[0].toFixed(2)} percentage points</b> for Guided
							<br />
							Paired 95% CI · {range(c.difference)} points
						</p>
					)}
					{!native && (
						<p>
							The historical Python championship had no matched plain UCT arm. Its 512 openings differ from the native panel. Changing tabs
							changes the games as well as the implementation.
						</p>
					)}
					<div className="rm-work">
						<div>
							Won / drew / lost<span>Mean CPU · player / ARENA</span>
						</div>
						{[guided, ...(native ? [c.uct] : [])].map((entry, i) => (
							<div key={i}>
								<b>
									{i ? "UCT" : "Guided"} · {(i ? c.uct.wdl : wdl).join(" / ")}
								</b>
								<span>{entry.cpu.map((v) => v.toFixed(3)).join(" / ")} ms</span>
							</div>
						))}
					</div>
				</div>
			</div>
		</section>
	);
}

export function Speed() {
	return (
		<p>
			In the original check, a search of 100 simulations averaged {checks[0][0].toFixed(2)} ms in Python and {checks[0][1].toFixed(2)} ms in
			native code, a {checks[0][2].toFixed(2)}× speedup. A separate Foundation check measured {checks[1][0].toFixed(2)} and{" "}
			{checks[1][1].toFixed(2)} ms ({checks[1][2].toFixed(2)}×). These checks timed a whole search. The Python loop also rebuilt each position
			before searching. Native timing began after that step.
		</p>
	);
}
