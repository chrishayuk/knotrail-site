import Link from "next/link";
import { Growth } from "@/components/qlm/Tokenisation";
export const metadata = { title: "When does a clue become useful?" };
export default function Page() {
	return (
		<main>
			<header className="intro">
				<p className="eyebrow">Acquisition</p>
				<h1>When does a clue become useful?</h1>
				<p className="lead">
					Discovery suggests a byte span. Later stories check whether it adds anything beyond shorter endings. Try “un” and “ly”. They cross the
					threshold at different points in this repeated lesson.
				</p>
			</header>
			<Growth />
			<Link className="action" href="/qlm/inside">
				Continue · Why did it say red? →
			</Link>
		</main>
	);
}
