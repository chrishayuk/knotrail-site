import { workbench } from "@/lib/qlm";
import Link from "next/link";
import { Guide } from "@/components/qlm/Guide";
export const metadata = { title: "Tokenisation laboratory" };
export default function Page() {
	return (
		<main className="guide">
			<p className="eyebrow">
				<Link href="/qlm/tokenisation">← Tokenisation</Link> · Web laboratory · Experimental Foundation 2
			</p>
			<Guide />
			<p className="note">
				These browser exercises use synthetic examples from an experimental Foundation 2 build. The recordings use ten repeating lines. The{" "}
				<a className="action" href={workbench}>
					released QLM Workbench 0.2.0 for Mac ↗
				</a>{" "}
				lets you explore tokens beneath a chat reply. It does not include this laboratory.
			</p>
			<Link className="action" href="/qlm/tokenisation#growth">
				Follow the six training snapshots →
			</Link>
		</main>
	);
}
