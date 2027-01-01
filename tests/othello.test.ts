import { strict as assert } from "node:assert";
import { test } from "node:test";
import { createHash } from "node:crypto";
import { readdirSync,readFileSync,existsSync } from "node:fs";
import { join } from "node:path";
import { initial,players,createEngine } from "../public/othello/v1/othello.js";
import { verify,edges } from "../public/othello/v1/verify.js";
import refs from "../public/othello/v1/data/checks.json";
import stats from "../public/othello/v1/data/benchmarks.json";
import boards from "../public/othello/v1/data/interaction.json";
import definitions from "../public/othello/v1/data/node305.json";
import { interactionBoard,rawBoard,cell } from "../src/lib/zero/othello/records";
import { takeBack } from "../src/lib/zero/othello/channel";
import { OTHELLO_PAGES,switchGame } from "../src/data/zero/pages";
import { NAMED } from "../src/data/zero/othello-players";
import { TERM, THOUGHTS } from "../src/lib/zero/othello/thought";
import sitemap from "../src/app/sitemap";

const root="public/othello/v1";
const engine = createEngine(Uint8Array.from(readFileSync(root+"/othello.wasm")).buffer);
test("The browser packet matches the native samples, rejects invalid moves and replays all seats",async()=>{
	const game=await engine;
	assert.equal(verify(game,refs),refs.length*players.length);
	assert.equal(edges(game),11);
	assert.deepEqual(game.inspect(initial()).legal,[19,26,37,44]);
	assert.equal(game.replay([19,20,37,18,11,45,12,3,53,29,10,54,17,61,44,52,38,43,59,21,46,30,4,9,47,5,8,24,51,31,23,15,63,34,50,55,1]).at(-1)?.board,".B.WWW..BBBBB..W.WWBBW.WW..BBBBW..WWBWW....BBBWB..BBWWWW...B.W.B");
});
test("Each original computation can be restored on the node 305 challenge",async()=>{
	const game=await engine;
	assert.equal(definitions.rows.filter(x=>x.good).length,6);
	assert.equal(definitions.rows.filter(x=>!x.good).length,10);
	for(const d of definitions.rows){
		assert.equal(d.left.at(-1)?.includes(d.cell),true);
		assert.equal(d.right.at(-1)?.includes(d.cell),false);
		assert.equal(d.truth.includes(d.cell),d.good);
		const p=game.replay([...d.opening,...d.line].map(m=>m.toLowerCase()==="pass"?64:cell(m)));
		assert.deepEqual(p.slice(d.opening.length).map(s=>s.board),d.states.map(s=>rawBoard(String(s[0]))));
	}
});
test("All eight boards of each acquired interaction replay, with their recorded signs",async()=>{
	const game=await engine;
	for(const b of boards){
		let total=0;
		for(let mask=0;mask<8;mask++){
			const path=[...b.path,...[0,1,2].map(i=>b.options[2*i+((mask>>i)&1)])];
			const p=game.replay(path).at(-1)!;
			assert.equal(p.board, interactionBoard(b,mask));
			for(const v of b.pair)assert.ok(game.inspect(p).legal.includes(v));
			total+=([0,3,5,6].includes(mask)?1:-1)*b.values[mask];
		}
		assert.equal(total,b.margin);assert.notEqual(total,0);
	}
});
test("Leaderboard rows have real players, correct totals and no duplicate panel assignments",()=>{
	const seen=new Set<string>();
	for(const v of stats.matches){
		const id=[v.player,v.format,v.opponent].join("/");
		assert.ok(!seen.has(id));seen.add(id);
		assert.equal(v.games,v.wins+v.draws+v.losses);
		assert.ok(Math.abs(v.pct-(v.wins+v.draws/2)*100/v.games)<0.00051);
		assert.ok(v.low<=v.pct&&v.pct<=v.high);
		assert.equal(players.find(p=>p.id===v.player)?.search,v.simulations>0);
	}
	const reference=stats.endgames.find(s=>s.player==="direct0")!;
	for(const v of stats.endgames)assert.equal(v.correct-reference.correct,v.fixed-v.spoiled);
});
test("A game switch follows equivalent routes and undo accounts for both colours",()=>{
	const urls=sitemap().map(p=>new URL(p.url).pathname);
	for(const page of OTHELLO_PAGES) {
		assert.ok(urls.includes(page.href));
		assert.ok(existsSync("src/app"+page.href+"/page.tsx"));
		if(page.name!=="Inference")assert.equal(switchGame(switchGame(page.href)),page.href);
	}
	assert.equal(switchGame("/zero/othello/inside/present"),"/zero/inside");
	assert.equal(takeBack(2,"B"),0);assert.equal(takeBack(1,"B"),0);
	assert.equal(takeBack(3,"W"),1);assert.equal(takeBack(2,"W"),1);
	assert.equal(takeBack(4),3);
});
test("Runtime assets are byte-for-byte pinned and contain no working archives",()=>{
	const dir="public/othello";
	const hashes=Object.fromEntries(readdirSync(dir,{recursive:true,withFileTypes:true}).filter(s=>s.isFile()).map(f=>{
		const file=join(f.parentPath,f.name);
		const bytes=readFileSync(file);
		assert.doesNotMatch(bytes.toString(),/\/Users\/|\/private\/tmp\/|[A-Z]:\\Users\\/);
		assert.ok(!/\.(sqlite|zip|gz|pt|bin)$/.test(file));
		return [file,createHash("sha256").update(bytes).digest("hex")];
	}));
	assert.deepEqual(hashes,JSON.parse(readFileSync("src/data/zero/othello-files.json","utf8")));
});
test("Taking one computation out changes both boards as the page says, and putting it back restores them",async()=>{
	const game=await engine;
	for(const b of THOUGHTS){
		const p=game.replay(b.path).at(-1)!;
		assert.equal(p.board,b.board);assert.equal(p.turn,"B");
		const move=(muteTerm:number)=>game.analyze(p,{player:"graph",muteTerm}).move;
		assert.deepEqual([move(0),move(TERM),move(0)],[b.with,b.without,b.with]);
		// Play every ending through, with the engine's rules, to see which first moves win.
		const best=(s:typeof p):number=>{
			const i=game.inspect(s), sign=s.turn==="B"?1:-1;
			if(i.terminal)return Math.sign(i.black-i.white);
			return sign*Math.max(...(i.pass?[64]:i.legal).map(m=>sign*best(game.play(s,m))));
		};
		assert.deepEqual(game.inspect(p).legal.filter(m=>best(game.play(p,m))===1),b.wins);
	}
	assert.notEqual(THOUGHTS[0].wins.includes(THOUGHTS[0].with),THOUGHTS[1].wins.includes(THOUGHTS[1].with));
});
test("Every player the engine offers has a plain name and a description on the site",()=>{
	assert.deepEqual(NAMED.map(p=>p.id).sort(),players.map(p=>p.id).sort());
	assert.equal(new Set(NAMED.map(p=>p.name)).size,players.length);
});
