"use client";

import { useRef, useState } from "react";
import { Terminal, type TerminalLine, type TerminalResult } from "@chrishayuk/hause/components/forms/Terminal";
import runs from "@/data/runs.json";
import { Shell, split } from "@/lib/shell";

/** The CLI's grammar over files that exist only in this page. */
const HELP = ["demo FILE", "inspect FILE", "verify FILE ROOT", "query FILE VISITS 'PATTERN'", "repoint FILE ROOT SOURCE SLOT TARGET NEW_FILE", "publish DATABASE FILE PARENT", "audit DATABASE HEAD STEPS", "restore DATABASE ROOT NEW_FILE"];
const ONE = "query grid.ktr 4 'MATCH (s {id:1})-[:FEEDS]->(t) RETURN t.id'";
const SEEDS = [ONE, ONE.replace(" 4 ", " 3 "), "publish grid.db grid.ktr genesis", "repoint grid.ktr $base 1 1 5 edited.ktr", ONE.replace("grid.ktr", "edited.ktr"), "publish grid.db edited.ktr $base", "audit grid.db $child 2", "restore grid.db $base original.ktr"];
const BANNER: TerminalLine[] = [
	{ text: "grid.ktr is ready: 12 things and 16 wires between them.", tone: "dim" },
	{ text: "$base stands for the first version. $child stands for your latest one.", tone: "dim" },
	{ text: "Press the commands below in order, or type help.", tone: "dim" },
];

export function Explorer() {
	const [session, setSession] = useState(0);
	const shell = useRef<Promise<Shell> | null>(null);
	const vars = useRef<Record<string, string>>({});
	const start = async () => {
		vars.current = { base: runs.base };
		const s = new Shell(runs.grid, "unknown command. Type help.");
		await s.run(["demo", "grid.ktr"]);
		return s;
	};
	const execute = async (line: string): Promise<TerminalResult> => {
		const sh = await (shell.current ??= start());
		const args = split(line, vars.current);
		if (args[0] === "help" || args[0] === "--help") return { lines: [...HELP.map((text) => ({ text: "  " + text })), { text: "  ls · reset", tone: "dim" }] };
		if (args[0] === "ls") return { lines: [...sh.files.keys(), ...sh.journals.keys()].sort().map((text) => ({ text })) };
		if (args[0] === "reset") { shell.current = null; setSession((n) => n + 1); return { lines: [], clear: true }; }
		const r = await sh.run(args);
		if (r.ok && args[0] === "repoint") vars.current.child = String(r.value!.root);
		return r.ok ? { lines: [{ text: r.text }] } : { lines: [{ text: r.text, tone: "err" }], refused: true };
	};
	return (
		<Terminal
			kicker="YOUR TURN" headline="Press the first button."
			banner={BANNER} prompt="knotrail" seeds={SEEDS} execute={execute} sessionKey={session}
			complete={(line) => [...HELP.map((h) => h.split(" ")[0] + " "), ...SEEDS].filter((s) => s.startsWith(line) && s !== line)}
			fallback="Query Generator 1 and it answers 4, 4, 5. Lower the budget from 4 to 3 and it refuses. Publish the grid, lead slot 1 to Switch 5, publish the child, audit both revisions, then restore the first one."
			footnote={`This runs in your browser on the bytes ${runs.version} wrote. It is a small reader made for this page, tested against ${runs.cli.length} recorded replies from the released tool. Files last until you leave.`}
		/>
	);
}
