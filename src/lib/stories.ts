import { load as engine } from "./engine";

export type Guess = { token: number; text: string; chance: number };
export type Read = { guesses: Guess[]; ran: number[]; kept: number };
export type Reader = (tokens: number[], off: number[]) => Read;

/** The program and the model's numbers. Parts count from 1 to 16. */
export async function load(program: BufferSource, model: Uint8Array): Promise<Reader> {
	const play = await engine(program);
	const ask = (input: string | Uint8Array) => {
		const reply = play(input) as Read | { error: string } | true;
		if (reply !== true && "error" in reply) throw new Error(reply.error);
		return reply;
	};
	ask(model);
	return (tokens, off) => ask([Array.from({ length: 16 }, (_, i) => (off.includes(i + 1) ? 1 : 0)).join(""), ...tokens].join(" ")) as Read;
}
