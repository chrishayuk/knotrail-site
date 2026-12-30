import assert from "node:assert/strict";
import test from "node:test";
import { target, toHtml } from "../src/lib/guide";
import { ANSWERS } from "../src/data/answers";
import { CHAPTERS } from "../src/data/chapters";
import { GROUPS, OPERATIONS } from "../src/data/operations";
import { refusal } from "../src/data/runs";
import { existsSync, readFileSync } from "node:fs";
import { load } from "../src/lib/sudoku";
import { load as loadGames } from "../src/lib/games";
import { load as loadStories } from "../src/lib/stories";
import { CALM, load as loadLearner } from "../src/lib/learner";
import { load as loadShop, STEP, STEPS_A_DAY as SHOP_STEPS, sum as worked, touched } from "../src/lib/restart";
import { load as loadScales } from "../src/lib/doubt";
import { load as loadFruit, row, WRONG as MISCOUNTED } from "../src/lib/remains";
import { load as loadHeld } from "../src/lib/held";
import { load as loadReplace, NEEDED, OFFERS, sum } from "../src/lib/replace";
import { load as loadSteps } from "../src/lib/steps";
import { idOf, load as loadInside, LONGEST, place, SCORES, STRIDE } from "../src/lib/inside";
import { MISHEARD, PUMP, running, scaleName, spliced, STORY } from "../src/lib/reads";
import { load as loadTimelines, STEPS_A_DAY } from "../src/lib/timelines";
import { EARLY } from "../src/data/runs";
import runs from "../src/data/runs.json";
import { BLOCK, CLOSE, DRAWN, MAZE, wall, wayOut } from "../src/data/games";
import { put, PUZZLE, RIGHT, SPOT, WRONG } from "../src/data/sudoku";
import { VERSION } from "../src/data/version";
import { affected, BLOCKS, GLIMMER, LAYERS, RUN, WIRES } from "../src/data/glimmer";
import { PLAIN } from "../src/data/plain";
import tutorials from "../src/data/tutorials.json";
import { COMMANDS } from "../src/data/walkthrough";
import { anchor, CORRECTED, DOCS, LATER, PIN, section, SHELVES, shown, sourceLink } from "../src/data/docs";

test("every guide is on a shelf, and every link between guides lands on a heading", () => {
	assert.deepEqual(SHELVES.flatMap((s) => s.docs.map(([d]) => d)).sort(), DOCS.map((d) => d.slug).sort());
	const ids = new Map(DOCS.map((d) => [d.slug, new Set([...toHtml(d, d.markdown).matchAll(/<h\d id="([^"]+)"/g)].map((m) => m[1]))]));
	for (const d of DOCS) for (const [, href] of d.markdown.replace(/```[\s\S]*?```/g, "").matchAll(/\]\(([^)]+)\)/g)) {
		const to = target(d, href);
		const [path, hash] = to.startsWith("#") ? ["/docs/" + d.slug, to.slice(1)] : to.split("#");
		if (path.startsWith("/docs/") && hash) assert.ok(ids.get(path.slice(6))?.has(hash), d.path + " → " + href);
	}
});

test("every quoted passage exists", () => {
	for (const a of ANSWERS) { const q = section(...a.clause); assert.ok(q.text, a.slug); assert.ok(q.href.endsWith(anchor(q.heading))); }
	assert.equal(new Set(ANSWERS.map((a) => a.slug)).size, ANSWERS.length);
	for (const c of CHAPTERS) assert.ok(c.answer.split(" ").length <= 100, c.slug + " answer is too long to lift");
});

test("a refusal shown on a page is a refusal, even when the command first succeeded", () => {
	assert.match(refusal("repoint", "grid.db", runs.base, "1", "1", "5", "main"), /^knotrail: branch main is at commit [0-9a-f]{64} and not at/);
});

test("every operation has a group on the page, and every group has an operation", () => {
	assert.deepEqual([...new Set(OPERATIONS.map((o) => o.group))].sort(), GROUPS.map((g) => g.id).sort());
	assert.equal(new Set(OPERATIONS.map((o) => o.slug)).size, OPERATIONS.length);
});

test("only the named guides are newer than the release, and links to them and from them still land", () => {
	if (!LATER.guides.length) return;
	assert.deepEqual(LATER.guides.map((d) => d.slug).sort(), [...CORRECTED.guides].sort());
	assert.equal(LATER.commit, CORRECTED.commit);
	assert.notEqual(LATER.commit, PIN);
	const html = new Map(DOCS.map(({ slug }) => { const { guide, commit } = shown(slug); return [slug, toHtml(guide, guide.markdown, (path) => sourceLink(path, commit))]; }));
	const heads = new Map([...html].map(([slug, h]) => [slug, new Set([...h.matchAll(/<h\d id="([^"]+)"/g)].map((m) => m[1]))]));
	for (const [slug, h] of html) for (const [, to, hash] of h.matchAll(/href="(?:\/docs\/([a-z0-9-]+))?#([^"]+)"/g)) assert.ok(heads.get(to ?? slug)?.has(hash), `${slug} → ${to ?? slug}#${hash}`);
	// Pages link to headings of the release, so none may be gone.
	for (const { slug, markdown } of LATER.guides) {
		const old = DOCS.find((d) => d.slug === slug)!;
		assert.notEqual(markdown, old.markdown);
		for (const [, id] of toHtml(old, old.markdown).matchAll(/<h\d id="([^"]+)"/g)) assert.ok(heads.get(slug)!.has(id), `${slug}#${id}`);
		assert.ok(!html.get(slug)!.includes(`/blob/${PIN}/`));
	}
});
test("every guide has a plain introduction, every command is explained, every tutorial has its files", () => {
	assert.deepEqual(Object.keys(PLAIN).sort(), DOCS.map((d) => d.slug).sort());
	const named = [...DOCS.find((d) => d.slug === "cli")!.markdown.matchAll(/^\| `(\w+) (?:NEW_)?REPOSITORY/gm)].map((m) => m[1]);
	assert.deepEqual([...COMMANDS.map((c) => c.name)].sort(), named.sort());
	for (const t of tutorials) for (const ext of ["mp4", "webp"]) assert.ok(existsSync(`public/tutorials/${t.slug}.${ext}`), t.slug + "." + ext);
});

test("the map of Glimmer gives the counts that Knotrail gave for the same graph", () => {
	assert.deepEqual([GLIMMER.length, WIRES, BLOCKS, GLIMMER.filter((s) => s.simpler).length], [1334, 1645, 731, 104]);
	for (const [from, count] of [[1, 1334], [333, 1002], [667, 668], [1008, 325], [1330, 5], [1334, 1]]) assert.equal(affected(from).size, count, "from " + from);
	assert.deepEqual([RUN.ran, RUN.again, RUN.undo], [1334, affected(RUN.at).size, 0]);
	for (let l = 1; l <= LAYERS; l++) assert.equal(GLIMMER.filter((s) => s.layer === l && s.simpler).length, 2);
});

test("the Sudoku page's story is what the engine really does", async () => {
	assert.match(readFileSync("playground/sudoku/Cargo.toml", "utf8"), new RegExp(`version = "=${VERSION}"`));
	const play = await load(readFileSync("public/sudoku.wasm"));
	const filled = (board: string) => {
		const reply = play(board);
		assert("cells" in reply);
		return { ran: reply.ran, digits: reply.cells.filter((c) => c.digit).length };
	};
	assert.equal([...PUZZLE].filter((d) => d !== "0").length + 2, filled(PUZZLE).digits);
	assert.equal(filled(put(PUZZLE, SPOT, RIGHT)).digits, 81);
	assert.deepEqual(filled(PUZZLE), { ran: 0, digits: 26 });
	assert.deepEqual(play(put(PUZZLE, SPOT, WRONG)), { clash: "nowhere", digit: 7, node: 117 });
	assert.deepEqual(filled(PUZZLE), { ran: 0, digits: 26 });
});

test("every picture in a guide follows a heading that is there", () => {
	const figures = readFileSync("src/components/GuideFigures.tsx", "utf8").split("export const FIGURES")[1];
	let slug = "", seen = 0;
	for (const line of figures.split("\n")) {
		const guide = line.match(/^\t"?([a-z0-9-]+)"?: \{$/), heading = line.match(/^\t\t"?([a-z0-9-]+)"?: </);
		if (guide) slug = guide[1];
		if (!heading) continue;
		const d = DOCS.find((x) => x.slug === slug)!;
		const headings = [...d.markdown.matchAll(/^#+ (.+)$/gm)].map((m) => anchor(m[1].replaceAll("`", "")));
		assert(headings.includes(heading[1]), slug + ": " + heading[1]);
		seen++;
	}
	assert(seen >= 35, String(seen));
});

test("the playground's stories are what the engine really does", async () => {
	assert.match(readFileSync("playground/games/Cargo.toml", "utf8"), new RegExp(`version = "=${VERSION}"`));
	const { add, maze } = await loadGames(readFileSync("public/games.wasm"));
	add(7, 0);
	assert.equal(add(7, 1).ran.length, 10);
	assert.deepEqual(add(7, 0).ran, []);
	const out = (walls: string) => wayOut(maze(walls).steps).length - 1;
	const once = wall(MAZE, BLOCK, true);
	assert.deepEqual([out(MAZE), out(once), out(wall(once, CLOSE, true))], [16, 26, -1]);
	assert.equal(maze(MAZE).ran, 0);
});

test("switching off a part of the small model runs only what follows", async () => {
	assert.match(readFileSync("playground/stories/Cargo.toml", "utf8"), new RegExp(`version = "=${VERSION}"`));
	const { starts } = JSON.parse(readFileSync("src/data/tinystories.json", "utf8"));
	const read = await loadStories(readFileSync("public/stories.wasm"), readFileSync("public/tinystories.bin"));
	const before = read(starts[0].tokens, []);
	const off = read(starts[0].tokens, [9]);
	assert.deepEqual(off.ran, [9, 10, 11, 12, 13, 14, 15, 16, 17]);
	const back = read(starts[0].tokens, []);
	assert.deepEqual([back.ran, back.guesses], [[], before.guesses]);
});

test("the gates that are drawn are the gates that run", async () => {
	const { add } = await loadGames(readFileSync("public/games.wasm"));
	assert.equal(DRAWN.length, 17);
	for (let n = 0; n < 256; n++) {
		const a = n & 15, b = n >> 4, on = new Map<number, boolean>();
		for (let i = 0; i < 4; i++) on.set(i + 1, Boolean((a >> i) & 1)).set(i + 5, Boolean((b >> i) & 1));
		for (const [id, kind, [x, y]] of DRAWN) {
			const p = on.get(x), q = on.get(y);
			assert.ok(p !== undefined && q !== undefined);
			on.set(id, kind === "XOR" ? p !== q : kind === "AND" ? p && q : p || q);
		}
		assert.deepEqual(add(a, b).on.sort(), DRAWN.map((g) => g[0]).filter((id) => on.get(id)).sort());
	}
});

test("the Rust page shows the program that ran, on this version", () => {
	const { code } = JSON.parse(readFileSync("src/data/program.json", "utf8"));
	assert.equal(code, readFileSync("playground/start/src/main.rs", "utf8"));
	assert.match(readFileSync("playground/start/Cargo.toml", "utf8"), new RegExp(`version = "=${VERSION}"`));
});

test("the graph that learns tells the story on its page, and another past leaves the first one alone", async () => {
	// A demo built from a commit of Knotrail would run an engine that nobody can install, and check:release refuses it.
	assert.match(readFileSync("playground/learner/Cargo.toml", "utf8"), new RegExp(`knotrail = \\{ (version = "=${VERSION}"|git = "https://github.com/chrishayuk/knotrail", rev = "[0-9a-f]{40}")`));
	const learner = await loadLearner(readFileSync("public/learner.wasm"));
	assert.deepEqual(await learner.open(), { ticks: [], worlds: [], resumed: null });
	const course = Array.from({ length: 100 }, (_, tick) => learner.step({ ...CALM, changed: tick >= 60 }));
	assert.deepEqual(course.filter((c) => c.at.added).map((c) => [c.at.tick, c.at.added]), [[8, 2], [62, 3]]);
	assert.deepEqual(course[0].at.weights, [0, null, null]);
	assert.deepEqual(course[99].at.weights.map((w) => Math.round(w! * 10) / 10), [-1, -1.5, 3]);
	assert.equal(new Set(course.map((c) => c.at.graph)).size, 100);
	// Had the machine never changed, speed would never have been read.
	const other = learner.whatIf(60, 0);
	assert.equal(other.ticks.length, 40);
	assert.deepEqual(other.ticks[39].weights.map((w) => w === null ? w : Math.round(w * 10) / 10), [2, -1.5, null]);
	assert.ok(other.ran > 0 && other.graphs > 0);
	// Asking the same again costs the same and says the same, so nothing was kept of it.
	assert.deepEqual(learner.whatIf(60, 0), other);
	const next = learner.step({ ...CALM, changed: true });
	assert.equal(next.at.tick, 100);
	assert.deepEqual(next.at.weights.map((w) => Math.round(w! * 10) / 10), [-1, -1.5, 3]);
});

test("a replacement is tried, used, found out and taken back, as its page says", async () => {
	assert.match(readFileSync("playground/replace/Cargo.toml", "utf8"), new RegExp(`knotrail = \\{ (version = "=${VERSION}"|git = "https://github.com/chrishayuk/knotrail", rev = "[0-9a-f]{40}")`));
	const play = await loadReplace(readFileSync("public/replace.wasm"));
	assert.deepEqual([play.restart().shown, sum(2), OFFERS[0].of(2), OFFERS[1].of(2), NEEDED], [12, 12, 12, 12, 3]);
	// Try this first.
	assert.equal(play.tryOut(1, [2]).trial!.verdict, "insufficient");
	const no = play.tryOut(1, [2, 3]).trial!;
	assert.deepEqual([no.verdict, no.differs, no.before, no.after], ["rejected", 1, [12, 16], [12, 18]]);
	// Then fool it.
	const fooled = play.use(1, [2, 2, 2]);
	assert.deepEqual([fooled.trial!.verdict, fooled.published, fooled.steps, fooled.shown], ["accepted", 1, [1, 5, 6], 12]);
	assert.deepEqual([play.put(3).shown, sum(3)], [18, 16]);
	// Then find out.
	const again = play.askAgain([2, 2, 2, 3]);
	assert.deepEqual([again.trial!.verdict, again.published], ["rejected", 1]);
	assert.deepEqual([play.takeBack().shown, play.put(3).steps.length], [16, 6]);
	// The right one holds for every x the page lets you reach.
	const right = play.use(0, [2, 3, -1]);
	assert.deepEqual([right.trial!.verdict, right.trial!.region, right.trial!.candidate, right.trial!.reads, right.trial!.readers], ["accepted", [2, 3, 4, 5], [5], 2, 1]);
	for (let x = -20; x <= 20; x++) assert.equal(play.put(x).shown, sum(x));
	assert.equal(play.put(7).ran.length, 0);
});

test("a swap is followed to the end or stopped at the total, as the steps page says", async () => {
	assert.match(readFileSync("playground/steps/Cargo.toml", "utf8"), new RegExp(`knotrail = \\{ (version = "=${VERSION}"|git = "https://github.com/chrishayuk/knotrail", rev = "[0-9a-f]{40}")`));
	const play = await loadSteps(readFileSync("public/steps.wasm")), N = 2_000;
	assert.deepEqual([play.start(N).total, play.swap().looked, play.swap().kept], [3, N + 1, N]);
	const early = play.follow(true), stopped = play.swap();
	assert.deepEqual([early.early, stopped.looked, stopped.ran, stopped.total, stopped.last, stopped.knows], [true, 1, 1, 3, 3, false]);
	const asked = play.why();
	assert.deepEqual([asked.found, asked.knows], [true, false]);
	const changed = play.setRight(3);
	assert.deepEqual([changed.total, changed.last, changed.ran], [4, 4, N + 2]);
	assert.equal(play.follow(false).knows, true);
	// The recorded million tells the same story at its size.
	assert.deepEqual([EARLY.all, EARLY.early], [1_000_001, 1]);
});

test("a change to the past gives a second timeline, and both go on apart", async () => {
	assert.match(readFileSync("playground/timelines/Cargo.toml", "utf8"), new RegExp(`knotrail = \\{ (version = "=${VERSION}"|git = "https://github.com/chrishayuk/knotrail", rev = "[0-9a-f]{40}")`));
	const play = await loadTimelines(readFileSync("public/timelines.wasm"));
	play.restart();
	let cafe = play.nextDay();
	for (let day = 1; day < 5; day++) cafe = play.nextDay();
	const first = JSON.stringify(cafe.lines[0]);
	assert.deepEqual([cafe.lines.length, cafe.lines[0].days.reduce((n, d) => n + d.turnedAway, 0)], [1, 0]);
	// From Tuesday on, the far supplier. Monday is not looked at.
	cafe = play.supplier(1);
	assert.equal(cafe.lines.length, 2);
	assert.equal(JSON.stringify(cafe.lines[0]), first);
	assert.deepEqual([cafe.work!.ran[0], cafe.work!.kept[0]], [0, 0]);
	assert.ok(cafe.work!.copied > 0 && cafe.work!.copied <= 5 * STEPS_A_DAY);
	assert.ok(cafe.lines[1].days.reduce((n, d) => n + d.turnedAway, 0) > 0);
	assert.deepEqual(cafe.lines.map((l) => l.far), [false, true]);
	// Each goes on with its own supplier.
	play.orderFrom(0, true);
	cafe = play.nextDay();
	assert.deepEqual(cafe.lines.map((l) => l.days[5].far), [true, true]);
	assert.notEqual(cafe.lines[0].days[5].total, cafe.lines[1].days[5].total);
});

test("a learner that was kept goes on where it was saved, and nothing runs again", async () => {
	const module = await WebAssembly.compile(readFileSync("public/learner.wasm"));
	const world = (tick: number) => ({ ...CALM, changed: tick >= 60, off: [false, tick >= 90, false] });
	const whole = await loadLearner(module);
	await whole.open();
	const expected = Array.from({ length: 120 }, (_, tick) => whole.step(world(tick)).at);
	const first = await loadLearner(module);
	await first.open();
	for (let tick = 0; tick < 70; tick++) first.step(world(tick));
	const saved = first.save(), kept = first.snapshot();
	assert.equal(saved.graphs, 70);
	// Ten more ticks that are never saved are lost, and only they.
	for (let tick = 70; tick < 80; tick++) first.step(world(tick));
	// Another visit has nothing but the bytes.
	const second = await loadLearner(module), found = await second.open(kept);
	assert.deepEqual([found.ticks, found.worlds, found.resumed?.ran], [expected.slice(0, 70), expected.slice(0, 70).map((_, tick) => world(tick)), 0]);
	for (let tick = 70; tick < 120; tick++) assert.deepEqual(second.step(world(tick)).at, expected[tick]);
	assert.deepEqual(second.whatIf(60, 0), whole.whatIf(60, 0));
	// Bytes that are not a snapshot are refused, and what was open stays open.
	await assert.rejects(second.open(new Uint8Array([9, 9, 9, 9, 1, 2, 3])));
	assert.equal(second.save().graphs, 50);
	// A checkpoint is worked out a second time before it counts, and the next one to open the file runs nothing.
	assert.equal(second.checkpoint().ticks, 120);
	const third = await loadLearner(module), after = await third.open(second.snapshot());
	assert.deepEqual([after.ticks, after.resumed?.ran], [expected, 0]);
});

test("the shop is stopped, corrected and robbed of its results, as the pages about it say", async () => {
	assert.match(readFileSync("playground/restart/Cargo.toml", "utf8"), new RegExp(`knotrail = \\{ (version = "=${VERSION}"|git = "https://github.com/chrishayuk/knotrail", rev = "[0-9a-f]{40}")`));
	const module = await WebAssembly.compile(readFileSync("public/restart.wasm")), DAYS = 100;
	const never = await loadShop(module), other = await loadShop(module);
	const empty = await never.open();
	assert.deepEqual([empty.days.length, empty.here, empty.lost], [0, 0, 0]);
	never.days(DAYS);
	// Pick up where you left off: opening runs nothing, and what was not saved is gone.
	await other.open();
	other.days(30); other.save();
	const kept = other.files();
	other.days(5);
	const back = await other.open(kept);
	assert.deepEqual([back.days.length, back.here, back.lost], [30, 30 * SHOP_STEPS, 0]);
	other.days(DAYS - 30);
	assert.deepEqual(other.ask(DAYS - 1).answer, never.ask(DAYS - 1).answer);
	// Change the past: broken boxes matter until the shelf is filled again, and money on every day that follows.
	other.save();
	const whole = other.files();
	await other.open(whole);
	const near = other.correct(19, STEP.broken, 5);
	assert.deepEqual([touched(near.work), near.work.restored], [[19, 20, 21], 0]);
	const far = other.correct(19, STEP.taken, 10);
	assert.deepEqual([touched(far.work).length, touched(far.work)[0], far.work.restored], [DAYS - 19, 19, 0]);
	assert.ok(worked(far.work) > 10 * worked(near.work));
	// Forget everything you can: nothing is there until somebody asks, and then the answer and its fingerprint are the same.
	await other.open(whole);
	assert.equal(other.forget().saved.held, 0);
	const robbed = await other.open(other.files());
	assert.deepEqual([robbed.here, robbed.lost, robbed.days.every((d) => d.total === null)], [0, DAYS * SHOP_STEPS, true]);
	const cheap = never.ask(DAYS - 1), dear = other.ask(DAYS - 1);
	assert.deepEqual([dear.answer, dear.graph], [cheap.answer, cheap.graph]);
	assert.deepEqual([worked(cheap.work), worked(dear.work) > 0, dear.work.restored], [0, true, 0]);
	// A checkpoint that was verified spares the days before it.
	await other.open(); other.days(75);
	assert.equal(other.checkpoint().checkpoint.day, 75);
	other.days(DAYS - 75); other.save(); other.forget();
	await other.open(other.files());
	const spared = other.ask(DAYS - 1);
	assert.deepEqual([spared.answer, touched(spared.work)[0]], [cheap.answer, 75]);
	assert.ok(worked(spared.work) < worked(dear.work));
});

test("a run that holds few results says the same as one that holds all, in less memory", async () => {
	assert.match(readFileSync("playground/held/Cargo.toml", "utf8"), new RegExp(`version = "=${VERSION}"`));
	const bytes = readFileSync("public/held.wasm"), all = await loadHeld(bytes), few = await loadHeld(bytes);
	all.start(); few.start(50);
	const one = all.read(4000), two = few.read(4000);
	assert.deepEqual(one.answer, two.answer);
	assert.deepEqual([one.ticks, one.from, two.ticks, two.from], [4000, 0, 4000, 3950]);
	assert.ok(two.bytes * 4 < one.bytes, `${two.bytes} against ${one.bytes}`);
	// It still grows, as the page says.
	assert.ok(few.read(4000).bytes > two.bytes);
});

test("a correction gives one answer whatever is held, and costs more when it goes back further than that", async () => {
	const bytes = readFileSync("public/held.wasm"), ALL = 6000, holds = [undefined, 1000, 100, 10], backs = [1, 50, 500, 5000];
	const rows = await Promise.all(holds.map(async (held) => {
		const run = await loadHeld(bytes);
		run.start(held);
		const before = run.read(ALL).answer;
		return backs.map((back) => { const did = run.correct(back, 5); assert.deepEqual(run.back().answer, before); return did; });
	}));
	for (const [i, held] of holds.entries()) for (const [j, back] of backs.entries()) {
		const did = rows[i][j];
		assert.deepEqual(did.answer, rows[0][j].answer);
		// The meter, what was used, and two steps for each reading from there on.
		assert.equal(did.asked, 2 + 2 * back);
		if (held === undefined || back < held) assert.equal(did.restored, 0);
		else assert.ok(did.restored > 9 * (ALL - back), `${held}, ${back}: ${did.restored}`);
	}
});

test("scales that forget keep what they learned, and a correction reaches the pears alone, as the page says", async () => {
	assert.match(readFileSync("playground/remains/Cargo.toml", "utf8"), new RegExp(`version = "=${VERSION}"`));
	const module = await WebAssembly.compile(readFileSync("public/remains.wasm")), mine = await loadFruit(module), other = await loadFruit(module);
	const { delivery, fruit, count } = MISCOUNTED;
	other.learn(12);
	const taught = mine.learn(12), left = mine.forget();
	assert.deepEqual([taught.here, left.here], [Array(12).fill(13), [...Array(11).fill(0), 13]]);
	assert.deepEqual([left.knows, left.told, left.told.length], [taught.knows, taught.told, 13]);
	const back = mine.recall(delivery);
	assert.deepEqual([back.recalled.told, back.recalled.told[fruit][0]], [back.deliveries[delivery], count + 1]);
	assert.ok(back.work.ran.length > 0 && back.work.ran.every(([d]) => d === delivery));
	// By what it knew then, the crate is nearer to one pear fewer.
	assert.ok(Math.abs(back.recalled.guessed[fruit] / (count + 1) * count - back.recalled.told[fruit][1]) < 30);
	const did = mine.correct(delivery, fruit, count), least = other.correct(delivery, fruit, count);
	// The pears and the total, and after forgetting the others as well.
	assert.deepEqual([...new Set(least.work.ran.map(([, step]) => row(step)))].sort(), [fruit, 3]);
	assert.deepEqual([...new Set(did.work.ran.map(([, step]) => row(step)))].sort(), [0, 1, 2, 3]);
	assert.deepEqual([least.work.ran.length, did.work.graphs, did.corrected], [27, 9, least.corrected]);
	const both = mine.compare();
	assert.deepEqual([both.differ, both.told], [[fruit], taught.told]);
	assert.equal(both.corrected.filter((one, i) => one.graph === both.told[i].graph).length, delivery + 1);
	for (const kind of [0, 2]) assert.deepEqual(both.corrected.map((one) => one.grams[kind]), both.told.map((one) => one.grams[kind]));
});

test("scales that learned something wrong stay in doubt until they learn again, as the page says", async () => {
	assert.match(readFileSync("playground/doubt/Cargo.toml", "utf8"), new RegExp(`version = "=${VERSION}"`));
	const module = await WebAssembly.compile(readFileSync("public/doubt.wasm")), wrong = await loadScales(module), right = await loadScales(module);
	const off = (grams: number) => Math.abs(grams - 8.75);
	await right.open("good"); right.weigh(12);
	const never = right.check();
	assert.deepEqual([never.same, never.trust, off(never.learned[12][1]) < 0.01], [true, "unquestioned", true]);
	await wrong.open("bad");
	const taught = wrong.weigh(12);
	assert.deepEqual([taught.trust, off(taught.learned[12][1]) > 1], ["unquestioned", true]);
	const found = wrong.check();
	assert.deepEqual([found.same, found.trust], [false, "doubtful"]);
	// A repaired program and a restart don't end it.
	wrong.save();
	assert.equal((await wrong.open("good", wrong.files())).trust, "doubtful");
	const no = wrong.weigh(1);
	assert.deepEqual([no.refused, no.taken, no.baskets.length], [true, 0, 12]);
	const again = wrong.again();
	assert.deepEqual([again.again, again.trust, again.learned], [12, "unquestioned", never.learned]);
	// Both histories are in the file, and it goes on.
	const end = await wrong.open("good", wrong.files());
	assert.deepEqual([end.trust, end.learned, end.replaced.map((r) => r.learned)], ["unquestioned", never.learned, [taught.learned]]);
	assert.equal(wrong.weigh(1).refused, false);
});

test("the language model runs as 68 operations a position, and changes to it are taken back to the bit", async () => {
	assert.match(readFileSync("playground/inside/Cargo.toml", "utf8"), new RegExp(`knotrail = \\{ (version = "=${VERSION}"|git = "https://github.com/chrishayuk/knotrail", rev = "[0-9a-f]{40}")`));
	const model = await loadInside(readFileSync("public/inside.wasm"), readFileSync("public/tinystories-1m/config.json"), readFileSync("public/tinystories-1m/model.safetensors"), readFileSync("public/tinystories-1m/merges.txt", "utf8"));
	const text = "Once upon a time there was a little girl named Lily. She loved to", tokens = model.encode(text);
	assert.deepEqual(tokens, [7454, 2402, 257, 640, 612, 373, 257, 1310, 2576, 3706, 20037, 13, 1375, 6151, 284]);
	assert.equal(model.decode(tokens), text);
	const first = model.run(tokens);
	assert.deepEqual([first.ran, first.events.length, first.top.length], [15 * STRIDE + 1, 15 * STRIDE + 1, 5]);
	assert.ok(first.events.some(([id]) => id === SCORES));
	// The order of an addition's operands changes nothing, and Knotrail looks at that one step only.
	const sum = idOf(7, 3 + 8 * 2 + 4);
	assert.deepEqual([place(sum).addition, place(sum).layer, place(sum).name], [true, 2, "sum with attention"]);
	const exchanged = model.exchange(sum);
	assert.deepEqual([exchanged.ran, exchanged.examined, exchanged.digest], [1, 1, first.digest]);
	assert.equal(model.exchange(sum).digest, first.digest);
	// Zeros for one feed forward change the scores. Giving it back restores every bit.
	const feed = idOf(14, 3 + 8 * 3 + 6), off = model.zero(feed, true);
	assert.ok(off.ran < 60 && off.digest !== first.digest);
	assert.equal(model.value(feed).row.every((n) => n === 0), true);
	assert.equal(model.zero(feed, false).digest, first.digest);
	// The page starts with this text. Zeros for the feed forward of the last layer at the last token,
	// two squares up from the bottom of the last column, change what it says, and three operations run.
	const say = (step: { top: [number, number][] }) => [model.decode([step.top[0][0]]), Math.round(Math.exp(step.top[0][1]) * 100)];
	assert.deepEqual(say(first), [" play", 44]);
	const late = idOf(14, STRIDE - 3), helped = model.zero(late, true);
	assert.deepEqual([place(late).layer, place(late).name, helped.ran, say(helped)], [7, "feed forward", 3, [" help", 72]]);
	assert.equal(model.zero(late, false).digest, first.digest);
	// One more token runs one more position.
	const more = model.append(first.top[0][0]);
	assert.ok(more.ran <= STRIDE + 1 && more.ran > 60);
});

test("the language model learns while it reads, and another past is tried and taken back", async () => {
	const model = await loadInside(readFileSync("public/inside.wasm"), readFileSync("public/tinystories-1m/config.json"), readFileSync("public/tinystories-1m/model.safetensors"), readFileSync("public/tinystories-1m/merges.txt", "utf8"));
	const course = (text: string) => {
		const tokens = model.encode(text), reader = model.reader();
		assert.equal(model.decode(tokens), text);
		const all = tokens.map((token) => reader.read(token));
		const reads = all.map((one) => one.read), mean = (of: (number | null)[]) => running(of).at(-1)!.toFixed(3);
		return { tokens, reader, all, reads, trained: mean(reads.map((r) => r.trained)), learning: mean(reads.map((r) => r.loss)) };
	};
	// The two texts of Knotrail's example, and the averages that Knotrail's own run with LARQL gives for them.
	const pump = course(PUMP);
	assert.deepEqual([pump.tokens.length, pump.trained, pump.learning], [180, "6.223", "5.939"]);
	assert.ok(pump.tokens.length <= LONGEST);
	assert.deepEqual([pump.reads[0].loss, pump.reads[0].trained, pump.reads[0].scales.length, pump.reads[0].scales.every((s) => s === 1)], [null, null, 17, true]);
	// Each tick runs nearly all of its 75 operations once, and learns one graph.
	assert.ok(pump.all.every(({ work }) => work.ran >= 70 && work.ran <= 75 && work.ran + work.kept <= 75 && work.graphs <= 1), JSON.stringify(pump.all.find(({ work }) => work.ran < 70 || work.ran > 75)?.work));
	// The learner adds the connection by itself, and from the next tick on it has a weight.
	const starts = pump.reads.findIndex((r) => r.starts);
	assert.equal(starts, 3);
	assert.deepEqual([pump.reads[starts].bonus, pump.reads[starts + 1].bonus], [null, 0]);
	assert.ok(pump.reads.at(-1)!.bonus! > 1);
	assert.equal(scaleName(0), "the token and its place"); assert.equal(scaleName(1), "attention of layer 1"); assert.equal(scaleName(16), "feed forward of layer 8");
	// Another word at token 41, as Knotrail's example hears it: every later graph is learned again.
	const heard = model.encode(MISHEARD);
	assert.deepEqual(heard, [640]);
	const other = pump.reader.whatIf(40, heard[0]);
	assert.deepEqual([other.reads.length, other.reads[0].tick, other.reads[0].token, other.work.graphs], [140, 40, 640, 140]);
	assert.ok(other.work.ran > 140 * 60);
	const tried = running(spliced(pump.reads, other.reads));
	assert.equal(tried.length, 180);
	assert.notEqual(tried.at(-1)!.toFixed(3), pump.learning);
	// It is what a reader gives that heard it so from the start.
	const wrong = model.reader(), from = pump.tokens.map((token, at) => wrong.read(at === 40 ? 640 : token).read);
	assert.deepEqual(other.reads.map((r) => [r.loss, r.scales, r.bonus]), from.slice(40).map((r) => [r.loss, r.scales, r.bonus]));
	// On a story like those it was trained on, learning does not help.
	const story = course(STORY);
	assert.deepEqual([story.tokens.length, story.trained, story.learning], [194, "3.353", "3.419"]);
});

test("the words that the video quotes from the pages are still there", () => {
	// A recording script quotes these in its checks. Change one, and tell whoever films.
	const quoted: Record<string, string[]> = {"src/components/ReplacePicture.tsx":["Can't tell yet.","Accepted, on "," is in use.","THE FOUR STEPS WOULD GIVE","it gives"," can take their place."],"src/components/InsidePicture.tsx":[" operations.","One more token, one more column.","Now it says something else.","Every bit is back.","Same scores, to the last bit."]};
	for (const [path, all] of Object.entries(quoted)) {
		const source = readFileSync(path, "utf8");
		for (const words of all) assert.ok(source.includes(words), `${path} no longer says ${JSON.stringify(words)}`);
	}
});
