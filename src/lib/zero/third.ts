/** The compiled Zero III. It is given the moves and a number of simulations, and says a column. It reports nothing else: no visits, no values. */
export type Role = "direct" | "guided" | "champion" | "filter";
/** "filter" is Direct as it was before it learned to count finishing cells. */
const ROLES: Role[] = ["direct", "guided", "champion", "filter"];
export const MOST = 10_000;
export type Choose = (role: Role, moves: string, sims?: number) => number;
export async function third(bytes: BufferSource): Promise<Choose> {
	const never = () => { throw new Error("The player asked for something outside the page."); };
	const { instance } = await WebAssembly.instantiate(bytes, { wasi_snapshot_preview1: { environ_get: never, environ_sizes_get: never, fd_write: never, proc_exit: never } });
	const choose = instance.exports.choose as (...a: number[]) => number;
	return (role, moves, sims = role === "direct" || role === "filter" ? 0 : 100) => {
		if (!/^[0-6]{0,41}$/.test(moves)) throw new Error("not a line of moves");
		// Seven columns of three bits to a word.
		const words = [0, 0, 0, 0, 0, 0];
		[...moves].forEach((c, i) => { words[Math.floor(i / 7)] |= Number(c) << (3 * (i % 7)); });
		const column = choose(ROLES.indexOf(role), sims, moves.length, ...words);
		if (column < 0) throw new Error("Zero III cannot move here.");
		return column;
	};
}
