// Pin only the reviewed browser subset. Never recursively copy an experiment directory.
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,readdirSync} from "node:fs";
import {join} from "node:path";
import assert from "node:assert/strict";

const fileNames=(folder,items,suffix)=>items.split(" ").map(x=>folder+"/"+x+"."+suffix);
const files=[
	"othello.js","othello.d.ts","othello.wasm","NOTICE.txt","LICENSE.txt","rust-notices.txt","verify.js",
	...fileNames("models","direct0 direct1 direct2 graph leaf early persistence","json"),
	...fileNames("data","checks persistence edit benchmarks address decision game6077 heatmap inference interaction node305","json"),
	...fileNames("exhibits","address decision game6077 heatmap inference interaction node305","html")
];
const dir="public/othello", manifest="src/data/zero/othello-files.json";
const bytes=path=>readFileSync(path);
const sha=path=>createHash("sha256").update(bytes(path)).digest("hex");
const names=["match.js",...files.map(f=>"v1/"+f)].sort();
assert.deepEqual(readdirSync(dir,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(v=>join(v.parentPath,v.name).slice(dir.length+1)).sort(),names);
const recorded=Object.fromEntries(names.map(n=>[dir+"/"+n,sha(dir+"/"+n)]));
if(process.argv[2]){
	for(const file of files)assert.equal(recorded[dir+"/v1/"+file],sha(join(process.argv[2],file)),file);
	if(process.argv[3]==="--pin")writeFileSync(manifest,JSON.stringify(recorded,null,2)+"\n");
}
assert.deepEqual(recorded,JSON.parse(readFileSync(manifest,"utf8")));
console.log(names.length,"assets verified");
