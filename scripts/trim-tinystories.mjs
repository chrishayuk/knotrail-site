// Keep only the tensors that the graph reads, bytes unchanged, as a valid safetensors file.
// node trim.mjs IN.safetensors OUT.safetensors
import { readFileSync, writeFileSync } from "node:fs";
const [from, to] = process.argv.slice(2);
const all = readFileSync(from);
const length = Number(all.readBigUInt64LE(0));
const header = JSON.parse(all.subarray(8, 8 + length).toString());
const data = all.subarray(8 + length);
const wanted = (name) => /^transformer\.(wte|wpe)\.weight$|^transformer\.ln_f\.|^transformer\.h\.\d+\.(ln_[12]\.(weight|bias)|attn\.attention\.([qkv]_proj\.weight|out_proj\.(weight|bias))|mlp\.c_(fc|proj)\.(weight|bias))$/.test(name);
const out = {}, parts = [];
let at = 0, dropped = [];
for (const [name, t] of Object.entries(header)) {
	if (name === "__metadata__") continue;
	const size = t.data_offsets[1] - t.data_offsets[0];
	if (!wanted(name)) { dropped.push([name, t.dtype, t.shape.join("x"), size]); continue; }
	parts.push(data.subarray(t.data_offsets[0], t.data_offsets[1]));
	out[name] = { dtype: t.dtype, shape: t.shape, data_offsets: [at, at + size] };
	at += size;
}
let text = JSON.stringify(out);
text += " ".repeat((8 - (text.length % 8)) % 8);
const head = Buffer.alloc(8);
head.writeBigUInt64LE(BigInt(text.length));
writeFileSync(to, Buffer.concat([head, Buffer.from(text), ...parts]));
const big = dropped.sort((a, b) => b[3] - a[3]);
console.log(JSON.stringify({ kept: Object.keys(out).length, keptBytes: at, dropped: dropped.length, droppedBytes: big.reduce((s, d) => s + d[3], 0), largestDropped: big.slice(0, 4), metadata: header.__metadata__ }, null, 1));
