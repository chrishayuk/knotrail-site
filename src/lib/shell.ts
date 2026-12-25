import { inspect, parse } from "./query";
import { fromBase64, open, repoint, ZERO, type Snapshot } from "./snapshot";

/** The CLI's commands over files that exist only in this page. */
const NOT_FOUND = 'Os { code: 2, kind: NotFound, message: "No such file or directory" }';
const EXISTS = 'Os { code: 17, kind: AlreadyExists, message: "File exists" }';
export type Reply = { ok: boolean; value?: Record<string, unknown>; text: string };

/** serde_json prints object keys in order, without spaces. */
const print = (x: unknown): string =>
	Array.isArray(x) ? "[" + x.map(print).join(",") + "]"
	: x && typeof x === "object" ? "{" + Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => JSON.stringify(k) + ":" + print(v)).join(",") + "}"
	: JSON.stringify(x);

const root64 = (s: string) => { if (!/^[0-9a-fA-F]{64}$/.test(s)) throw new Error("expected a 64-digit hex root"); return s.toLowerCase(); };
const int = (s: string) => {
	if (!s) throw new Error("ParseIntError { kind: Empty }");
	if (!/^\+?\d+$/.test(s)) throw new Error("ParseIntError { kind: InvalidDigit }");
	return Number(s);
};

export class Shell {
	files = new Map<string, Uint8Array>();
	journals = new Map<string, Snapshot[]>();
	constructor(private grid: string, private help: string) {}

	private async read(name: string) {
		const bytes = this.files.get(name);
		if (!bytes) throw new Error(NOT_FOUND);
		return open(bytes);
	}
	private async save(name: string, bytes: Uint8Array) {
		if (this.files.has(name) || this.journals.has(name)) throw new Error(EXISTS);
		this.files.set(name, bytes);
		return describe(await open(bytes));
	}
	private journal(name: string) {
		const j = this.journals.get(name);
		if (!j) throw new Error("missing journal");
		return j;
	}
	async run(args: string[]): Promise<Reply> {
		try {
			const value = await this.dispatch(args);
			return { ok: true, value, text: print(value) };
		} catch (e) {
			return { ok: false, text: "knotrail: " + (e as Error).message };
		}
	}
	private async dispatch(args: string[]): Promise<Record<string, unknown>> {
		const [verb, file, a, b, c, d, out] = args;
		const is = (v: string, n: number) => verb === v && args.length === n;
		if (is("demo", 2)) return this.save(file, fromBase64(this.grid));
		if (is("inspect", 2)) return describe(await this.read(file));
		if (is("query", 4)) {
			const g = await this.read(file);
			const budget = int(a);
			if (budget > 100_000) throw new Error("at most 100000 visits");
			const { visits, result } = inspect(parse(b), g, budget);
			const shown = Array.isArray(result) ? result.map((x) => (typeof x === "string" ? x : { id: String(x.id), label: x.label, origin: String(x.origin), value: String(x.value) })) : result;
			return { root: g.root, query: b, visits, result: shown };
		}
		if (is("verify", 3) || is("repoint", 7)) {
			const g = await this.read(file);
			if (root64(a) !== g.root) throw new Error("Stale");
			if (verb === "verify") return describe(g);
			return this.save(out, await repoint(g, int(b), int(c), int(d)));
		}
		if (is("publish", 4)) {
			const parent = b === "genesis" ? ZERO : root64(b);
			const g = await this.read(a);
			if (g.parent !== parent) throw new Error("parent mismatch");
			const j = this.journals.get(file) ?? [];
			if ((j.at(-1)?.root ?? ZERO) !== parent) throw new Error("Graph(Stale)");
			this.journals.set(file, [...j, g]);
			return describe(g);
		}
		if (is("audit", 4)) {
			const head = root64(a);
			const j = this.journal(file);
			if (j.at(-1)?.root !== head) throw new Error("Graph(Stale)");
			if (j.length > int(b)) throw new Error("Graph(Limit)");
			return { root: head, revisions: j.length };
		}
		if (is("restore", 4)) {
			const want = root64(a);
			const g = this.journal(file).find((x) => x.root === want);
			if (!g) throw new Error("Graph(Missing)");
			return this.save(b, g.bytes);
		}
		throw new Error(this.help);
	}
}

const describe = (g: Snapshot) => ({ root: g.root, parent: g.parent, nodes: g.nodes.length, edges: g.uses, profile: "ordered1" });

/** Split a line the way a POSIX shell would, for quotes and the two saved roots. */
export function split(line: string, vars: Record<string, string> = {}): string[] {
	const out: string[] = [];
	for (const m of line.matchAll(/'([^']*)'|"([^"]*)"|(\S+)/g)) out.push(m[1] ?? (m[2] ?? m[3]).replace(/\$(\w+)/g, (all, k) => vars[k] ?? all));
	return out[0] === "knotrail" ? out.slice(1) : out;
}
