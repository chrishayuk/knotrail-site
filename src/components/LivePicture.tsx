"use client";

import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { useState } from "react";
import { swap } from "@chrishayuk/hause/sound";
import { LIVE_STEPS } from "@/data/live";
import type { Live } from "@/data/runs";

const ACCENT = "var(--color-accent)";
const QUIET = "var(--color-mist)";
const SPOTS: Record<"payment" | "stock", Record<string, [x: number, y: number, label: string]>> = {
	payment: { price: [0, 4, "Price"], ada: [0, 84, "Ada"], grace: [0, 164, "Grace"], edsger: [0, 244, "Edsger"], total: [222, 44, "Total"], approval: [222, 164, "Approval"], payment: [444, 104, "Payment"] },
	stock: { delivery: [0, 64, "Delivery"], backup: [0, 194, "Backup"], buyer: [444, 194, "Buyer"], stock: [444, 64, "Stock"] },
};
const PEOPLE = ["ada", "grace", "edsger", "approval"];
const BUYER = ["watching", "reacting", "done"];

/** The recorded live session, one press at a time. Dashed means waiting. */
export function LivePicture({ steps }: { steps: Live[] }) {
	const [i, setI] = useState(0);
	const s = steps[i], text = LIVE_STEPS[i], spots = SPOTS[text.part];
	const name = (id: string) => s.operations.find((o) => o.id === id)!.name;
	const ran = new Set((s.ran ?? []).map((r) => name(r.id)));
	const shown = s.operations.filter((o) => spots[o.name]);
	const word = (o: Live["operations"][number]) => o.waits_for ? "waiting" : PEOPLE.includes(o.name) ? "yes" : o.name === "buyer" ? BUYER[o.value ?? 0] : String(o.value);
	return (
		<div className="hause-grid items-center gap-y-10 pb-20">
			<div className="col-span-12 lg:col-span-7 min-w-0">
				<svg viewBox="-3 0 606 312" className="w-full h-auto" role="img" aria-label={shown.map((o) => spots[o.name][2] + ": " + word(o)).join(". ")}>
					{shown.flatMap((o) => o.reads.map((id) => {
						const from = spots[name(id)], to = spots[o.name], added = o.name === "stock" && name(id) === "backup";
						const x = from[0] + 156, y = from[1] + 32, v = to[1] + 32, m = (x + to[0]) / 2;
						return <path key={o.id + id} d={`M${x} ${y}C${m} ${y} ${m} ${v} ${to[0]} ${v}`} fill="none" stroke={added ? ACCENT : QUIET} strokeWidth={added ? 5 : 2} />;
					}))}
					{shown.map((o) => {
						const [x, y, label] = spots[o.name], waits = Boolean(o.waits_for), on = !waits && ran.has(o.name);
						return <g key={o.id}><rect x={x} y={y} width={156} height={64} fill="var(--bg)" stroke={on ? ACCENT : QUIET} strokeWidth={on ? 3 : 1.5} strokeDasharray={waits ? "7 6" : undefined} /><text x={x + 14} y={y + 28} fill="var(--fg)" fontSize={23} style={{ fontFamily: "var(--font-display)" }}>{label}</text><text x={x + 14} y={y + 51} fill="var(--fg)" opacity={waits ? 0.65 : 0.9} fontSize={17} style={{ fontFamily: "var(--font-system)" }}>{word(o)}</text></g>;
					})}
				</svg>
			</div>
			<div className="col-span-12 lg:col-start-9 lg:col-span-4 min-w-0">
				<p className="voice-evidence text-sm opacity-70">{i + 1} of {steps.length}</p>
				<div aria-live="polite" className="lg:min-h-56"><p className="voice-editorial text-4xl leading-none mt-3">{text.title}</p><p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{text.says}</p></div>
				<button onClick={() => { setI((i + 1) % steps.length); swap(); }} className="voice-system text-lg font-medium min-h-14 px-8 mt-6 w-full sm:w-auto" style={{ background: ACCENT, color: "var(--color-ink)" }}>{text.button}</button>
			</div>
			<details className="col-span-12 border-t pt-4" style={{ borderColor: QUIET }}>
				<summary className="voice-system text-base cursor-pointer min-h-11 flex items-center underline underline-offset-4">See the real command</summary>
				<CodeBlock kind="shell" code={s.command} className="mt-3" />
			</details>
		</div>
	);
}
