import json from "./recovery.json";
import { SCENARIOS } from "./scenarios.mjs";

/** What lies in the file, and how each part of it fares. */
export type Part = "whole" | "gone" | "wrong" | "refused" | "again" | "moved";
export type Frame = { button: string; title: string; says: string; told: Part; graph: Part; results: Part; reply?: string };
export type Scenario = { id: string; name: string; frames: Frame[]; ends: string };
type Name = keyof typeof SCENARIOS;
type Answer = { shelf: number; total: number; provenance: string; ran: number; restored: number };

export const RECOVERY = json;
const n = (x: number) => x.toLocaleString("en-GB"), pounds = (a: Answer) => "£" + n(a.total);
/** Replies are long. Keep what comes before the advice, which the page gives in its own words. */
const first = (text: string) => text.split(". Take the last good backup")[0].split("\nWrite nothing more")[0];
const all = json.scenarios;
/** Its answer has to be the one of a shop that nothing happened to, or the page would tell a story that is not true. */
function equal(answer: Answer) {
	if (answer.provenance !== json.right.provenance || answer.total !== json.right.total) throw new Error("A recorded answer differs from the right one.");
	return `${pounds(answer)} after ${json.days} days, the same as in a shop that nothing happened to, and with the same fingerprint.`;
}
const TELL: { [K in Name]: () => Omit<Scenario, "id" | "name"> } = {
	killed: () => ({
		frames: [
			{ button: "Stop the program", title: "Stopped, in the middle of saving.", says: `The shop saves after every day. Day ${all.killed.reported} was reported as saved. A moment later the program was killed, wherever it was.`, told: "whole", graph: "whole", results: "whole" },
			{ button: "Open it again", title: `Day ${all.killed.found} is there.`, says: "Everything that was reported as saved is in the file, whole. What had not been saved is lost, and nothing is half there.", told: "whole", graph: "whole", results: "whole" },
			{ button: "Carry on", title: "On to day " + json.days + ".", says: equal(all.killed.answer), told: "whole", graph: "whole", results: "whole" },
		],
		ends: "It carries on.",
	}),
	missing: () => ({
		frames: [
			{ button: "Delete the results", title: n(all.missing.deleted) + " results are gone.", says: "All that Knotrail had worked out was deleted from the file. What the shop was told is still there, and so is the graph.", told: "whole", graph: "whole", results: "gone" },
			{ button: "Open it again", title: "It opens, without answers.", says: "Nothing is worked out yet. Knotrail says that the results are lost, and doesn't pretend to have them.", told: "whole", graph: "whole", results: "gone" },
			{ button: "Ask for the total", title: "Worked out again.", says: `${n(all.missing.answer.ran)} steps ran again. ${equal(all.missing.answer)}`, told: "whole", graph: "whole", results: "again" },
		],
		ends: "It works them out again.",
	}),
	inconsistent: () => ({
		frames: [
			{ button: "Change the results", title: n(all.inconsistent.changed) + " results are wrong.", says: "Somebody wrote other numbers into the file, in the place of the results. Everything else is as it was.", told: "whole", graph: "whole", results: "wrong" },
			{ button: "Open it again", title: "It believes none of them.", says: `Each result has a fingerprint, and these no longer fit. So Knotrail uses the ${all.inconsistent.found.here} that still do, and calls the others lost.`, told: "whole", graph: "whole", results: "gone" },
			{ button: "Ask for the total", title: "Worked out again.", says: `${n(all.inconsistent.answer.ran)} steps ran again. ${equal(all.inconsistent.answer)} After the next save, a check of the whole file finds nothing wrong.`, told: "whole", graph: "whole", results: "again" },
		],
		ends: "It repairs them.",
	}),
	evidence: () => ({
		frames: [
			{ button: "Change one byte", title: "One day is not what it was.", says: "The last byte of entry 20 in the list of what the shop was told is another one now. Nobody can work out what it was.", told: "wrong", graph: "whole", results: "whole" },
			{ button: "Open it again", title: "It refuses, and says where.", says: "It could carry on with a number that nobody ever said. It doesn't. It names the entry, and changes nothing in the file. The results look whole, but they don't replace what they rest on.", told: "refused", graph: "whole", results: "whole", reply: all.evidence.log },
			{ button: "Change a name instead", title: "The same for a branch.", says: "Here one letter in the name of a branch was changed. Knotrail doesn't say that the branch never existed. It says that the list is damaged.", told: "whole", graph: "refused", results: "whole", reply: all.evidence.branch },
		],
		ends: "It says so, and you need your backup.",
	}),
	order: () => ({
		frames: [
			{ button: "Swap two rows", title: "Nothing is missing.", says: "Two rows of a list in the file have changed places. Every byte of them is still there. But a search in that list can now walk past a row and call it missing.", told: "whole", graph: "moved", results: "whole" },
			{ button: "Try to save a change", title: "It refuses to write.", says: "Writing now could make it worse. So the file stays as it is, and a check of the whole file says what is wrong.", told: "whole", graph: "refused", results: "whole", reply: first(all.order.audit) },
			{ button: "Recover into a new file", title: "A new file, in order.", says: `Your program calls Repository::recover. The damaged file is only read. The rows go into a new one in their right order, and all of it is checked before it gets its name. Saved results are left behind on purpose.`, told: "whole", graph: "again", results: "gone" },
			{ button: "Ask for the total", title: "Worked out again.", says: `${n(all.order.answer.ran)} steps ran again. ${equal(all.order.answer)}`, told: "whole", graph: "again", results: "again" },
		],
		ends: "It can be saved into a new file.",
	}),
};
export const WHAT_HAPPENS: Scenario[] = (Object.keys(SCENARIOS) as Name[]).map((id) => ({ id, name: SCENARIOS[id], ...TELL[id]() }));
/** Whether the engine that made the recording can recover a file whose rows are out of order. */
export const RECOVERS = WHAT_HAPPENS.some((s) => s.id === "order");
export const RECORDED_AT = `${json.version} · commit ${json.commit.slice(0, 7)} · recorded ${json.recorded}${json.draft ? " · a draft" : ""}`;
