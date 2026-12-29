import type { Shape as Cells } from "@/lib/zero/miner";

/** A set of cells, as the learner knows it: where they are from each other, and nothing else. */
export function Shape({ cells, size = 56, dim }: { cells: Cells; size?: number; dim?: boolean }) {
	const xs = cells.map((c) => c[0]), ys = cells.map((c) => c[1]), x0 = Math.min(...xs), y1 = Math.max(...ys), w = Math.max(...xs) - x0 + 1, h = y1 - Math.min(...ys) + 1, side = Math.max(w, h, 4);
	return (
		<svg width={size} height={size} viewBox={`${(w - side) / 2} ${(h - side) / 2} ${side} ${side}`} role="img" aria-label={`${cells.length} cells: ${cells.map(([x, y]) => `${x - x0} across, ${y - Math.min(...ys)} up`).join("; ")}`} opacity={dim ? 0.45 : 1}>
			{cells.map(([x, y]) => <circle key={x + "," + y} cx={x - x0 + 0.5} cy={y1 - y + 0.5} r=".4" fill="var(--z-amber)" />)}
		</svg>
	);
}
