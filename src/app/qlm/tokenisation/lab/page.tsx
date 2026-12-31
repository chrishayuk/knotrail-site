import { workbenchVersion } from "@/lib/qlm";
import Link from "next/link";
import { Guide } from "@/components/qlm/Guide";
const title = "Tokenisation laboratory";
const description =
	"Try four experimental QLM exercises. Inspect the bytes in Café, withdraw a piece of unhappiness, compare next-word guesses and test an invented word.";
export const metadata = {
	title,
	description,
	alternates: { canonical: "/qlm/tokenisation/lab" },
	openGraph: { title, description, url: "/qlm/tokenisation/lab", siteName: "Knotrail", type: "website" },
	twitter: { card: "summary", title, description },
};
export default function Page() {
	return (
		<main className="guide">
			<p className="eyebrow">
				<Link href="/qlm/tokenisation">← Tokenisation</Link> · Web laboratory · Experimental Foundation 2
			</p>
			<Guide />
			<p className="note">
				Foundation 2 is an experimental version of QLM. The 100-story lesson repeats ten synthetic stories ten times each. Checks can reward repetition. The{" "}
				<Link className="action" href="/qlm#workbench">
					released QLM Workbench {workbenchVersion} for Mac
				</Link>{" "}
				lets you explore tokens beneath a chat reply. It does not include this laboratory.
			</p>
			<Link className="action" href="/qlm/tokenisation#growth">
				Follow the six training snapshots →
			</Link>
		</main>
	);
}
