import { Statement } from "@chrishayuk/hause/components/forms/Statement";
import { Observation } from "@chrishayuk/hause/components/forms/Observation";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Lens } from "@chrishayuk/hause/components/forms/Lens";
import { ByteMap } from "@chrishayuk/hause/components/forms/ByteMap";
import { Refusal } from "@chrishayuk/hause/components/forms/Refusal";
import { Clause } from "@/components/Exhibit";
import { reply } from "@/data/runs";
import { FIRST, piece } from "@/data/stored";
import { Chapter, chapterMeta } from "@/components/Chapter";
export const metadata = chapterMeta("/bytes");
const DIRECTORY = 48 * FIRST.length, whole = FIRST.reduce((at, p) => Math.ceil((at + p.bytes) / 8) * 8, 32 + DIRECTORY), padding = whole - 32 - DIRECTORY - FIRST.reduce((n, p) => n + p.bytes, 0);
if (JSON.parse(reply("inspect", "grid.db")).bytes !== whole) throw new Error("The pieces do not add up to what the tool reports.");
const chunk = (map: string) => piece(FIRST, "T", map).bytes;
const FIELDS = [
	{ name: "header", type: "u64", bytes: 32, meaning: "KTSEG003, the number of objects, the length of all of it and a zero." },
	{ name: "directory", type: "48 B each", bytes: DIRECTORY, meaning: "For every object: its SHA-256, where it starts and how long it is. The digest of this part names the whole segment." },
	{ name: "commit", type: "object C", bytes: piece(FIRST, "C").bytes, meaning: "The parents, the state and the changes, each by its digest. This one has no parent." },
	{ name: "state", type: "object S", bytes: piece(FIRST, "S").bytes, meaning: "The digests of the four maps. Equal graphs have equal states." },
	{ name: "edits", type: "object X", bytes: piece(FIRST, "X").bytes, meaning: "What was declared to get here. A check applies it again and compares." },
	{ name: "map N", type: "chunk", bytes: chunk("N"), meaning: "Every node: its origin, its label and typed properties." },
	{ name: "map F", type: "chunk", bytes: chunk("F"), meaning: "Every use by owner and slot: edge ID, target, weight, port, origin and role." },
	{ name: "map R", type: "chunk", bytes: chunk("R"), meaning: "Who reads a node. Made from F, and checked against it." },
	{ name: "map E", type: "chunk", bytes: chunk("E"), meaning: "Who owns an edge ID. Made from F too." },
	{ name: "filling", type: "zero", bytes: padding, meaning: "Every object starts at a multiple of eight. Anything but zeros here is refused." },
];
export default function Page() {
	return (
		<Chapter slug="/bytes">
			<Statement text="If a piece does not fit its name, there is nothing left to discuss." />
			<Observation label="WHAT THIS FIXES" text="Most damaged files are nearly right. A reader that trusts what it finds will meet the damage halfway through, with results already handed out. Here every object is named by the SHA-256 of its bytes, and whatever points to it uses that name. A piece that was changed, swapped or cut no longer answers to it." />
			<Lens kicker="A REPOSITORY, AT THREE DEPTHS" concept="The repository format" caption="What a commit promises, the real pieces of the demo grid, and the layout as written." depths={[
				{ id: "learn", label: "LEARN", hint: "what it means", content: <><Observation label="ONE NAME FOR ONE HISTORY" text="A commit names its state, its changes and its parents by their digests, and they name what they consist of. So 32 bytes stand for a graph and everything that led to it. They say nothing about who made it. And a commit is not the digest of a file: the same history can lie on two disks in different bytes." /></> },
				{ id: "inspect", label: "INSPECT", hint: "work the real thing", content: <><ByteMap kicker="grid.db · THE FIRST VERSION" title="12 nodes, 16 uses, every byte accounted for" fields={FIELDS} totalLabel={`${whole.toLocaleString("en-GB")} bytes · little-endian · one segment`} caption="These bytes are stored in tables of a SQLite database, which adds its own pages around them. Large segments become pack files beside it." /></> },
				{ id: "spec", label: "SPEC", hint: "the words that govern it", content: <Clause quotes={[["ordered2-format","Objects"],["ordered2-format","What a complete check does"]]} /> },
			]} />
			<Refusal title="REFUSED, NOT GUESSED" kicker="WHAT A READER TURNS AWAY" lines={["an object whose digest is not its name", "a target that does not exist", "a map that does not follow from the others", "a list of branches or saved sessions with a changed or a lost row", "a format or a feature that it does not know"]} principle="Whatever this format does not allow is not there by accident." />
			<Observation label="WHAT IT CANNOT SHOW" text="An older copy of the file was true once, so nothing in it looks wrong. The same goes for a log whose end is gone, and for somebody who rewrites everything on purpose. Only a commit that you wrote down somewhere else tells them apart. Damage on a page that SQLite has not noticed is found by a check of the whole file, not by ordinary reading." />
			<Connection text="Pieces that never change can be shared. That is what makes a new version cheap." links={[{"href":"/file-format","label":"THE FILE FORMAT IN PICTURES"},{"href":"/revisions","label":"REVISIONS: CHANGE ONE. KEEP BOTH."},{"href":"/recovery","label":"WHEN SOMETHING GOES WRONG"},{"href":"/docs/ordered2-format","label":"THE GUIDE: EVERY BYTE"}]} />
		</Chapter>
	);
}
