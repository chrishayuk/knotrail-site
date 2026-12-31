import Link from "next/link";
import { Lesson } from "@/components/qlm/Experiments";
export const metadata = { title: "Give the model a beginning." };
export default function Page() {
	return (
		<main>
			<header className="intro">
				<p className="eyebrow">Playground</p>
				<h1>Give the model a beginning.</h1>
				<p className="lead">
					Choose another prompt from the same lesson. Look at the next five choices and inspect the observations behind them.
				</p>
			</header>
			<Lesson view="playground" />
			<Link className="action" href="/qlm/inside">
				Continue · Why did it say red? →
			</Link>
		</main>
	);
}
