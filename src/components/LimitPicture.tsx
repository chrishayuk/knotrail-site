"use client";

import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { useState } from "react";
import { tick } from "@chrishayuk/hause/sound";

const ACCENT = "var(--color-accent)";
const QUIET = "var(--color-mist)";
export type Limit = { change: string; refused: { most: number; payment: number | null }; allowed: { most: number; needs: number; ran: number; payment: number | null } };

/** The same recorded change under two limits. One square is one step it needs. */
export function LimitPicture({ limit }: { limit: Limit }) {
	const [wide, setWide] = useState(false);
	const { needs } = limit.allowed, most = wide ? limit.allowed.most : limit.refused.most;
	const payment = wide ? limit.allowed.payment : limit.refused.payment;
	const at = (n: number) => 2 + n * 29;
	return (
		<div>
			<div role="group" aria-label="Choose a limit" className="flex flex-wrap gap-3 mb-8">
				{[false, true].map((w) => <button key={String(w)} aria-pressed={w === wide} onClick={() => { setWide(w); tick(); }} className="voice-system text-base min-h-11 px-5 border" style={{ borderColor: w === wide ? ACCENT : QUIET, background: w === wide ? ACCENT : "transparent", color: w === wide ? "var(--color-ink)" : "inherit" }}>Limit: {w ? limit.allowed.most : limit.refused.most} steps</button>)}
			</div>
			<svg viewBox="0 0 600 96" className="w-full h-auto" role="img" aria-label={`The change needs ${needs} steps. The limit is ${most}.`} fill="none">
				{Array.from({ length: needs }, (_, n) => <g key={n}><rect x={at(n)} y={36} width={23} height={40} fill={ACCENT} style={{ opacity: wide ? 1 : 0, transition: `opacity 160ms linear ${wide ? n * 70 : 0}ms` }} /><rect x={at(n)} y={36} width={23} height={40} stroke={wide ? ACCENT : QUIET} strokeWidth={wide ? 3 : 1.5} strokeDasharray={!wide && n >= most ? "5 4" : undefined} /></g>)}
				<path d={`M${at(most) - 3} 24V88`} stroke={ACCENT} strokeWidth={4} />
				<text x={Math.min(at(most) - 3, 580)} y={16} textAnchor={wide ? "end" : "middle"} fill="var(--fg)" fontSize={18} style={{ fontFamily: "var(--font-system)" }}>limit</text>
			</svg>
			<div aria-live="polite" className="sm:min-h-40">
				<p className="voice-editorial text-4xl leading-none mt-6">{wide ? "Done." : "Refused."}</p>
				<p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{wide
					? `The change needs ${needs} steps, which fits. The payment is ${payment}.`
					: `The change needs ${needs} steps, which is too many. Nothing was changed. The payment is still ${payment ?? "waiting"}.`}</p>
			</div>
			<details className="border-t pt-4 mt-6" style={{ borderColor: QUIET }}>
				<summary className="voice-system text-base cursor-pointer min-h-11 flex items-center underline underline-offset-4">See the real command</summary>
				<CodeBlock kind="shell" code={limit.change.replace("live ", `live --most ${most} `)} className="mt-3" />
			</details>
		</div>
	);
}
