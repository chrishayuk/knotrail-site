"use client";

import { useRef, useState } from "react";
import { Terminal, type TerminalLine, type TerminalResult } from "@chrishayuk/hause/components/forms/Terminal";
import runs from "@/data/runs.json";
import { shell as load, split, type Shell } from "@/lib/shell";

/** The command line's own grammar. live has its own page, because it keeps a directory of files. */
const HELP = ["demo NEW_REPOSITORY", "inspect REPOSITORY [COMMIT]", "verify REPOSITORY COMMIT", "query REPOSITORY COMMIT VISITS 'PATTERN'", "repoint REPOSITORY COMMIT SOURCE SLOT TARGET BRANCH", "log REPOSITORY COMMIT [MOST]", "show REPOSITORY COMMIT ID", "diff REPOSITORY COMMIT COMMIT", "reach REPOSITORY COMMIT ID", "why REPOSITORY COMMIT ID INPUT", "audit REPOSITORY [COMMIT] STEPS", "view REPOSITORY COMMIT OUTPUT.html"];
const ONE = "query grid.db main 4 'MATCH (s {id:1})-[:FEEDS]->(t) RETURN t.id'";
const SEEDS = [ONE, ONE.replace(" 4 ", " 3 "), "repoint grid.db main 1 1 5 main", ONE.replace(" 4 ", " 5 "), ONE.replace("main", "$base"), "diff grid.db $base main", "repoint grid.db $base 1 0 5 idea", "inspect grid.db", "audit grid.db 3"];
const BANNER: TerminalLine[] = [
	{ text: "grid.db is ready: 12 things and 16 wires between them.", tone: "dim" },
	{ text: "main is the latest version. $base stands for the first one.", tone: "dim" },
	{ text: "Press the commands below in order, or type help.", tone: "dim" },
];

export function Explorer() {
	const [session, setSession] = useState(0);
	const shell = useRef<Promise<Shell> | null>(null);
	const start = async () => { const s = await load(); await s.run(["demo", "grid.db"]); return s; };
	const execute = async (line: string): Promise<TerminalResult> => {
		const args = split(line, { base: runs.base });
		if (args[0] === "help" || args[0] === "--help") return { lines: [...HELP.map((text) => ({ text: "  " + text })), { text: "  ls · reset", tone: "dim" }] };
		if (args[0] === "reset") { shell.current = null; setSession((n) => n + 1); return { lines: [], clear: true }; }
		if (args[0] === "live") return { lines: [{ text: "Graphs that wait have a page of their own, at /live.", tone: "dim" }] };
		let sh: Shell;
		try { sh = await (shell.current ??= start()); } catch { shell.current = null; return { lines: [{ text: "This browser couldn't load Knotrail. Try again, or try another browser.", tone: "err" }], refused: true }; }
		if (args[0] === "ls") return { lines: sh.files.names().sort().map((text) => ({ text })) };
		const r = await sh.run(args);
		return r.ok ? { lines: r.text.split("\n").map((text) => ({ text })) } : { lines: r.text.split("\n").map((text) => ({ text, tone: "err" as const })), refused: true };
	};
	return (
		<Terminal
			kicker="YOUR TURN" headline="Press the first button."
			banner={BANNER} prompt="knotrail" seeds={SEEDS} execute={execute} sessionKey={session}
			complete={(line) => [...HELP.map((h) => h.split(" ")[0] + " "), ...SEEDS].filter((s) => s.startsWith(line) && s !== line)}
			fallback="Query Generator 1 and it answers 4, 4, 5. Lower the budget from 4 to 3 and it refuses. Lead slot 1 to Switch 5 and ask again, then ask the first version, which still answers as before. Compare the two, begin a branch from the first one, and audit all three versions."
			footnote={`This is ${runs.version} itself, the command line tool compiled for your browser. A test compares it with ${runs.cli.length} replies recorded on a computer. The files last until you leave.`}
		/>
	);
}
