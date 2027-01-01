import type { Settled } from "@/lib/qsystems/engine";

/** The patterns that were found, and what is known of each: who does it (A), and what it is done to (B). */
export function Families({ all, settled, before = [] }: { all: string[]; settled: Settled[]; /** What was known before the last answer. */ before?: Settled[] }) {
	const read = (f: string) => JSON.parse(f) as [string[], string[]], kind = (f: string) => { const [pre, mid] = read(f); return pre.length ? 2 : mid.length > 1 ? 1 : 0; };
	return (
		<ul className="q-families" lang="fr">{[...all].sort((a, b) => kind(a) - kind(b) || a.localeCompare(b)).map((f) => {
			const [pre, mid] = read(f), known = settled.find((s) => s.family === f), part = (i: 0 | 1) => <b>{known ? "AB"[known.order[i]] : "?"}</b>;
			return <li key={f} data-known={known ? "" : undefined} data-new={known && !before.some((s) => s.family === f) ? "" : undefined}><span>{pre.join(" ")} {part(0)} {mid.join(" ")} {part(1)}</span></li>;
		})}</ul>
	);
}
