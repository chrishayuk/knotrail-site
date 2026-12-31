import Link from "next/link";
import { Lesson } from "@/components/qlm/Experiments";
export const metadata = { title: "One prompt, two models." };
export default function Page() {
	return (
		<main>
			<header className="intro">
				<p className="eyebrow">Championship / Exhibition</p>
				<h1>One prompt, two models.</h1>
				<p className="lead">
					Try a graph learner alongside the TinyStories 1M transformer. They have different training data and output units. This exhibition
					awards no points.
				</p>
			</header>
			<Lesson view="championship" />
			<Link className="action" href="/qlm/doubts">
				Continue · What can’t we conclude? →
			</Link>
		</main>
	);
}
