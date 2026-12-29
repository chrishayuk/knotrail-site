"use client";
import Link from "next/link";
import "@/app/zero/zero.css";
import { Board } from "./Board";

/** A position from Zero's history, on the home page. A drawing of a real board: nothing is loaded or played here. */
const LINE = "601444113113433466136240622";
const CELLS = Array(42).fill(0);
[...LINE].forEach((c, i) => { let at = Number(c); while (CELLS[at]) at += 7; CELLS[at] = 1 + (i % 2); });
export function Door() {
	return <Link href="/zero" className="zero z-door" aria-label="Go to Knotrail Zero"><Board cells={CELLS} colours={["var(--z-rival)", "var(--z-amber)"]} label="A Connect Four position that Zero learned to win, forgot, and learned again" /></Link>;
}
