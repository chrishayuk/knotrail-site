"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ZERO_PAGES } from "@/data/zero/pages";

export function ZeroNav() {
	const here = usePathname();
	return (
		<nav className="z-nav" aria-label="Knotrail Zero">
			<Link href="/zero" className="z-brand" aria-current={here === "/zero" ? "page" : undefined}>KNOTRAIL <b>ZERO</b></Link>
			<div>{ZERO_PAGES.map((p) => <Link key={p.href} href={p.href} aria-current={here === p.href ? "page" : here.startsWith(p.href + "/") ? "true" : undefined}>{p.name}</Link>)}</div>
		</nav>
	);
}
