import assert from "node:assert/strict";
import test from "node:test";
import runs from "../src/data/runs.json";
import { Shell, split } from "../src/lib/shell";
import { MIGRATED } from "../src/data/migrate";
import { doc } from "../src/data/docs";
import { LIVE_STEPS } from "../src/data/live";
import { STOPS } from "../src/data/round";
import { GUIDE } from "../src/data/walkthrough";

test("the page answers every recorded command exactly as the released CLI did", async () => {
	const shell = new Shell(runs.grid, "");
	for (const { args, code, out } of runs.cli) {
		const reply = await shell.run(args);
		assert.equal(reply.text, out, args.join(" "));
		assert.equal(reply.ok, code === 0, args.join(" "));
	}
	assert.deepEqual(shell.files.get("original.ktr"), shell.files.get("grid.ktr"));
});

test("a typed line keeps its quoted pattern whole and fills in saved roots", () => {
	assert.deepEqual(split("knotrail query g.ktr 4 'MATCH (s) RETURN t'"), ["query", "g.ktr", "4", "MATCH (s) RETURN t"]);
	assert.deepEqual(split("verify g.ktr $base", { base: "ab" }), ["verify", "g.ktr", "ab"]);
});

test("the Try it page says what the commands answer, and its commands are ones the released CLI ran", async () => {
	const shell = new Shell(runs.grid, "");
	await shell.run(["demo", "grid.ktr"]);
	const vars: Record<string, string> = { base: runs.base };
	for (const step of GUIDE) {
		let answer: string | undefined;
		for (const line of step.run) {
			const reply = await shell.run(split(line, vars));
			assert.ok(reply.ok, line + " " + reply.text);
			if (line.startsWith("repoint")) vars.child = String(reply.value!.root);
			if (Array.isArray(reply.value!.result)) answer = reply.value!.result.join(", ");
		}
		assert.equal(answer, step.answer, step.button);
	}
	assert.deepEqual(shell.files.get("original.ktr"), shell.files.get("grid.ktr"));
});

test("the words beside the live session match what it recorded", () => {
	const at = (i: number, name: string) => runs.live[i + 1].operations.find((o) => o.name === name) as { value?: number; reads: string[]; waits_for?: object[] };
	assert.equal(LIVE_STEPS.length, runs.live.length - 1);
	LIVE_STEPS.forEach((s, i) => { if (s.part === "payment") assert.equal(Boolean(at(i, "payment").waits_for), s.title.toLowerCase().includes("waiting"), s.title); });
	assert.equal(at(2, "payment").value, 30);
	assert.equal(at(4, "payment").value, 30);
	assert.deepEqual([5, 6, 7].map((i) => at(i, "stock").value), [3, 7, 12]);
	assert.deepEqual([5, 6, 7].map((i) => at(i, "stock").reads.length), [1, 2, 1]);
});

test("the limit picture shows one change that was refused and then allowed", () => {
	const { refused, allowed } = runs.limit;
	assert.ok(refused.most < allowed.needs && allowed.needs <= allowed.most);
	assert.equal(refused.payment, null);
	assert.equal(allowed.payment, 30);
	assert.match(refused.says, /Budget/);
});

test("the delivery round is the one in Knotrail's example", () => {
	const houses = (stops: typeof STOPS) => JSON.stringify(stops.map((s) => s.house)).replaceAll(",", ", ");
	const letters = STOPS.filter((s) => s.load === "letter"), parcels = STOPS.filter((s) => s.load === "parcel");
	assert.ok(runs.round.includes("letters go to " + houses(letters)));
	assert.ok(runs.round.includes("without letters: " + houses(parcels)));
	assert.ok(runs.round.includes("letters are back: " + houses(STOPS)));
});

test("a new reason runs the audit and leaves the bill alone", () => {
	const names = (i: number) => runs.reason[i].ran.map((r) => runs.reason[i].operations.find((o) => o.id === r.id)!.name);
	const value = (i: number, name: string) => runs.reason[i].operations.find((o) => o.name === name)!.value;
	assert.deepEqual(names(1), []);
	assert.deepEqual(runs.reason[1].noticed!.map((o) => o.name), ["audit"]);
	assert.deepEqual(runs.reason[1].operations, runs.reason[0].operations);
	assert.deepEqual(names(2), ["total", "audit"]);
	assert.deepEqual(names(3), []);
	assert.deepEqual([0, 1, 2, 3].map((i) => value(i, "total")), [7, 7, 7, 7]);
	assert.notEqual(value(0, "audit"), value(2, "audit"));
	assert.equal(value(0, "audit"), value(3, "audit"));
});

test("the swap that is taken back is the one in Knotrail's example", () => {
	assert.ok(runs.swap.includes("one cell: {4} for {3, 4}, accepted"));
	assert.match(runs.swap, /one cell, tried again: .* rejected/);
	assert.ok(runs.swap.includes("cell 4 is Sum again, cell 6 stays Twice"));
});

test("the copied history is the one the guide measured", () => {
	const { revisions, nodes, wires, before, after } = MIGRATED;
	assert.ok(doc("ordered2").markdown.includes(`${revisions} revisions of a graph with ${nodes} nodes and ${wires} uses, each with one changed connection, went from ${before} MB to ${after} MB`));
});
