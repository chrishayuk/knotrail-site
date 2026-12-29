import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

/** Where a person's files, or a build, lie on the computer that made them. */
const PLACES = ["/Users/", "/private/tmp/", "/private/var/", "/var/folders/"];

test("no file that anyone can download names a folder of the computer that made it", () => {
	const files = readdirSync("public", { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name));
	assert.ok(files.some((f) => f.endsWith(".wasm")) && files.some((f) => f.endsWith(".mp4")));
	const found = files.flatMap((file) => {
		const bytes = readFileSync(file);
		// Some programs write text with two bytes for each letter.
		return PLACES.filter((place) => bytes.includes(place) || bytes.includes(Buffer.from(place, "utf16le"))).map((place) => `${file}: ${place}`);
	});
	assert.deepEqual(found, []);
});
