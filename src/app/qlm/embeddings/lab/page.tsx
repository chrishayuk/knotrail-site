import Link from "next/link";
import { RelationalLab } from "@/components/qlm/RelationalLab";

const title = "Embeddings laboratory";
const description =
	"Inspect synthetic Rust recordings. Withdraw a clue about Dax, trace a two-hop prediction and uncover three copies of a witness report.";
export const metadata = {
	title,
	description,
	alternates: { canonical: "/qlm/embeddings/lab" },
	openGraph: { title, description, url: "/qlm/embeddings/lab", siteName: "Knotrail", type: "website" },
	twitter: { card: "summary", title, description },
};
export default function Page() {
	return (
		<main className="qe qe-study">
			<p className="eyebrow">
				<Link href="/qlm/embeddings">← Embeddings</Link> · Web laboratory · Experimental
			</p>
			<RelationalLab />
			<p className="note">
				These synthetic lessons use v1 recordings of the experimental Rust crate <code>qlm-relational</code>. The controls select recorded states.
				Each exercise has its own observations. A single candidate gets 100% of the support even when the evidence is thin. They tell us nothing
				about accuracy on everyday language.
			</p>
			<div className="qe-links">
				<Link className="action" href="/qlm/embeddings/present">
					Present this chapter ↗
				</Link>
				<Link href="/qlm/context">Continue to context →</Link>
			</div>
		</main>
	);
}
