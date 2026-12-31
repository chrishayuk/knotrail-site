import Link from "next/link";
import { QlmNav } from "@/components/qlm/Lab";
import { chapters, source, workbench } from "@/lib/qlm";
import "./qlm.css";

export const metadata = { title: { default: "QLM", template: "%s | QLM" } };
export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<div className="qlm">
			<div className="q-wrap">
				<QlmNav />
				{children}
				<footer>
					<p className="eyebrow">Explore language · Five experiments</p>
					{chapters.map(([key, title], i) => (
						<Link className="chapter" key={key} href={"/qlm/" + key}>
							<small>
								0{i + 1} / {key}
							</small>
							<span>{title}</span>↗
						</Link>
					))}
					<div className="q-links">
						<Link href="/">Knotrail Core</Link>
						<Link href="/learn">Knotrail Learn</Link>
						<Link href="/zero">Knotrail Zero</Link>
						<Link href="/qlm/doubts#maths">Maths experiment</Link>
						<a href={workbench}>Workbench release notes ↗</a>
						<a href={source}>QLM source ↗</a>
					</div>
				</footer>
			</div>
		</div>
	);
}
