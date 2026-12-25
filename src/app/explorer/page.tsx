import type { Metadata } from "next";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Explorer } from "@/components/Explorer";
import { TryIt } from "@/components/TryIt";

export const metadata: Metadata = { title: "Try Knotrail in Your Browser", description: "Ask a question, move one connection, save both versions and go back. One button, nothing to install.", alternates: { canonical: "/explorer" } };
export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-8 sm:pt-14 pb-8">
				<h1 className="col-span-12 voice-editorial text-5xl sm:text-7xl leading-none">Try it.</h1>
				<p className="col-span-12 voice-system text-lg sm:text-xl opacity-85">Keep pressing the button. There is nothing to install.</p>
			</header>
			<TryIt />
			<details>
				<summary className="hause-grid cursor-pointer list-none border-t py-8" style={{ borderColor: "var(--color-mist)" }}><span className="col-span-12 voice-system text-lg underline underline-offset-4">Type the commands yourself</span></summary>
				<Explorer />
			</details>
			<Connection text="Files made here disappear when you leave. On your own computer they stay." links={[{ href: "/get-started", label: "PUT IT ON YOUR COMPUTER" }, { href: "/commands", label: "EVERY COMMAND, IN PLAIN WORDS" }]} />
		</main>
	);
}
