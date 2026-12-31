import { workbench, download } from "@/lib/qlm";
import Link from "next/link";
import { Lesson } from "@/components/qlm/Experiments";
export const metadata = { title: "QLM · Language as a graph" };
export default function Page() {
	return (
		<main>
			<header className="intro">
				<p className="eyebrow">Knotrail / QLM</p>
				<h1>
					A language model <em>without a neural network.</em>
				</h1>
				<p className="lead">
					QLM learns which earlier observations help it predict the next word. The graph is the model. You can trace a prediction back to the
					examples that supported it.
				</p>
				<Link className="action" href="/qlm/tokenisation">
					Explore tokenisation →
				</Link>
				<p>
					<a className="action" href={workbench}>
						Get QLM Workbench 0.2.0 for Mac ↗
					</a>
				</p>
			</header>
			<Lesson view="playground" />
			<section>
				<h2>Where does the vocabulary come from?</h2>
				<p>
					Foundation 1 fixes the words it can say early in training. A research version keeps the original bytes and tests overlapping pieces as
					it learns. Explore both, starting with a flibberwock.
				</p>
				<Link className="action" href="/qlm/relate">
					Or meet Dax →
				</Link>
			</section>
			<section id="workbench">
				<p className="eyebrow">Released Mac app</p>
				<h2>Explore a reply in QLM Workbench.</h2>
				<p>
					Open <strong>Explore tokens</strong> beneath a chat reply to inspect probabilities and graph reads. The app includes a small test
					model. You can also load a checkpoint you trained yourself.
				</p>
				<p>
					Version 0.2.0 runs on Apple silicon with macOS 14 or later. It is ad-hoc signed and has no Apple notarisation. The experimental
					Foundation 2 laboratory on this site is separate from this release.
				</p>
				<div className="q-links">
					<a href={download}>Download QLM Workbench 0.2.0 · ZIP</a>
					<a href={workbench}>Installation, checksums and release notes ↗</a>
				</div>
			</section>
		</main>
	);
}
