import Link from "next/link";
import { Lesson } from "@/components/qlm/Experiments";
export const metadata = { title: "How does a sequence become a story?" };
export default function Page() {
	return (
		<main>
			<header className="intro">
				<p className="eyebrow">05 / Generation</p>
				<h1>How does a sequence become a story?</h1>
				<p className="lead">
					Take a single prediction, put it back into the prompt and ask again. Follow the sequence one step at a time and watch where this tiny
					learner starts repeating itself.
				</p>
			</header>
			<Lesson view="generation" />
			<Link className="action" href="/qlm/doubts">
				Continue · What can’t we conclude? →
			</Link>
		</main>
	);
}
