import report from "./learn-worlds.json";

/**
 * Knotrail's own benchmark of small learners, LEARN-BENCH-001 to 012.
 * learn-worlds.json is experiments/learn/reports/native.json from the engine's repository, unchanged.
 * tests/learn.test.ts checks every number here against it.
 */
type Kind = { name: string; means: string; number: string; saw: string; see?: { href: string; text: string } };

export const KINDS: Kind[] = [
	{ name: "Finding a rule", means: "Work it out from examples, and say so when they aren't enough.", number: "4 of 4", saw: "rules found from two examples each. With one example it couldn't be sure, so it didn't guess.", see: { href: "/zero/discovery", text: "Watch Zero find one" } },
	{ name: "Building on it", means: "Use something you know to learn the next thing sooner.", number: "1 try", saw: "with an earlier answer to start from, and 4 without.", see: { href: "#experiment", text: "Try it with the cards" } },
	{ name: "Learning without forgetting", means: "Learn something new and keep what you could do before.", number: "5 lost", saw: "when a new skill replaced an old one, though 11 were gained. Keeping both, and being told when to use each, lost none.", see: { href: "/zero/evolution", text: "Watch Zero forget" } },
	{ name: "Changing your mind", means: "Notice that an old favourite no longer works, and try something else.", number: "2nd idea", saw: "was right. The old favourite came first, and was wrong." },
	{ name: "Remembering the right things", means: "Keep a short summary that still works when the facts change.", number: "0 wrong", saw: "of 400 later questions with four running totals. One total got 77 wrong." },
	{ name: "Using it somewhere new", means: "Apply a rule in a place it has never seen.", number: "4,096", saw: "new places, all answered correctly with four rules learned from simple examples." },
];

/** Name, question, result, in the report's order. */
export const WORLDS: [string, string, string][] = [
	["Acquire", "Can it find a rule from examples?", "Found 4 of 4, from 2 examples each"],
	["Reuse", "Does an old answer save time?", "1 try with it, 4 without"],
	["Promote", "Is using a rule separate from building on it?", "Yes. All 4 combinations worked separately"],
	["Inherit", "With one try, does old knowledge decide what is learned?", "Yes. Only the learner that could build on it learned"],
	["Interfere", "What does replacing a skill cost?", "11 gained, 5 lost"],
	["Retain", "Can it keep both skills?", "11 gained, 0 lost, when told which to use"],
	["Reconsider", "Can it recover from a wrong favourite?", "Yes, on the second idea"],
	["Identity", "Can it tell apart two sources that say the same?", "Both said 7. After one changed: 12 and 7"],
	["Reference", "Can it change where an answer comes from?", "Yes. Later changes to the old source had no effect"],
	["Preserve", "Can a short summary replace the full record?", "4 totals: 0 of 400 wrong. 1 total: 77 wrong"],
	["Replay", "Does going back and carrying on give the same result?", "Yes, exactly"],
	["Transfer", "Do its rules work somewhere bigger?", "Yes, at 4,096 new places, up to 17 steps deep"],
];

export const REPORT = report;
