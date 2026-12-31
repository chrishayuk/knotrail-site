import Link from "next/link";
import { Growth } from "@/components/qlm/Tokenisation";
export const metadata = { title: "Which pieces earn a place?" };
export default function Page() {
	return (
		<main>
			<header className="intro">
				<p className="eyebrow">Vocabulary</p>
				<h1>Which pieces earn a place?</h1>
				<p className="lead">
					A spelling can be present thousands of times and still add very little. Follow each candidate through six versions of the same
					synthetic lesson.
				</p>
			</header>
			<Growth />
			<Link className="action" href="/qlm/tokenisation">
				Continue · What is a word? →
			</Link>
		</main>
	);
}
