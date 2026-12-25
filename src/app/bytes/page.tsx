import { Statement } from "@chrishayuk/hause/components/forms/Statement";
import { Observation } from "@chrishayuk/hause/components/forms/Observation";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Lens } from "@chrishayuk/hause/components/forms/Lens";
import { ByteMap } from "@chrishayuk/hause/components/forms/ByteMap";
import { Refusal } from "@chrishayuk/hause/components/forms/Refusal";
import { Clause } from "@/components/Exhibit";
import runs from "@/data/runs.json";
import { sections } from "@/lib/snapshot";
import { Chapter, chapterMeta } from "@/components/Chapter";
export const metadata = chapterMeta("/bytes");
const N = 12, E = 16, at = sections(N, E), total = at.end;
if (atob(runs.grid).length !== total) throw new Error("The fixture and the format disagree.");
const FIELDS = [
	{ name: "header", type: "mixed", bytes: at.ids, meaning: "QLMCSR01, the two counts, the profile name ordered1 and the parent's root. All zeroes here, because this is the first revision." },
	{ name: "node IDs", type: "u64", bytes: at.offsets - at.ids, meaning: "Twelve identifiers in rising order, so one can be found by binary search." },
	{ name: "offsets", type: "u32", bytes: at.forward - at.offsets, meaning: "Three arrays: where each record, each row and each inverse list begins." },
	{ name: "forward", type: "u32 pairs", bytes: at.inverse - at.forward, meaning: "For each use in slot order: the target's row and its port." },
	{ name: "inverse", type: "u32 pairs", bytes: at.records - at.inverse, meaning: "For each target: the owner and slot of every use that leads to it." },
	{ name: "records", type: "48 B each", bytes: at.end - at.records, meaning: "One for every node and every use: name, origin, then an integer value or a weight." },
];
export default function Page() {
	return (
		<Chapter slug="/bytes">
			<Statement text="If the length is wrong, there is nothing left to discuss." />
			<Observation label="WHAT THIS FIXES" text="Most damaged files are nearly right. A reader that starts work before it has checked the whole thing will find the damage halfway through, with results already handed out. Here the size follows from two numbers in the header. Every offset, target and back-reference is checked before the first row is returned." />
			<Lens kicker="A SNAPSHOT, AT THREE DEPTHS" concept="The snapshot format" caption="What the root promises, the real file section by section, and the layout as written." depths={[
				{ id: "learn", label: "LEARN", hint: "what it means", content: <><Observation label="ONE NAME FOR ONE FILE" text="The root is the SHA-256 of every byte. Change one weight and it is a different graph with a different name. Hashing a file you were handed tells you what is in it. It says nothing about who sent it, so keep the root you trust somewhere else." /></> },
				{ id: "inspect", label: "INSPECT", hint: "work the real thing", content: <><ByteMap kicker="grid.ktr · THE PINNED FIXTURE" title="12 nodes, 16 uses, every byte accounted for" fields={FIELDS} totalLabel={`${total.toLocaleString("en-GB")} bytes · little-endian · 76 + 68 × 12 + 64 × 16`} caption="The inverse index is stored so that a node's inputs can be found without a scan. It is checked in full against the forward connections and is never the authority." /></> },
				{ id: "spec", label: "SPEC", hint: "the words that govern it", content: <Clause quotes={[["storage-format","Snapshot layout"]]} /> },
			]} />
			<Refusal title="REFUSED BEFORE READING" kicker="WHAT A READER TURNS AWAY" lines={["a length that does not match the counts", "an offset that runs backwards or past the end", "a target that does not exist", "an inverse entry that points at the wrong slot, even with a corrected hash", "a profile it does not know"]} principle="There are no optional trailing fields." />
			<Observation label="WHAT IT CANNOT HOLD" text="Integer-valued nodes, one label each, weighted uses, ports and origins. No typed properties, no running program, no pending work. A snapshot is a graph and not a session, and a root alone cannot bring a session back." />
			<Connection text="A file that never changes raises the obvious question." links={[{"href":"/file-format","label":"THE FILE FORMAT IN PICTURES"},{"href":"/revisions","label":"REVISIONS: CHANGE ONE. KEEP BOTH."},{"href":"/docs/storage-format","label":"THE GUIDE: KNOTRAIL FILE FORMATS"}]} />
		</Chapter>
	);
}
