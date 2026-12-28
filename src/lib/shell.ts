import { command, MemoryFiles } from "./files";

export type Reply = { ok: boolean; value?: Record<string, unknown>; text: string };

/** Knotrail's own command line, compiled for the browser, over files that exist only in this page. */
export class Shell {
	files = new MemoryFiles();
	constructor(private tool: BufferSource | WebAssembly.Module) {}

	async run(args: string[]): Promise<Reply> {
		const { code, out, err } = await command(this.tool, this.files, ["knotrail", ...args]);
		const text = (out + err).trimEnd();
		return { ok: code === 0, text, value: code === 0 && text.startsWith("{") ? JSON.parse(text) : undefined };
	}
}
let compiling: Promise<WebAssembly.Module> | null = null;
/** An empty directory and the released tool. It is fetched with the first command, not with the page. */
export function shell(): Promise<Shell> {
	return (compiling ??= fetch("/knotrail.wasm").then(async (file) => {
		if (!file.ok) throw new Error("missing");
		return WebAssembly.compile(await file.arrayBuffer());
	}).catch((e) => { compiling = null; throw e; })).then((tool) => new Shell(tool));
}

/** Split a line the way a POSIX shell would, for quotes and saved commits such as $base. */
export function split(line: string, vars: Record<string, string> = {}): string[] {
	const out: string[] = [];
	for (const m of line.matchAll(/'([^']*)'|"([^"]*)"|(\S+)/g)) out.push(m[1] ?? (m[2] ?? m[3]).replace(/\$(\w+)/g, (all, k) => vars[k] ?? all));
	return out[0] === "knotrail" ? out.slice(1) : out;
}
