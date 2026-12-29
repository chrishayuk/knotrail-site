"use client";
import { useId } from "react";

const S = 100, R = 38;
const x = (cell: number) => (cell % 7) * S + S / 2, y = (cell: number) => (5 - Math.floor(cell / 7)) * S + S / 2;
type Props = {
	cells: number[]; colours: [string, string]; line?: number[]; last?: number; legal?: number[];
	/** 0 to 1 for a column: how much the player leans to it. */
	lean?: Map<number, number>; best?: number; tint?: string; ring?: number[]; label?: string; onPlay?: (column: number) => void;
};
/** The board. Cell 0 is bottom left, and columns are counted from 1 for people. */
export function Board({ cells, colours, line = [], last, legal = [], lean, best, tint = "var(--z-amber)", ring = [], label = "Connect Four board", onPlay }: Props) {
	const id = useId().replace(/:/g, "");
	const lands = (column: number) => { for (let r = 0; r < 6; r++) if (!cells[r * 7 + column]) return r * 7 + column; return -1; };
	return (
		<div className="z-board">
			<svg viewBox="0 0 700 600" role="img" aria-label={label}>
				<defs>
					<mask id={"holes" + id}><rect width="700" height="600" fill="#fff" rx="26" />{cells.map((_, i) => <circle key={i} cx={x(i)} cy={y(i)} r={R} fill="#000" />)}</mask>
					{colours.map((c, i) => <radialGradient key={i} id={"disc" + i + id} cx="38%" cy="32%" r="75%"><stop offset="0" stopColor={`color-mix(in srgb, ${c} 60%, white)`} /><stop offset=".45" stopColor={c} /><stop offset="1" stopColor={c} stopOpacity=".72" /></radialGradient>)}
				</defs>
				<rect width="700" height="600" rx="26" className="z-well" />
				{cells.map((v, i) => v > 0 && (
					<g key={i} className={i === last ? "z-disc z-fall" : "z-disc"} style={{ ["--drop" as string]: `${-(y(i) + S)}px`, color: colours[v - 1] }} opacity={line.length && !line.includes(i) ? 0.35 : 1}>
						<circle cx={x(i)} cy={y(i)} r={R + 1} fill="#15181b" /><circle cx={x(i)} cy={y(i)} r={R + 1} fill={`url(#disc${v - 1}${id})`} />
					</g>
				))}
				<rect width="700" height="600" className="z-face" mask={`url(#holes${id})`} />
				{legal.map((c) => {
					const cell = lands(c), share = lean?.get(c) ?? 0;
					return cell < 0 || !lean ? null : <circle key={c} cx={x(cell)} cy={y(cell)} r={6 + 26 * Math.sqrt(Math.max(0, Math.min(1, share)))} fill={tint} opacity={c === best ? 0.55 : 0.22} className="z-lean" />;
				})}
				{best !== undefined && lands(best) >= 0 && <circle cx={x(lands(best))} cy={y(lands(best))} r={R - 3} fill="none" stroke={tint} strokeWidth="4" />}
				{line.map((i) => <circle key={"w" + i} cx={x(i)} cy={y(i)} r={R - 6} fill="none" stroke="#fff" strokeWidth="5" />)}
				{ring.map((i, k) => <circle key={"r" + k} cx={x(i)} cy={y(i)} r={R + 5} fill="none" stroke="var(--z-purple)" strokeWidth="5" />)}
			</svg>
			{onPlay && <div className="z-drops">{[0, 1, 2, 3, 4, 5, 6].map((c) => <button key={c} type="button" disabled={!legal.includes(c)} onClick={() => onPlay(c)} aria-label={`Play column ${c + 1}`}><span>{c + 1}</span></button>)}</div>}
			{!onPlay && <div className="z-numbers" aria-hidden="true">{[1, 2, 3, 4, 5, 6, 7].map((c) => <span key={c}>{c}</span>)}</div>}
		</div>
	);
}
/** The top stone of a column: where the last move of a line landed. */
export function landed(cells: number[], column: number): number {
	for (let r = 5; r >= 0; r--) if (cells[r * 7 + column]) return r * 7 + column;
	return -1;
}
