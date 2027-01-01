"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { OTHELLO_PAGES, switchGame, ZERO_PAGES } from "@/data/zero/pages";

export function ZeroNav() {
	const here = usePathname(), home = here === "/zero", second = here.startsWith("/zero/othello");
	const scroll = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const row = scroll.current, item = row?.querySelector<HTMLElement>("[aria-current]");
		if (row && item) row.scrollLeft = Math.max(0, item.offsetLeft - row.clientWidth / 2 + item.offsetWidth / 2);
	}, [here]);
	return (
		<nav className="z-nav" aria-label="Knotrail Zero">
			<Link href="/zero" className="z-brand" aria-current={home ? "page" : undefined}>KNOTRAIL <b>ZERO</b></Link>
			<span className="z-game">
				<Link prefetch={false} href={second ? switchGame(here) : "/zero/connect-four"} aria-current={!home && !second ? "true" : undefined}>Connect Four</Link>
				<Link prefetch={false} href={second || home ? "/zero/othello" : switchGame(here)} aria-current={second ? "true" : undefined}>Othello</Link>
			</span>
			<div ref={scroll}>{(home ? ZERO_PAGES.filter(p => ["Championship", "Doubts"].includes(p.name)) : second ? OTHELLO_PAGES : ZERO_PAGES).map((p) =>
				<Link prefetch={second ? false : undefined} key={p.href} href={p.href} aria-current={here === p.href ? "page" : p.href !== "/zero/othello" && here.startsWith(p.href + "/") ? "true" : undefined}>{p.name}</Link>
			)}</div>
		</nav>
	);
}
