"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PAGES } from "@/data/qsystems/story";

export function QNav() {
	const here = usePathname();
	return (
		<nav className="q-nav" aria-label="The 1969 machine">
			<Link href="/qsystems" className="q-brand" aria-current={here === "/qsystems" ? "page" : undefined}>Q-SYSTEMS <b>1969 → 2026</b></Link>
			<div>{PAGES.map((p) => <Link key={p.href} href={p.href} aria-current={here === p.href ? "page" : undefined}>{p.name}</Link>)}</div>
		</nav>
	);
}
