"use client";
import { useId } from "react";

const S = 100, R = 38;
type Props = {
	cells: number[]; colours: [string, string]; line?: number[]; last?: number; legal?: number[];
	/** Other games have other boards. Cell 0 is bottom left in all of them. */
	w?: number; h?: number;
	/** 0 to 1 for a column: how much the player leans to it. */
	lean?: Map<number, number>; best?: number; tint?: string; ring?: number[]; label?: string; onPlay?: (column: number) => void;
	/** Empty cells that would finish something, and the lines they belong to. */
	targets?: number[]; links?: { cells: number[]; broken?: boolean }[];
};
/** The board. Columns are counted from 1 for people. */
export function Board({ cells, colours, w = 7, h = 6, line = [], last, legal = [], lean, best, tint = "var(--z-amber)", ring = [], targets = [], links = [], label = "Connect Four board", onPlay }: Props) {
	const id = useId().replace(/:/g, ""), all = Array.from({ length: w }, (_, c) => c), across = { gridTemplateColumns: `repeat(${w}, 1fr)` };
	const x = (cell: number) => (cell % w) * S + S / 2, y = (cell: number) => (h - 1 - Math.floor(cell / w)) * S + S / 2;
	const lands = (column: number) => { for (let r = 0; r < h; r++) if (!cells[r * w + column]) return r * w + column; return -1; };
	return (
		<div className="z-board">
			<svg viewBox={`0 0 ${w * S} ${h * S}`} role="img" aria-label={label}>
				<defs>
					<mask id={"holes" + id}><rect width={w * S} height={h * S} fill="#fff" rx="26" />{cells.map((_, i) => <circle key={i} cx={x(i)} cy={y(i)} r={R} fill="#000" />)}</mask>
					{colours.map((c, i) => <radialGradient key={i} id={"disc" + i + id} cx="38%" cy="32%" r="75%"><stop offset="0" stopColor={`color-mix(in srgb, ${c} 60%, white)`} /><stop offset=".45" stopColor={c} /><stop offset="1" stopColor={c} stopOpacity=".72" /></radialGradient>)}
				</defs>
				<rect width={w * S} height={h * S} rx="26" className="z-well" />
				{cells.map((v, i) => v > 0 && (
					<g key={i} className={i === last ? "z-disc z-fall" : "z-disc"} style={{ ["--drop" as string]: `${-(y(i) + S)}px`, color: colours[v - 1] }} opacity={line.length && !line.includes(i) ? 0.35 : 1}>
						<circle cx={x(i)} cy={y(i)} r={R + 1} fill="#15181b" /><circle cx={x(i)} cy={y(i)} r={R + 1} fill={`url(#disc${v - 1}${id})`} />
					</g>
				))}
				<rect width={w * S} height={h * S} className="z-face" mask={`url(#holes${id})`} />
				{legal.map((c) => {
					const cell = lands(c), share = lean?.get(c) ?? 0;
					return cell < 0 || !lean ? null : <circle key={c} cx={x(cell)} cy={y(cell)} r={6 + 26 * Math.sqrt(Math.max(0, Math.min(1, share)))} fill={tint} opacity={c === best ? 0.55 : 0.22} className="z-lean" />;
				})}
				{best !== undefined && lands(best) >= 0 && <circle cx={x(lands(best))} cy={y(lands(best))} r={R - 3} fill="none" stroke={tint} strokeWidth="4" />}
				{links.map((l, i) => { const a = l.cells[0], b = l.cells[l.cells.length - 1]; return <line key={"l" + i + l.cells.join()} className="z-link" data-broken={l.broken || undefined} x1={x(a)} y1={y(a)} x2={x(b)} y2={y(b)} transform={links.length > 1 && y(a) === y(b) ? `translate(0 ${(i % 2 ? 1 : -1) * 9})` : undefined} />; })}
				{targets.map((i) => <circle key={"t" + i} className="z-target" cx={x(i)} cy={y(i)} r={R - 5} />)}
				{line.map((i) => <circle key={"w" + i} cx={x(i)} cy={y(i)} r={R - 6} fill="none" stroke="#fff" strokeWidth="5" />)}
				{ring.map((i, k) => <circle key={"r" + k} cx={x(i)} cy={y(i)} r={R + 5} fill="none" stroke="var(--z-purple)" strokeWidth="5" />)}
			</svg>
			{onPlay && <div className="z-drops" style={across}>{all.map((c) => <button key={c} type="button" disabled={!legal.includes(c)} onClick={() => onPlay(c)} aria-label={`Play column ${c + 1}`}><span>{c + 1}</span></button>)}</div>}
			{!onPlay && <div className="z-numbers" style={across} aria-hidden="true">{all.map((c) => <span key={c}>{c + 1}</span>)}</div>}
		</div>
	);
}
/** The top stone of a column: where the last move of a line landed. */
export function landed(cells: number[], column: number): number {
	for (let r = 5; r >= 0; r--) if (cells[r * 7 + column]) return r * 7 + column;
	return -1;
}
