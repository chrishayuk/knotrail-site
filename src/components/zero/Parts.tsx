"use client";
import type { ReactNode } from "react";
import { COLOUR, contender } from "@/data/zero/players";
import type { Thought } from "@/lib/zero/engine";
import type { Seat } from "./useMatch";

export const nameOf = (seat: Seat) => (seat === "human" ? "You" : contender(seat).name);
export const colourOf = (seat: Seat) => (seat === "human" ? COLOUR.human : COLOUR[contender(seat).kind]);
/** Two zeros would look the same, so the second is drawn paler. */
export const colours = (seats: [Seat, Seat]): [string, string] => { const [a, b] = seats.map(colourOf); return a === b ? [a, "var(--z-second)"] : [a, b]; };
export const count = (n: number) => n.toLocaleString("en-GB");
export const time = (us: number) => (us < 1000 ? `${Math.max(1, Math.round(us))} µs` : us < 1e6 ? `${(us / 1000).toFixed(us < 1e4 ? 1 : 0)} ms` : `${(us / 1e6).toFixed(1)} s`);
export const signed = (v: number, digits = 2) => (v < 0 ? "−" : "+") + Math.abs(v).toFixed(digits);
export const columns = (line: string) => [...line].map((c) => Number(c) + 1).join(" ");

export function SeatCard({ seat, colour, thought, thinking, turn }: { seat: Seat; colour: string; thought?: Thought; thinking: boolean; turn: boolean }) {
	const direct = seat !== "human" && contender(seat).mind.direct;
	return (
		<div className="z-seat" data-turn={turn || undefined} style={{ ["--seat" as string]: colour }}>
			<p className="z-seat-name"><i aria-hidden="true" />{nameOf(seat)}</p>
			{seat === "human" ? <p className="z-dim">{turn ? "Your move. Pick a column." : "Waiting."}</p> : !thought ? <p className="z-dim">{thinking ? "Thinking." : "Has not moved yet."}</p> : (
				<dl className="z-telemetry">
					<div><dt>{direct ? "Looks ahead" : "Simulations"}</dt><dd>{direct ? "never" : count(thought.simulations)}</dd></div>
					<div><dt>{thinking ? "Thinking" : "Thought for"}</dt><dd>{time(thought.microseconds)}</dd></div>
					{thought.value !== null && <div><dt>Expects</dt><dd>{signed(thought.value)}</dd></div>}
				</dl>
			)}
		</div>
	);
}
/** How the player spread its attention: visits after a search, shares without one. */
export function lean(t?: Thought | null): Map<number, number> | undefined {
	if (!t?.moves.length) return undefined;
	const all = t.moves.reduce((n, m) => n + m.visits, 0);
	return new Map(t.moves.map((m) => [m.move, all ? m.visits / all : m.value ?? 0]));
}
export function Attention({ thought, tint }: { thought: Thought; tint: string }) {
	const share = lean(thought) as Map<number, number>, searched = thought.simulations > 1;
	// Zero III says a column and nothing else. An empty chart would look like a finding.
	if (!thought.moves.length) return <p className="z-note">Zero III reports only its move here, so there is no attention to draw.</p>;
	return (
		<div className="z-attention" role="img" aria-label={"Attention by column: " + thought.moves.map((m) => `column ${m.move + 1} ${Math.round(100 * (share.get(m.move) ?? 0))} percent`).join(", ")}>
			{[0, 1, 2, 3, 4, 5, 6].map((c) => {
				const p = share.get(c), m = thought.moves.find((v) => v.move === c);
				return <div key={c} data-best={c === thought.best || undefined}><span className="z-bar"><i style={{ height: `${100 * (p ?? 0)}%`, background: tint }} /></span><b>{p === undefined ? "full" : `${Math.round(100 * p)}%`}</b><small>{searched && m && m.visits > 0 && m.value !== null ? signed(m.value) : " "}</small></div>;
			})}
		</div>
	);
}
export function Panel({ title, children, note }: { title: string; children: ReactNode; note?: string }) {
	return <section className="z-panel"><h2>{title}</h2>{children}{note && <p className="z-note">{note}</p>}</section>;
}
export const Failed = ({ why }: { why: string }) => (why ? <p role="alert" className="z-alert">{why} Reload the page to try again.</p> : null);