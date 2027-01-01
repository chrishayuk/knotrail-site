"use client";
import { useEffect, useState } from "react";
import { fit, type Grammar, type Leaf, type Lesson, lessons, signature } from "@/lib/qsystems/learner";

export type School = { seed: Lesson[]; asked: Lesson[]; leaves: Leaf[]; verbs: ReturnType<typeof signature>["inner"]; roots: ReturnType<typeof signature>["roots"]; /** What it learns when it sees the place, the order as well, and everything. */ grammars: Grammar[] };
let made: Promise<School> | undefined;
const open = () => (made ??= Promise.all(["seed", "queries"].map(async (n) => { const r = await fetch(`/qsystems/${n}.tsv`); if (!r.ok) throw new Error("The lessons could not be loaded."); return lessons(await r.text()); })).then(([seed, asked]) => {
	const { leaves, inner, roots } = signature(seed.map((l) => l.tree));
	return { seed, asked, leaves, verbs: inner, roots, grammars: [1, 2, 3].map((f) => fit(asked, leaves, f)) };
}).catch((e) => { made = undefined; throw e; }));
/** The recorded lessons, and what is learned from them, here in the page. */
export function useSchool(): { school: School | null; failed: string } {
	const [school, setSchool] = useState<School | null>(null), [failed, setFailed] = useState("");
	useEffect(() => { let on = true; open().then((s) => on && setSchool(s), (e) => on && setFailed(String(e.message))); return () => { on = false; }; }, []);
	return { school, failed };
}
