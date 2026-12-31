import Link from "next/link";
import { Lesson } from "@/components/qlm/Experiments";
export const metadata = { title: "How does the model choose its next word?" };
export default function Page() {
	return (
		<main>
			<header className="intro">
				<p className="eyebrow">04 / Prediction</p>
				<h1>How does the model choose its next word?</h1>
				<p className="lead">
					Every available word gets a share of the probability. QLM combines the background frequency with the outcomes of matching observations.
					Read the five highest scores, then try an unfamiliar name.
				</p>
			</header>
			<Lesson view="prediction" />
			<Link className="action" href="/qlm/generation">
				Continue · How does a sequence become a story? →
			</Link>
		</main>
	);
}
