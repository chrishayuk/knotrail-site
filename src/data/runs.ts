import runs from "./runs.json";

/** The four steps the incremental example prints, read from its recorded output. */
export const STEPS = runs.incremental.split("\n").map((line) => {
	const m = line.match(/^(.+): town receives Some\(([\d.]+)\), ran \[([\d, ]*)\]$/);
	if (!m) throw new Error("The incremental example prints something new: " + line);
	return { name: m[1], town: m[2], ran: m[3] ? m[3].split(", ").map(Number) : [] };
});
export const RECORDED = `${runs.version} · commit ${runs.commit.slice(0, 7)} · recorded ${runs.recorded}`;

/** One recorded CLI reply, by its exact arguments. */
export function reply(...args: string[]): string {
	const hit = runs.cli.find((r) => r.args.join("\0") === args.join("\0"));
	if (!hit) throw new Error("No recording of: " + args.join(" "));
	return hit.out;
}

/** The recorded refusal of a command. The same arguments can succeed once and be refused later. */
export function refusal(...args: string[]): string {
	const hit = runs.cli.find((r) => r.code !== 0 && r.args.join("\0") === args.join("\0"));
	if (!hit) throw new Error("No recorded refusal of: " + args.join(" "));
	return hit.out;
}
