import { workbenchVersion } from "@/lib/qlm";
import Link from "next/link";
import { Compare, Growth, Invent, Structure } from "@/components/qlm/Tokenisation";
import { Builder } from "@/components/qlm/Builder";
const title = "What if a language model could discover its own vocabulary?";
const description =
	"Invent a word, compare four ways of reading it, build a small tokenizer and explore which overlapping pieces help QLM predict the next byte in six experimental training snapshots.";
export const metadata = {
	title,
	description,
	alternates: { canonical: "/qlm/tokenisation" },
	openGraph: { title, description, url: "/qlm/tokenisation", siteName: "Knotrail", type: "website" },
	twitter: { card: "summary", title, description },
};
export default function Page() {
	return (
		<main>
			<header className="intro">
				<p className="eyebrow">01 / Tokenisation · Experimental lexical learner</p>
				<h1>
					What if a language model could discover <em>its own vocabulary?</em>
				</h1>
				<p className="lead">Invent a word. Follow its bytes into a graph. QLM’s lexical learner is experimental. It tests which overlapping pieces help predict what comes next.</p>
				<Link className="action" href="/qlm/tokenisation/lab">
					Try four guided web experiments →
				</Link>
				<p>
					<Link className="action" href="/qlm#workbench">
						Install QLM Workbench {workbenchVersion} for Mac →
					</Link>
				</p>
			</header>
			<Compare />
			<section id="build">
				<p className="eyebrow">02 / Build one</p>
				<h2>Where do a tokenizer’s pieces come from?</h2>
				<p>
					Count every pair of neighbouring letters, glue the commonest pair into one piece, and count again. That is byte pair encoding, the method
					behind many published tokenizers. Run it on ten sentences and watch “un” appear, in “unhappy” and in “found”.
				</p>
				<Builder />
			</section>
			<section id="growth">
				<p className="eyebrow">03 / Acquisition</p>
				<h2>Watch a vocabulary emerge.</h2>
				<p>
					Why decide on the units of language before learning begins? Give QLM a choice. It can try any stretch of 1 to 16 bytes it sees often
					enough. A local check decides which stretches can contribute to the joint prediction.
				</p>
				<Growth />
			</section>
			<section id="graph">
				<p className="eyebrow">04 / Inside the graph</p>
				<h2>One word, many ways in.</h2>
				<p>
					A word can belong to a phrase and contain several clues at once. Follow a connection to find out what the learner actually acquired.
				</p>
				<Structure />
			</section>
			<section id="invent">
				<p className="eyebrow">05 / Break the vocabulary</p>
				<h2>Can it say your word?</h2>
				<Invent />
				<div className="definitions">
					{[
						["Represent", "Can it keep the spelling distinct when it reads it?"],
						["Express", "Does its output vocabulary allow that spelling?"],
						["Predict", "Does it actually choose the word here?"],
						["Understand", "Can it use what it learned in a new situation? Copying alone can’t tell us."],
					].map(([title, copy]) => (
						<div key={title}>
							<h3>{title}</h3>
							<p>{copy}</p>
						</div>
					))}
				</div>
				<Link className="action" href="/qlm/relate">
					Meet Dax and change what it knows →
				</Link>
			</section>

			<section>
				<p className="eyebrow">06 / The bigger idea</p>
				<h2>What if vocabulary itself is learned knowledge?</h2>
				<p>
					QLM investigates whether a learner can discover useful units through experience, keep overlapping representations and revise which ones
					it trusts. We still choose the search space, the tests and the cost of keeping a clue.
				</p>
				<Link className="action" href="/qlm/embeddings">
					Next · What makes two words similar? →
				</Link>
			</section>
		</main>
	);
}
