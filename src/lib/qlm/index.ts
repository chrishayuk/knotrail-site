export const chapters = [
	["tokenisation", "What is a word?"],
	["embeddings", "What makes two words similar?"],
	["context", "What information matters right now?"],
	["prediction", "How does the model choose its next word?"],
	["generation", "How does a sequence become a story?"],
] as const;
export const sections = ["playground", "inside", "vocabulary", "relate", "championship", "learn", "doubts"];
export const source = "https://github.com/chrishayuk/qlm/tree/9057712e247950272f9bd5aed080f377e042847d";
export type Unit = [string, number, number, number, boolean];
export type Span = [string, number, number];
export type Analysis = { words: Unit[]; pieces: Unit[]; overlaps: Span[] };
export const format = (n: number) => n.toLocaleString("en-GB");
export const percent = (p: number) => (p * 100).toFixed(2) + "%";
export const show = (s: string) => s.replaceAll(" ", "␣").replaceAll("\t", "⇥");
export function reach(units: Unit[], index: number) {
	const last = units.slice(Math.max(0, index - 2), index + 1);
	return new Set(last.map((u) => u[3])).size;
}
export function bytes(text: string) {
	return Array.from(new TextEncoder().encode(text), (b) => b.toString(16).padStart(2, "0"));
}
export const donors = [
	["cat", "animal", "milk", "basket", "whiskers", "mouse"],
	["kitten", "animal", "milk", "blanket", "whiskers", "mouse"],
	["dog", "animal", "water", "kennel", "fur", "ball"],
	["puppy", "animal", "water", "basket", "fur", "ball"],
];
/** Recalculate the controlled Dax example with one outcome for each donor relation. */
export function weigh(facts: string[]) {
	const weights = donors.map((row) => facts.filter((f, i) => f === row[i + 1]).length / 4);
	const sum = weights.reduce((a, b) => a + b, 0);
	return { weights, mouse: sum ? (weights[0] + weights[1]) / sum : null };
}

const release = "https://github.com/chrishayuk/qlm/releases";
export const workbenchVersion = "0.2.0";
const tag = `workbench-v${workbenchVersion}`;
export const workbench = `${release}/tag/${tag}`;
const assets = `${release}/download/${tag}`;
export const download = `${assets}/QLM-Workbench-${workbenchVersion}-macos-arm64.zip`;
export const installer = `${assets}/install.sh`;
export const installCommand = `curl -fsSL ${installer} | bash`;
