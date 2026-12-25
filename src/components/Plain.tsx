import type { ReactNode } from "react";

/** A numbered instruction: what to do, why, then the thing to type. */
export function Step({ n, title, why, code, result }: { n: number; title: string; why: ReactNode; code?: string; result?: ReactNode }) {
	return (
		<section className="hause-grid py-8 sm:py-10">
			<div className="col-span-12 md:col-start-2 md:col-span-9 border-t pt-6 grid sm:grid-cols-[4rem_1fr] gap-4 min-w-0" style={{ borderColor: "var(--color-mist)" }}>
				<p className="voice-editorial text-4xl" style={{ color: "var(--color-accent)" }}>{n}</p>
				<div className="min-w-0">
					<h2 className="voice-editorial text-2xl sm:text-4xl leading-tight">{title}</h2>
					<div className="voice-system text-base sm:text-lg leading-relaxed opacity-85 mt-4 max-w-2xl">{why}</div>
					{code && <pre className="voice-evidence text-[13px] leading-relaxed border p-4 sm:p-5 overflow-x-auto mt-6" style={{ borderColor: "var(--color-mist)", background: "var(--color-ink)", color: "var(--color-white)" }}>{code}</pre>}
					{result && <div className="voice-system text-base leading-relaxed opacity-75 mt-4 max-w-2xl">{result}</div>}
				</div>
			</div>
		</section>
	);
}

/** A plain list of terms and what they mean. */
export function Terms({ items }: { items: [term: string, meaning: string][] }) {
	return <dl>{items.map(([t, m]) => <div key={t} className="row"><dt className="voice-editorial text-xl">{t}</dt><dd className="voice-system text-base opacity-85 leading-relaxed">{m}</dd></div>)}</dl>;
}
