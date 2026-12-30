// Regenerate the short legal replays with the release engine, outside the browser.
import { readFileSync, writeFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import { createEngine } from "../public/othello/v1/othello.js";
const root = "public/othello/v1/";
const load = name=>JSON.parse(readFileSync(root+"data/"+name+".json","utf8"));
const engine = await createEngine(readFileSync(root+"othello.wasm"));
const {trace,counterexample} = load("persistence"), example=load("game6077");
const frames = hex => engine.replay([...Buffer.from(hex,"hex")]);
const first = frames(trace.snapshot);
assert.equal(first.at(-1).board,trace.board.flat().map(v=>".BW"[v<0?2:v]).join(""));
const line = frames(counterexample.snapshot + counterexample.line).slice(counterexample.snapshot.length / 2);
const stem=frames(example.case.prefix).at(-1);
const before=engine.replay([48,49],stem);
assert.deepEqual(engine.inspect(before[1]).legal,[49]);
const finish = move=>{
	const moves=[48,49,move], states=[...before,engine.play(before.at(-1), move)];
	while(!engine.inspect(states.at(-1)).terminal){
		const s=states.at(-1), i=engine.inspect(s);
		assert.equal(i.legal.length+i.pass,1);
		moves.push(i.pass?64:i.legal[0]);
		states.push(engine.play(s,moves.at(-1)));
	}
	return {moves,boards:states.map(p=>p.board),result:engine.inspect(states.at(-1))};
};
const output={opening:first.map(p=>p.board),blind:line.map(p=>p.board),lost:finish(56),won:finish(57)};
const file="src/data/zero/othello-replays.json", content=JSON.stringify(output)+"\n";
if (process.argv.includes("--write")) writeFileSync(file,content);
else assert.equal(readFileSync(file,"utf8"),content);
console.log(output.lost.result,output.won.result,output.blind.length,output.opening.length);
