import json from "./operations.json";
import { REPO } from "./docs";

/** The operation guides, exactly as committed at their own pin. */
export type Operation = { slug: string; name: string; group: string; summary: string; status: string; before: string; after: string; path: string; markdown: string };
export const OPERATIONS: Operation[] = json.operations;
export const operationSource = (path: string) => `${REPO}/blob/${json.commit}/${path}`;

export type Group = "Create" | "Navigate" | "Query" | "Mutate" | "Persist" | "Version" | "Execute" | "Optimise" | "Evolve" | "Wait" | "Substitute" | "Inspect";
/** The guides' groups, named for someone new. */
export const GROUPS: { id: Group; title: string; text: string }[] = [
	{ id: "Create", title: "Build a graph", text: "Add things and connect them." },
	{ id: "Navigate", title: "Follow connections", text: "Go forwards, or work backwards." },
	{ id: "Query", title: "Ask a question", text: "Get only the part you asked for." },
	{ id: "Mutate", title: "Change it", text: "Add, move or remove a connection." },
	{ id: "Persist", title: "Save it", text: "Close it, and carry on later." },
	{ id: "Version", title: "Keep versions", text: "Try an idea, compare, combine, go back." },
	{ id: "Execute", title: "Work out answers", text: "Ask for a result. Its inputs come first." },
	{ id: "Optimise", title: "Skip repeat work", text: "Redo only what a change touched." },
	{ id: "Evolve", title: "Take in news", text: "Add a reading, correct an old one, or let the graph add a wire." },
	{ id: "Wait", title: "Wait for an answer", text: "Hold a step until what it needs arrives." },
	{ id: "Substitute", title: "Swap a part", text: "Test a replacement before you trust it." },
	{ id: "Inspect", title: "See what happened", text: "Find out what ran, and why." },
];
/** What a guide's status line means to a reader. */
export function availability(o: Operation): "Works today" | "Experimental" | "Research, not released" {
	if (o.status.startsWith("Experimental branch")) return "Research, not released";
	// Replacing a part of a computation keeps its mark. The rest is available, though the format on disk may change.
	return o.group === "Substitute" ? "Experimental" : "Works today";
}
