/** The Try it page, one press at a time. $base is the first version and $child the edited one. */
const ask = (at: string) => `query grid.db ${at} 4 'MATCH (s {id:1})-[:FEEDS]->(t) RETURN t.id'`;
export type Move = { button: string; title: string; says: string; run: string[]; moved: boolean; answer?: string };
export const GUIDE: Move[] = [
	{ button: "Ask what it feeds", title: "Asked.", says: "One answer for each wire: Switch 4, Switch 4 again, and Switch 5.", run: [ask("main")], moved: false, answer: "4, 4, 5" },
	{ button: "Move the second wire", title: "Moved.", says: "It now goes to Switch 5. That is a new version. The first one is still there.", run: ["repoint grid.db main 1 1 5 main"], moved: true },
	{ button: "Ask again", title: "Asked again.", says: "The second answer changed. The other two did not.", run: [ask("main")], moved: true, answer: "4, 5, 5" },
	{ button: "Ask the first version", title: "Still there.", says: "This is the version from before the change. Every version stays in the file.", run: [ask("$base")], moved: false, answer: "4, 4, 5" },
	{ button: "Compare the two", title: "One wire.", says: "Knotrail lists what is different: one wire, with where it went before and where it goes now.", run: ["diff grid.db $base main"], moved: true },
	{ button: "Check for damage", title: "All good.", says: "Knotrail built both versions again, made the change again, checked the whole file and found nothing wrong.", run: ["audit grid.db 2"], moved: true },
];

/** Every command, in plain words. The test checks this list against the guide's own table. */
export const COMMANDS: { name: string; does: string; type: string; note?: string }[] = [
	{ name: "demo", does: "Make an example graph to play with.", type: "knotrail demo grid.db" },
	{ name: "view", does: "Turn a graph into a page you can open in your browser.", type: "knotrail view grid.db main grid.html", note: "main is the branch: the line of versions you are working on." },
	{ name: "query", does: "Ask what something is connected to.", type: "knotrail query grid.db main 4 'MATCH (s {id:1})-[:FEEDS]->(t) RETURN t.id'", note: "The 4 is how much looking it may do. If that is too little, it says so instead of giving half an answer." },
	{ name: "repoint", does: "Move one wire and save that as a new version.", type: "knotrail repoint grid.db main 1 1 5 main", note: "In order: start from main, thing 1, its wire 1, now goes to thing 5, save on main. Wires count from 0, so wire 1 is the second. If you name a new branch and saving fails, the branch may be there without the change. Then type the same again." },
	{ name: "log", does: "List the versions, newest first.", type: "knotrail log grid.db main", note: "Each has an ID, called the commit. Give its first digits in place of main to use an old version in any command." },
	{ name: "diff", does: "See what is different between two versions.", type: "knotrail diff grid.db OLD_COMMIT main" },
	{ name: "inspect", does: "See every branch, and how much is stored.", type: "knotrail inspect grid.db" },
	{ name: "show", does: "Look at one thing: what it holds, what it reads and what reads it.", type: "knotrail show grid.db main 1" },
	{ name: "reach", does: "List everything that depends on a thing, and everything it depends on.", type: "knotrail reach grid.db main 5" },
	{ name: "why", does: "Find the shortest way from one thing to another that it depends on.", type: "knotrail why grid.db main 1 12" },
	{ name: "audit", does: "Check a whole file for damage.", type: "knotrail audit grid.db 100", note: "The 100 is the most versions it may check. If there are more, it says so and checks nothing. It also lets SQLite check every page of the file. If a result was found to be wrong, it lists which saved calculations run on a graph that may come from it." },
	{ name: "verify", does: "Check that a version is exactly the one you expect.", type: "knotrail verify grid.db COMMIT", note: "Write a commit down somewhere safe, all 64 digits, and check it later." },
];
