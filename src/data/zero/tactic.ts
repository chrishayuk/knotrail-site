import { WITNESS } from "./witness";

/**
 * Positions from results/discover/counterfactual.csv. In each the earlier player let a win slip, and with the tactic Zero III wins against every defence.
 * They differ in the patterns that the tactic needs.
 */
export const TRAPS = [
	{ name: "Two diagonals", moves: WITNESS, needs: [2] },
	{ name: "Two horizontals", moves: "141304413", needs: [0] },
	{ name: "One of each", moves: "1015020112152", needs: [0, 2] },
];
/** The patterns, in the order of the graph. */
export const FOUND: { name: string; cells: [number, number][] }[] = [
	{ name: "Horizontal", cells: [[0, 0], [1, 0], [2, 0], [3, 0]] },
	{ name: "Vertical", cells: [[0, 0], [0, 1], [0, 2], [0, 3]] },
	{ name: "Diagonal", cells: [[0, 0], [1, 1], [2, 2], [3, 3]] },
];
