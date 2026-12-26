import runs from "./runs.json";

/** Four of the ten steps the incremental example prints, read from its recorded output. */
const NAMES: [key: string, name: string][] = [["run", "first run"], ["weight", "one stronger line"], ["reserve", "north fails"], ["resume", "after a restart"]];
export const STEPS = NAMES.map(([key, name]) => {
	const line = runs.incremental.split("\n").find((l) => l.trim().startsWith(key + " "));
	const m = line?.match(/town Some\(([\d.]+)\)\s+ran \[(.*)\]$/);
	if (!m) throw new Error("The incremental example has changed: " + key);
	return { name, town: m[1], ran: [...m[2].matchAll(/\[\d+, (\d+)\]/g)].map((x) => Number(x[1])) };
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

/** One change under two limits, refused and then accepted. */
export const LIMIT = runs.limit;

/** The same total worked out two ways. */
export const REASON = runs.reason;

/** The recorded live session, one CLI process per step. */
export type Live = { command: string; operations: { id: string; name: string; reads: string[]; value?: number; waits_for?: { name: string }[] }[]; ran?: { id: string }[] };
export const LIVE = runs.live as Live[];
