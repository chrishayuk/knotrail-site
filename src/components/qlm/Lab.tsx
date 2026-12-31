"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { sections } from "@/lib/qlm";

export function QlmNav() {
	const path = usePathname();
	return (
		<nav className="q-nav" aria-label="QLM">
			<Link className="brand" href="/qlm">
				QLM<span>⁕</span>
			</Link>
			{["tokenisation", "embeddings", ...sections].map((key) => (
				<Link key={key} href={"/qlm/" + key} aria-current={path === "/qlm/" + key || path.startsWith("/qlm/" + key + "/") ? "page" : undefined}>
					{key}
				</Link>
			))}
			<Link href="/qlm#workbench">Workbench</Link>
		</nav>
	);
}
