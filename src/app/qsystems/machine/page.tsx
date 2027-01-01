import type { Metadata } from "next";
import Link from "next/link";
import { Listing } from "@/components/qsystems/Listing";
import { More } from "@/components/qsystems/Parts";
import { Paths } from "@/components/qsystems/Paths";
import { TwoMachines } from "@/components/qsystems/TwoMachines";

export const metadata: Metadata = { title: "The Machine of 1969", description: "How Alain Colmerauer's Q-systems hold a trillion strings in eighty arrows, and the sixteen rules of French that he wrote for them.", alternates: { canonical: "/qsystems/machine" } };
export default function Page() {
	return (
		<main>
			<header className="q-head"><h1>A trillion sentences on eighty arrows.</h1><p className="q-lede">There are many ways to say one thing, and every choice doubles them. Colmerauer didn&apos;t list the sentences. He drew a graph, and let them share what they have in common.</p></header>
			<Paths />
			<section className="q-section" id="rules"><h2>Then he wrote the rules.</h2><p className="q-lede">There are sixteen. Each rule looks for a pattern and adds another way through the graph. The same rules run backwards, so one grammar both reads and writes.</p></section>
			<Listing />
			<section className="q-section" id="two"><h2>Put them side by side.</h2><p className="q-lede">This is the example from his own report. The learner had never met this sentence, or anything that means the same.</p></section>
			<TwoMachines />
			<section className="q-section">
				<More title="What do SUJ, OBJ, PPA and DDE mean?"><p>They are markers for the place where something will stand: as the subject, as the object, after PAR and after DE. Later rules replace each one with the right small words. That is how QUE, LE FAIT QUE and CE QUE each end up where they belong.</p></More>
				<More title="Where does this come from?"><p>From A. Colmerauer, Les systèmes-Q ou un formalisme pour analyser et synthétiser des phrases sur ordinateur, Université de Montréal, September 1970. His first program was in ALGOL and was working by October 1969. He later called the Q-systems an ancestor of Prolog.</p></More>
				<p className="q-on"><Link href="/qsystems/questions">Next: which three questions would you ask? →</Link></p>
			</section>
		</main>
	);
}
