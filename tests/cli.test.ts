import assert from "node:assert/strict";
import test from "node:test";
import runs from "../src/data/runs.json";
import { Shell, split } from "../src/lib/shell";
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
