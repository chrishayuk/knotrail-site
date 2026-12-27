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

/** How many steps Knotrail looked at when a total was worked out another way and stayed the same: following the change to the end, stopping early, and with one audit of the total. */
export const EARLY = (() => {
	const looked = (follow: string) => {
		const m = runs.early.split("\n").find((l) => l.includes(` follow=${follow} `))?.match(/ behind=(\d+) .*examined=(\d+) /);
		if (!m) throw new Error("The propagation example has changed: " + follow);
		return { behind: Number(m[1]), looked: Number(m[2]) };
	};
	const all = looked("All"), early = looked("Values"), audit = looked("ValuesAndAudit");
	// The picture says one million, one step, and two with the audit.
	if (all.behind !== 1_000_000 || all.looked !== all.behind + 1 || early.looked !== 1 || audit.looked !== 2) throw new Error("The propagation example has other counts now.");
	return { behind: all.behind, all: all.looked, early: early.looked, audit: audit.looked };
})();

/** Kilometres from each town to the next, around the loop, as the clinics example declares them. */
export const ROADS = [4, 7, 3, 9, 5, 6];
/** The four situations the clinics example prints. A distance is null while the town waits. */
export const CLINICS = runs.clinics.split(/\n(?=\S)/).map((part) => {
	const [title, ...rows] = part.split("\n");
	const towns = rows.map((row) => { const [name, far] = row.trim().split(/\s+/); return { name, km: far === "waits" ? null : Number(far) }; });
	// Every distance must follow from a neighbour and the road between them, or the roads above are wrong.
	towns.forEach(({ name, km }, i) => {
		const ways = [[(i + 1) % 6, ROADS[i]], [(i + 5) % 6, ROADS[(i + 5) % 6]]].map(([n, road]) => (towns[n].km ?? NaN) + road);
		if (towns.length !== 6 || (km && km !== Math.min(...ways))) throw new Error("The clinics example has changed: " + title + ", " + name);
	});
	return { title, towns };
});

/** The council of the vote example: how much each member is trusted, and what each one says. The two most trusted count. */
export type Member = { name: string; trust: number; says: number };
const COUNCIL: Member[] = [{ name: "Ada", trust: 9, says: 5 }, { name: "Ben", trust: 6, says: -2 }, { name: "Cleo", trust: 4, says: -8 }];
export const counted = (members: Member[]) => [...members].sort((a, b) => b.trust - a.trust).slice(0, 2).map((m) => m.name);
const but = (name: string, change: Partial<Member>) => COUNCIL.map((m) => (m.name === name ? { ...m, ...change } : m));
/** Three questions from the vote example. The printed results must follow from the members shown, or the build stops. */
export const WHAT_IF = [
	{ line: null, members: COUNCIL },
	{ line: "Ben is chosen and silent", members: but("Ben", { says: 0 }) },
	{ line: "Ben is not trusted", members: but("Ben", { trust: 1 }) },
	{ line: "Cleo thinks otherwise", members: but("Cleo", { says: 100 }) },
].map(({ line, members }) => {
	const lines = runs.vote.split("\n");
	const said = line === null ? lines[0].match(/result (-?\d+)$/) : lines[lines.indexOf(line) + 1]?.match(/^\s+(\d+) ran, .*result (-?\d+)$/);
	const result = Number(said?.at(-1)), ran = line === null ? null : Number(said?.[1]);
	const sum = members.filter((m) => counted(members).includes(m.name)).reduce((all, m) => all + m.says, 0);
	if (!said || result !== sum || !/^After all that, result 3$/m.test(runs.vote)) throw new Error("The vote example has changed: " + line);
	return { members, result, ran };
});

/** The recorded live session, one CLI process per step. */
export type Live = { command: string; operations: { id: string; name: string; reads: string[]; value?: number; waits_for?: { name: string }[] }[]; ran?: { id: string }[] };
export const LIVE = runs.live as Live[];
