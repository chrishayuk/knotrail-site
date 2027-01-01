import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { workbench, workbenchVersion, download, installer, installCommand } from "@/lib/qlm";
import Link from "next/link";
import { Lesson } from "@/components/qlm/Experiments";
const title = "QLM · Language as a graph";
const description =
	"Trace a language model’s next word back to the examples it learned from. Try a synthetic lesson or install QLM Workbench for Mac.";
export const metadata = {
	title,
	description,
	alternates: { canonical: "/qlm" },
	openGraph: { title, description, url: "/qlm", siteName: "Knotrail", type: "website" },
	twitter: { card: "summary", title, description },
};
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
				<p>
					<Link className="action" href="/">Knotrail</Link> is the graph engine behind two experiments. QLM uses it to predict language and{" "}
					<Link className="action" href="/zero">Zero</Link> uses it to play Connect Four.
				</p>
				<Link className="action" href="/qlm/tokenisation">
					Explore tokenisation →
				</Link>
				<p>
					<Link className="action" href="/qlm#workbench">
						Install QLM Workbench {workbenchVersion} for Mac ↓
					</Link>
				</p>
			</header>
			<Lesson view="playground" />
			<section>
				<h2>Where does the vocabulary come from?</h2>
				<p>
					QLM’s default learner fixes the words it can say early in training. Its experimental lexical learner keeps the original bytes and tests overlapping pieces as
					it learns. Explore both, starting with a flibberwock.
				</p>
				<Link className="action" href="/qlm/relate">
					Or meet Dax →
				</Link>
			</section>
			<section id="workbench">
				<p className="eyebrow">Apple silicon · macOS 14 or later</p>
				<h2>Install QLM Workbench {workbenchVersion}.</h2>
				<p>
					<strong>Bring your own trained model.</strong> The app includes a 32 KB test fixture for checking the software. It ships without a
					trained language model. To chat, choose your own checkpoint under <b>Models → Serve in Chat</b>, or connect a local QLM engine under{" "}
					<b>Settings → Engine</b>.
				</p>
				<p>
					Use <b>Explore tokens</b> beneath a reply to inspect probabilities and graph reads. The experimental lexical learner’s web laboratory is
					separate from this Mac release.
				</p>
				<h3>Install from Terminal</h3>
				<p>
					The app is ad-hoc signed and has no Apple notarisation. This command downloads and runs the{" "}
					<a className="action" href={installer}>
						release installer
					</a>
					. Review it first and run it only if you trust the source.
				</p>
				<CodeBlock kind="shell" name="Workbench install command" code={installCommand} />
				<p className="note">
					The installer checks the ZIP checksum and app signature before installing in <code>~/Applications</code>.{" "}
					<a className="action" href={workbench}>
						Release notes and checksums ↗
					</a>
				</p>
				<details className="q-manual">
					<summary>Install manually from the ZIP</summary>
					<p>
						Verify the{" "}
						<a className="action" href={download}>
							Mac ZIP
						</a>{" "}
						against its{" "}
						<a className="action" href={download + ".sha256"}>
							SHA-256 checksum
						</a>
						, unzip it and try opening QLM Workbench.
					</p>
					<p>
						If macOS can’t verify the developer, first confirm you trust this copy. Open <b>System Settings → Privacy &amp; Security</b>, find
						QLM Workbench under Security and choose <b>Open Anyway</b> if available. Stop if macOS reports malware or damage.{" "}
						<a className="action" href="https://support.apple.com/en-gb/102445">
							Apple’s guidance ↗
						</a>
					</p>
				</details>
			</section>
		</main>
	);
}
