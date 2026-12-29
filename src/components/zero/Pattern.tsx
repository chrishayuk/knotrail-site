import type { Term } from "@/lib/zero/engine";

const EMPTY = 1, MINE = 2, THEIRS = 4, OFF = 8;
const NAMES: [number, string][] = [[MINE, "mine"], [THEIRS, "theirs"], [EMPTY, "empty"], [OFF, "off the board"]];
export const accepts = (mask: number) => NAMES.filter(([bit]) => mask & bit).map(([, name]) => name).join(" or ");
/** One learned pattern. The diamond is the cell that the move fills; the other cells are what has to be there. */
export function Pattern({ term, size = 56 }: { term: Term; size?: number }) {
	const xs = [0, ...term.tests.map((t) => t[0])], ys = [0, ...term.tests.map((t) => t[1])];
	const x0 = Math.min(...xs), y1 = Math.max(...ys), w = Math.max(...xs) - x0 + 1, h = y1 - Math.min(...ys) + 1, side = Math.max(w, h, 4);
	return (
		<svg width={size} height={size} viewBox={`${(w - side) / 2} ${(h - side) / 2} ${side} ${side}`} role="img" aria-label={term.tests.map(([dx, dy, mask]) => `${Math.abs(dx)} ${dx < 0 ? "left" : "right"}, ${Math.abs(dy)} ${dy < 0 ? "down" : "up"}: ${accepts(mask)}`).join("; ")}>
			<path d={`M${-x0 + 0.5} ${y1 + 0.15}l.35 .35l-.35 .35l-.35 -.35z`} fill="none" stroke="currentColor" strokeWidth=".09" />
			{term.tests.map(([dx, dy, mask], i) => {
				const cx = dx - x0 + 0.5, cy = y1 - dy + 0.5, only = mask & ~OFF;
				const fill = only === MINE ? "var(--z-amber)" : only === THEIRS ? "var(--z-rival)" : "none";
				const stroke = only & MINE ? "var(--z-amber)" : only & THEIRS ? "var(--z-rival)" : "var(--z-grey)";
				return <circle key={i} cx={cx} cy={cy} r=".36" fill={fill} stroke={stroke} strokeWidth=".09" strokeDasharray={only === MINE || only === THEIRS || only === EMPTY ? undefined : ".16 .12"} />;
			})}
		</svg>
	);
}
