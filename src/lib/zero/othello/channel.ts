import type { Analysis, Options, Player, PlayerId, Position, Status } from "../../../../public/othello/v1/othello";
export type { Analysis, Candidate, Inference, Options, Player, PlayerId, Position, Status } from "../../../../public/othello/v1/othello";
export type Turn = Position["turn"];
export type Seat = { player: PlayerId; simulations: number };
export type Snapshot = {
	state: Status; position: Position; before?: Position; players: Player[];
	answer: Analysis | null; changed: Analysis | null;
};
export const name = (d: Turn) => d === "B" ? "Black" : "White";
export const square = (cell: number) => cell === 64 ? "Pass" : "ABCDEFGH"[cell % 8] + (1 + Math.floor(cell / 8));
export const SEED = 28743;
export const pathKey = (path: number[]) => path.map(m => m.toString(16).padStart(2,"0")).join("");
export const asks = (seat: Seat): Options => ({ ...seat, seed: SEED });
export function takeBack(cursor: number, human?: Turn) {
	if (!human) return Math.max(0, cursor - 1);
	// Passes consume a turn too. Keep an opening computer move when playing White.
	const first = human === "W" ? 1 : 0;
	return Math.max(first, cursor - ((cursor - first) % 2 || 2));
}
export function result({black,white}: Status) {
	return black === white ? "Draw" : (black > white ? "Black wins" : "White wins");
}
