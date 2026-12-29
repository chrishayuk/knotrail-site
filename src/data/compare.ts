import { table } from "./docs";

/** One measurement with both versions. The cells are read from the guide, so no figure is typed twice. */
export type Pair = { what: string; run: string; before: string; after: string; unit: string };
export const HEADING = "A hundred thousand ticks with limits on memory";
const T = { memory: 0, seconds: 2, plans: 3, dearer: 4 } as const;
const LEARNS = "Graph that learns", DENSE = "Everything told at each tick";

/** The two cells of a row, by the words of the guide. A changed guide stops the build here. */
function pair(which: keyof typeof T, row: string, columns: [before: string, after: string]): Pick<Pair, "before" | "after"> {
	const t = table("performance", HEADING, T[which]), r = t.rows.find((x) => x.label === row);
	const cell = (label: string) => {
		const c = t.columns.find((x) => x.label === label), v = c && r?.values[c.id];
		if (typeof v !== "string") throw new Error(`The guide has no "${row}", "${label}"`);
		return v;
	};
	return { before: cell(columns[0]), after: cell(columns[1]) };
}
const learning: [string, string] = ["Learning, v0.9.0", "Learning, with limits"], dense: [string, string] = ["Dense, v0.9.0", "Dense, with limits"];
const own: [string, string] = ["v0.9.0", "With limits"], short: [string, string] = ["2,000 ticks, v0.9.0", "2,000, with limits"];
const S = "seconds", MB = "MB", M = "million instructions";

export const LOWER: Pair[] = [
	{ what: "Training, with its saves", run: DENSE, unit: S, ...pair("seconds", "Training, with its saves", dense) },
	{ what: "Training, with its saves", run: LEARNS, unit: S, ...pair("seconds", "Training, with its saves", learning) },
	{ what: "Highest memory in training", run: DENSE, unit: MB, ...pair("plans", "Most memory in training, MB", dense) },
	{ what: "Highest memory in training", run: LEARNS, unit: MB, ...pair("memory", "Training, with its saves", own) },
	{ what: "Highest memory in opening", run: LEARNS, unit: MB, ...pair("memory", "Opening", own) },
	{ what: "Highest memory, correcting the first tick", run: LEARNS, unit: MB, ...pair("memory", "Correction of the first tick", own) },
	{ what: "One save at the end", run: DENSE, unit: S, ...pair("seconds", "A save at the end", dense) },
];
export const HIGHER: Pair[] = [
	{ what: "Opening", run: LEARNS, unit: S, ...pair("seconds", "Opening", learning) },
	{ what: "Correction 1,000 ticks back", run: LEARNS, unit: S, ...pair("seconds", "Correction 1,000 ticks back", learning) },
	{ what: "Correction 1,000 ticks back", run: DENSE, unit: S, ...pair("seconds", "Correction 1,000 ticks back", dense) },
	{ what: "First save after opening", run: LEARNS, unit: S, ...pair("seconds", "The first save after opening", learning) },
	{ what: "First save after opening", run: DENSE, unit: S, ...pair("seconds", "The first save after opening", dense) },
	{ what: "One tick in a short run of 2,000", run: DENSE, unit: M, ...pair("dearer", "A tick at the end, with its part of a save", short) },
	{ what: "One save in a short run of 2,000", run: DENSE, unit: M, ...pair("dearer", "A save at the end", short) },
];
export const number = (cell: string) => Number(cell.replaceAll(",", ""));
/** How many times as much, in words a reader can check. */
export function times({ before, after }: Pair): string {
	const a = number(before), b = number(after), up = b > a, x = up ? b / a : a / b;
	const n = x >= 100 ? Math.round(x / 10) * 10 : x >= 10 ? Math.round(x) : Math.round(x * 10) / 10;
	return up ? `${n.toLocaleString("en-GB")} times as much` : `${n.toLocaleString("en-GB")} times less`;
}
