import Link from "next/link";
import { Lesson } from "@/components/qlm/Experiments";
export const metadata = { title: "Why did it say red?" };
export default function Page() {
	return (
		<main>
			<header className="intro">
				<p className="eyebrow">Inside QLM</p>
				<h1>Why did it say red?</h1>
				<p className="lead">
					The last word “a” appears in every story. The name Jo is more useful. Trace a prediction from all the matches down to the examples that
					agree on the name.
				</p>
			</header>
			<Lesson view="inside" />
			<Link className="action" href="/qlm/context">
				Continue · What information matters right now? →
			</Link>
		</main>
	);
}
