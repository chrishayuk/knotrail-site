import type { Metadata } from "next";
import { VERSION } from "@/data/version";
import { Citation } from "@chrishayuk/hause/components/forms/Citation";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Hero } from "@chrishayuk/hause/components/forms/Hero";
import { Provenance } from "@chrishayuk/hause/components/forms/Provenance";
import { JsonLd } from "@chrishayuk/hause/components/JsonLd";
import { citationMeta } from "@chrishayuk/hause/cite";
import { citationLd } from "@chrishayuk/hause/seo";
import { HISTORY, SOFTWARE } from "@/data/citation";

export const metadata: Metadata = { title: "How to Cite Knotrail", description: "A reference for Knotrail " + VERSION + " in plain text, BibTeX, APA and CSL-JSON.", alternates: { canonical: "/cite" }, other: citationMeta(SOFTWARE) };
export default function Page() {
	return (
		<main>
			<JsonLd data={citationLd(SOFTWARE)} />
			<Hero kicker="REFERENCE" title="CITE THE VERSION" dek="The software changes and a release does not. Cite the version you used, and add the commit of any graph your result depends on." />
			<Provenance record={SOFTWARE} history={HISTORY} citeHref="#cite" />
			<Citation record={SOFTWARE} note={`Knotrail ${VERSION}. No DOI has been registered, so none is shown.`} />
			<Connection text="Each chapter carries its own reference at its foot." links={[{ href: "/record", label: "THE RECORD" }]} />
		</main>
	);
}
