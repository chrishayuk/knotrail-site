import Link from "next/link";
import { Dax } from "@/components/qlm/Experiments";
export const metadata = { title: "What makes two words similar?" };
export default function Page() {
	return (
		<main>
			<header className="intro">
				<p className="eyebrow">02 / Embeddings</p>
				<h1>What makes two words similar?</h1>
				<p className="lead">
					A neural model can place words near each other in a space of numbers. Here you can compare the observations directly. A dax and a cat
					both like milk. Is that enough to borrow the cat’s prediction?
				</p>
			</header>
			<Dax />
			<Link className="action" href="/qlm/context">
				Continue · What information matters right now? →
			</Link>
		</main>
	);
}
