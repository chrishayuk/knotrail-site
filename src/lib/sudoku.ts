import { load as engine } from "./engine";

export type Square = { digit: number; can: number; at: number; why: number; by: number[] };
export type Reply = { ran: number; kept: number; nodes: number[]; cells: Square[] } | { clash: "twice" | "nowhere" | "nothing" | "broken"; digit: number; node: number } | { error: string };

export async function load(bytes: BufferSource): Promise<(board: string) => Reply> {
	const play = await engine(bytes);
	return (board) => {
		if (!/^[0-9]{81}$/.test(board)) throw new Error("A board is 81 digits.");
		return play(board) as Reply;
	};
}
