import type { Day } from "@/lib/restart";

const A = "var(--color-accent)", QUIET = "var(--color-mist)", FG = "var(--fg)";
const SYSTEM = { fontFamily: "var(--font-system)" };
const W = 600, SHELF = 78, TILL = 176, CELL = 196;

/** The shop's days: boxes on the shelf, money taken so far, and a square for every day. A day whose results are not here is empty. */
export function ShopDays({ days, span, ran = [], before = [], label }: { days: Day[]; span: number; ran?: number[]; before?: Day[]; label: string }) {
	const w = W / span, x = (day: number) => (day + 0.5) * w;
	const most = Math.max(9000, ...[...days, ...before].map((d) => d.total ?? 0));
	const line = (all: Day[], y: (d: Day) => number | null) => all.reduce((path, d, i) => { const at = y(d); return at === null ? path : path + (path && y(all[i - 1]) !== null ? "L" : "M") + x(i).toFixed(1) + " " + at.toFixed(1); }, "");
	const shelf = (d: Day) => (d.shelf === null ? null : SHELF - (d.shelf / 80) * 58), till = (d: Day) => (d.total === null ? null : TILL - (d.total / most) * 74);
	return (
		<svg viewBox={`0 0 ${W} 214`} className="w-full h-auto" role="img" aria-label={label} fill="none">
			<text x={0} y={13} fill={FG} opacity={0.8} fontSize={14} style={SYSTEM}>Boxes on the shelf</text>
			<text x={0} y={102} fill={FG} opacity={0.8} fontSize={14} style={SYSTEM}>Money taken so far</text>
			<path d={`M0 ${SHELF}H${W}M0 ${TILL}H${W}`} stroke={QUIET} />
			{before.length > 0 && <path d={line(before, shelf) + line(before, till)} stroke={FG} strokeWidth={1.5} strokeDasharray="4 4" opacity={0.7} />}
			<path d={line(days, shelf) + line(days, till)} stroke={A} strokeWidth={2} />
			{Array.from({ length: span }, (_, day) => {
				const d = days[day], hot = Boolean(ran[day]);
				return <rect key={day} x={day * w + 0.6} y={CELL} width={Math.max(1, w - 1.2)} height={14} fill={hot ? A : d?.report ? QUIET : "var(--bg)"} stroke={d ? (hot ? A : QUIET) : QUIET} strokeWidth={0.8} opacity={d ? 1 : 0.3} strokeDasharray={d && !d.report && !hot ? "2 2" : undefined} />;
			})}
		</svg>
	);
}
/** What the squares mean. */
export const SQUARES = "One square is one day. Orange: worked out just now. Grey: the result is here. Dashed: it is not here.";
