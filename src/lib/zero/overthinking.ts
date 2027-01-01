import trace from "../../data/zero/overthinking.json";

// The trace uses visible column numbers. Simulation one expands the root.
// Every subsequent simulation contributes one visit to one child.
export const opening = trace.opening.map((x) => x - 1).join("");
export const limit = trace.visits.length + 1;
export const changes = trace.choices;
const columns = Array.from({ length: 7 }, () => new Uint16Array(limit + 1));
for (let n = 2; n <= limit; n++) {
	const visited = Number(trace.visits[n - 2]) - 1;
	columns.forEach((visits, i) => { visits[n] = visits[n - 1] + Number(i === visited); });
}

export function snapshot(n: number) {
	if (!Number.isInteger(n) || n < 1 || n > limit) throw new RangeError("Simulation count outside the recording");
	const move = changes.findLast(([start]) => n >= start)![1];
	return { move, visits: columns.map((c) => c[n]) };
}

// The graph is a visual overview. Counters and the marker use every visit.
export function curve(column: number) {
	const points = [];
	for (let n = 0; n <= limit; n += 20) {
		points.push(n + "," + columns[column - 1][n]);
	}
	return points.join(" ");
}
