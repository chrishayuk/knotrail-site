import type { ReactNode } from "react";
import { PLACES, VERBS } from "@/data/qsystems/story";
import { depth, type Head, isLeaf, parts, type Pattern, type Rule, type Tree as Meaning } from "@/lib/qsystems/learner";

export const count = (n: number | bigint) => n.toLocaleString("en-GB");
/** The one thing to press. The film page presses it with a key. */
export const Next = ({ children, onClick, off = false }: { children: ReactNode; onClick: () => void; off?: boolean }) => <button type="button" className="q-button q-next" data-next onClick={onClick} disabled={off}>{children}</button>;
export const Button = ({ children, onClick, on, off = false }: { children: ReactNode; onClick: () => void; on?: boolean; off?: boolean }) => <button type="button" className="q-button" onClick={onClick} aria-pressed={on} disabled={off}>{children}</button>;
export const Failed = ({ why }: { why: string }) => why ? <p className="q-alert" role="alert">{why} Load the page again to try once more.</p> : null;
export const More = ({ title, children }: { title: string; children: ReactNode }) => <details className="q-more"><summary>{title}</summary><div>{children}</div></details>;
export const Year = ({ year, children }: { year: 1969 | 2026; children: ReactNode }) => <p className="q-year"><b>{year}</b><span>{children}</span></p>;
/** A sentence as the machine writes it. */
export const Words = ({ text, wrong = false }: { text: string; wrong?: boolean }) => <span className="q-words" lang="fr" data-wrong={wrong || undefined}>{text.replace(/ \.$/, ".")}</span>;

type Spot = { x: number; y: number; text: string; leaf: boolean; from?: [number, number]; level: number };
/** A meaning, as a tree: the verb, who does it, and what it is done to. */
export function Tree({ tree, shown = 2, label }: { tree: Meaning; /** How deep the lessons went. What lies deeper is marked. */ shown?: number; label?: string }) {
	const spots: Spot[] = [], W = 132, H = 74;
	let next = 0;
	const lay = (t: Meaning, level: number): [number, number] => {
		const y = level * H + 24;
		if (isLeaf(t)) { const x = next++ * W + W / 2; spots.push({ x, y, text: t[1], leaf: true, level }); return [x, y]; }
		const kids = parts(t).map((p) => { const at = spots.length; const spot = lay(p, level + 1); return { spot, at }; }), x = (kids[0].spot[0] + kids[1].spot[0]) / 2;
		for (const k of kids) spots.find((s) => s.x === k.spot[0] && s.y === k.spot[1])!.from = [x, y];
		spots.push({ x, y, text: (t[1] as Head)[1], leaf: false, level });
		return [x, y];
	};
	lay(tree, 0);
	const w = next * W, h = (depth(tree) + 1) * H + 50;
	return (
		<svg className="q-tree" viewBox={`0 0 ${w} ${h}`} style={{ maxWidth: `${w / 17}em` }} role="img" aria-label={label ?? "The meaning of the sentence, as a tree"}>
			{spots.map((s, i) => s.from && <path key={"p" + i} d={`M${s.from[0]} ${s.from[1] + 10}L${s.x} ${s.y - 16}`} data-beyond={(!s.leaf && s.level > shown) || (s.leaf && s.level > shown + 1) || undefined} />)}
			{spots.map((s, i) => <text key={i} x={s.x} y={s.y + 5} data-leaf={s.leaf || undefined} data-beyond={(!s.leaf && s.level > shown) || (s.leaf && s.level > shown + 1) || undefined}>{s.text}</text>)}
		</svg>
	);
}
/** The words of a rule. A is who does it, and B is what it is done to. */
export const say = (p: Pattern) => p.map((x, i) => (typeof x === "number" ? <b key={i}>{x ? "B" : "A"}</b> : x === "." ? null : <span key={i}>{x}</span>));
export type Mark = "new" | "inferred" | "waits" | "empty";
/** Every learned rule in its place: where the sentence stands, and which verb it has. */
export function RuleTable({ rules, mark, verbs = Object.keys(VERBS) }: { rules: Rule[]; mark?: (r: Rule) => Mark | undefined; verbs?: string[] }) {
	return (
		<div className="q-scroll" tabIndex={0} role="region" aria-label="The learned rules">
			<table className="q-rules">
				<thead><tr><th scope="col">Where it stands</th>{verbs.map((v) => <th scope="col" key={v}>{v}</th>)}</tr></thead>
				<tbody>{PLACES.map((p) => (
					<tr key={p.context}>
						<th scope="row">{p.name}<small lang="fr">{p.example}</small></th>
						{verbs.map((v) => { const own = rules.filter((r) => JSON.stringify(r.context) === p.context && r.head[1] === v); return <td key={v} data-empty={!own.length || undefined}>{own.map((r) => <span className="q-rule" lang="fr" key={JSON.stringify(r.pattern)} data-mark={mark?.(r)}>{say(r.pattern)}</span>)}</td>; })}
					</tr>
				))}</tbody>
			</table>
		</div>
	);
}
