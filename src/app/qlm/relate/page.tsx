import Link from "next/link";
import { Dax } from "@/components/qlm/Experiments";
export const metadata = { title: "Meet Dax." };
export default function Page() {
	return (
		<main>
			<header className="intro">
				<p className="eyebrow">Relate</p>
				<h1>Meet Dax.</h1>
				<p className="lead">
					No one has seen a dax chase anything. We have seen a cat, a kitten, a dog and a puppy give chase. Change the facts and decide whose
					experience should count.
				</p>
			</header>
			<Dax />
			<Link className="action" href="/qlm/embeddings">
				Continue · What makes two words similar? →
			</Link>
		</main>
	);
}
