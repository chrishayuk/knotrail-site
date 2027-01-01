import { command, MemoryFiles } from "../files";

/** An arrow of the graph: from one point to another, with a word on it. */
export type Arrow = { from: number; to: number; tree: string };
export type Phase = { kept: Arrow[]; entry: number; exit: number; count: number; applications: number; sentences: string };
type Raw = { error: { message: string } | null; graphs: { phases: { drawn: boolean; entry: number; exit: number; kept: number; applicationCount: number; strings: string; arrows: (Arrow & { fate: string })[]; printed: string }[] }[] };

/** The two phases of 1970 that matter here: the system backwards, which reads, and the system as written, which writes. */
export function phases(program: string): { reads: string; writes: string } {
	const [reads, writes] = program.split("-REQ-");
	return { reads, writes };
}
/** One run of Colmerauer's machine, as rebuilt in q-systems. Every call is a new machine. */
export async function run(tool: WebAssembly.Module | BufferSource, program: string, data: string): Promise<Phase> {
	const files = new MemoryFiles(), text = new TextEncoder().encode(program);
	files.create("p.q"); files.write("p.q", text, 0);
	const { code, out, err } = await command(tool, files, ["qsys", "json", "/p.q", "--data", data]);
	if (code) throw new Error(err || "The machine stopped.");
	const said = JSON.parse(out) as Raw;
	if (said.error) throw new Error(said.error.message);
	const p = said.graphs[0].phases[0];
	return { kept: p.drawn ? p.arrows.filter((a) => a.fate === "kept") : printed(p.printed, p.entry, p.exit), entry: p.entry, exit: p.exit, count: p.kept, applications: p.applicationCount, sentences: p.strings };
}
/** A large graph comes only as the machine prints it: one stretch of words to a line, "-01- LE + FAIT -05-". */
function printed(text: string, entry: number, exit: number): Arrow[] {
	const lines = text.trim().split("\n").map((l) => l.match(/^-(\d+)- (.*) -(\d+)-$/)!).map(([, from, words, to]) => ({ from: Number(from), to: Number(to), words: words.split(" + ") }));
	// The printer counts from one, in the order it comes to them. The first point is the entry, and nothing leaves the exit.
	const leaves = new Set(lines.map((l) => l.from)), end = lines.find((l) => !leaves.has(l.to))!.to, name = (n: number) => (n === 1 ? entry : n === end ? exit : -n);
	let between = -1e6;
	return lines.flatMap(({ from, to, words }) => { let at = name(from); return words.map((tree, i) => { const next = i === words.length - 1 ? name(to) : between--; const a = { from: at, to: next, tree }; at = next; return a; }); });
}
/** What a sentence means, or nothing when the machine finds no reading. */
export const read = (p: Phase): string | null => p.kept.find((a) => a.from === p.entry && a.tree.startsWith("PI("))?.tree ?? null;
export const sentence = (words: string[]) => `-0- ${words.join(" + ")} -1-`;
export const meaning = (tree: string) => `-0- ${tree} + . -1-`;
/** Every way through the graph, up to a limit. */
export function walk({ kept, entry, exit }: Phase, most = 2000): string[] {
	const out = new Map<number, Arrow[]>(), all: string[] = [];
	for (const a of kept) out.set(a.from, [...(out.get(a.from) ?? []), a]);
	const go = (at: number, said: string[]) => { if (all.length >= most) return; if (at === exit) { all.push(said.join(" ")); return; } for (const a of out.get(at) ?? []) go(a.to, [...said, a.tree]); };
	go(entry, []);
	return all;
}
