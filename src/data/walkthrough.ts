/** The Try it page, one press at a time. $base is the first version and $child the edited one. */
const ask = (file: string) => `query ${file} 4 'MATCH (s {id:1})-[:FEEDS]->(t) RETURN t.id'`;
export type Move = { button: string; title: string; says: string; run: string[]; moved: boolean; answer?: string };
export const GUIDE: Move[] = [
	{ button: "Ask what it feeds", title: "Asked.", says: "One answer for each wire: Switch 4, Switch 4 again, and Switch 5.", run: [ask("grid.ktr")], moved: false, answer: "4, 4, 5" },
	{ button: "Move the second wire", title: "Moved.", says: "It now goes to Switch 5. The change went into a new file, so the first is untouched.", run: ["repoint grid.ktr $base 1 1 5 edited.ktr"], moved: true },
	{ button: "Ask again", title: "Asked again.", says: "The second answer changed. The other two did not.", run: [ask("edited.ktr")], moved: true, answer: "4, 5, 5" },
	{ button: "Save both versions", title: "Saved.", says: "Both versions are now in one history file, in order.", run: ["publish grid.db grid.ktr genesis", "publish grid.db edited.ktr $base"], moved: true },
	{ button: "Check for damage", title: "All good.", says: "Knotrail read the whole history and found nothing wrong.", run: ["audit grid.db $child 2"], moved: true },
	{ button: "Go back to the start", title: "Back again.", says: "This is the first version, exactly as it was. The new one is still saved too.", run: ["restore grid.db $base original.ktr", ask("original.ktr")], moved: false, answer: "4, 4, 5" },
];

/** Every command, in plain words. The test checks this list against the guide's own table. */
export const COMMANDS: { name: string; does: string; type: string; note?: string }[] = [
	{ name: "demo", does: "Make an example graph to play with.", type: "knotrail demo grid.ktr" },
	{ name: "view", does: "Turn a graph into a page you can open in your browser.", type: "knotrail view grid.ktr grid.html" },
	{ name: "inspect", does: "Check a graph and show its ID, called the root.", type: "knotrail inspect grid.ktr", note: "Some commands below need the root. Copy it from here." },
	{ name: "query", does: "Ask what something is connected to.", type: "knotrail query grid.ktr 4 'MATCH (s {id:1})-[:FEEDS]->(t) RETURN t.id'", note: "The 4 is how much looking it may do. If that is too little, it says so instead of giving half an answer." },
	{ name: "repoint", does: "Move one wire and write the result to a new file.", type: "knotrail repoint grid.ktr ROOT 1 1 5 edited.ktr", note: "In order: thing 1, its wire 1, now goes to thing 5. Wires count from 0, so wire 1 is the second." },
	{ name: "publish", does: "Save a version in a history file.", type: "knotrail publish grid.db grid.ktr genesis", note: "Use genesis for the first version. After that, give the root of the version before." },
	{ name: "audit", does: "Check a whole history for damage.", type: "knotrail audit grid.db LATEST_ROOT 2", note: "The 2 is the most versions it may check." },
	{ name: "restore", does: "Get an old version back as a new file.", type: "knotrail restore grid.db ROOT original.ktr" },
	{ name: "verify", does: "Check that a file is exactly the one you expect.", type: "knotrail verify grid.ktr ROOT" },
	{ name: "migrate", does: "An experiment. Copy a history into the new format, which saves only what changed.", type: "knotrail migrate grid.db LATEST_ROOT grid.commits", note: "Your history file is only read. Keep it, because the new format can still change." },
];
