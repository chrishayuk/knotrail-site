import Link from "next/link";
import { Lesson } from "@/components/qlm/Experiments";
export const metadata = { title: "What information matters right now?" };
export default function Page() {
	return (
		<main>
			<header className="intro">
				<p className="eyebrow">03 / Context</p>
				<h1>What information matters right now?</h1>
				<p className="lead">
					Start with “a”. Four colours can follow it. Add “Jo has” and see which examples still agree. The input unit matters because the learner
					can consult only a few positions.
				</p>
			</header>
			<Lesson view="context" />
			<Link className="action" href="/qlm/prediction">
				Continue · How does the model choose its next word? →
			</Link>
		</main>
	);
}
