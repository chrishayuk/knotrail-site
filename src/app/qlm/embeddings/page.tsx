import { DaxReplay } from "@/components/qlm/RelationalLab";
import Link from "next/link";
import { EvidenceMap, VectorMap } from "@/components/qlm/Similarity";

const title = "What makes two words similar?";
const description = "Meet a dax. Explore word vectors, follow shared clues and decide how far a language model should trust a resemblance.";
export const metadata = {
	title,
	description,
	alternates: { canonical: "/qlm/embeddings" },
	openGraph: { title, description, url: "/qlm/embeddings", siteName: "Knotrail", type: "website" },
	twitter: { card: "summary", title, description },
};

export default function Page() {
	return (
		<main className="qe">
			<header className="intro qe-split">
				<div>
					<p className="eyebrow">02 / Embeddings · Experimental</p>
					<h1>
						What makes two words <em>similar?</em>
					</h1>
					<p className="lead">A dax drinks milk. So does a cat. If the cat chased a mouse, what would you expect the dax to chase?</p>
					<div className="qe-links">
						<Link className="action" href="/qlm/embeddings/lab">
							Try the lab →
						</Link>
						<Link href="/qlm/embeddings/present">Present this chapter ↗</Link>
					</div>
				</div>
				<figure className="qe-paper">
					<EvidenceMap view="milk" />
					<figcaption>Illustration · The missing observation is yours to guess.</figcaption>
				</figure>
			</header>
			<section>
				<p className="eyebrow">01 / Word vectors</p>
				<h2>Give each word an address.</h2>
				<p>
					An embedding is a list of numbers. In a neural language model, training adjusts those numbers as the model learns to predict text.
					Words that occur in similar contexts can end up close together. Even opposites like “hot” and “cold” can fit the same gap.
				</p>
				<VectorMap />
			</section>
			<section>
				<p className="eyebrow">02 / Relationships</p>
				<h2>Similar in what way?</h2>
				<p>
					Keep the observations themselves. Each one names two things and the relationship between them. In “a cat drinks milk”, the link is{" "}
					<strong>drinks</strong>. Now we can ask which observations connect the dax to another animal.
				</p>
				<div className="lab qe-split">
					<EvidenceMap view="kitten" />
					<div>
						<small>Illustration · Shared evidence</small>
						<h3>Two animals, one drink</h3>
						<p>
							Both animals drink milk. Follow the arrows inwards. We can point to the exact reason they look alike here. They could still chase
							different things.
						</p>
						<Link className="action" href="/qlm/relate">
							Change the facts about Dax →
						</Link>
					</div>
				</div>
				<DaxReplay />
			</section>
			<section>
				<p className="eyebrow">03 / Two hops</p>
				<h2>What if the clue is a step away?</h2>
				<p>
					Start again with a different set of observations. The dax and the kitten drink milk. Only the cat has chased a mouse. How could that
					experience reach the dax?
				</p>
				<div className="lab qe-split">
					<EvidenceMap view="basket" />
					<div>
						<small>Illustration · Two linked observations</small>
						<h3>The kitten connects them.</h3>
						<p>
							One hop takes us from dax to kitten through milk. A second takes us from kitten to cat through the basket. Each step adds an
							assumption about which similarities matter.
						</p>
					</div>
				</div>
			</section>
			<section>
				<p className="eyebrow">04 / Uncertainty</p>
				<h2>When should we stop guessing?</h2>
				<p>
					A kitten and a puppy can both be small and furry. That description does little to settle what a dax might chase. Two guesses can have
					equal support. Or there may be no relevant observations at all.
				</p>
				<Link className="action" href="/qlm/embeddings/lab">
					Investigate the evidence in the lab →
				</Link>
				<div className="inset">
					<h3>What this can tell us</h3>
					<p>
						The experimental QLM relational work asks how far a prediction can be traced through explicit links. These tiny synthetic examples
						use relationships we chose. They leave open whether a learner can discover the right links in ordinary prose or outperform a trained
						vector model.
					</p>
				</div>
				<Link className="action" href="/qlm/context">
					Next · What information matters right now? →
				</Link>
			</section>
		</main>
	);
}
