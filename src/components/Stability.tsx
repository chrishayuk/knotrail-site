import Link from "next/link";
import { STABILITY, STATUS } from "@/data/status";

/** On every page about storage or moving to a new version. */
export function Stability({ guide = true }: { guide?: boolean }) {
	return (
		<section id="stability" className="hause-grid py-16 border-t scroll-mt-24" style={{ borderColor: "var(--color-mist)" }}>
			<div className="col-span-12 md:col-span-9 border-l-4 pl-6 py-2" style={{ borderColor: "var(--color-accent)" }}>
				<h2 className="voice-editorial text-3xl sm:text-4xl leading-none">{STABILITY.title}</h2>
				<p className="voice-system text-lg leading-relaxed mt-4">{STABILITY.text}</p>
				{guide && <p className="flex flex-wrap gap-x-8 gap-y-3 mt-5">{[["/from-0-9", "The migration guide from v0.9"], ["/from-0-8", "And from v0.8"]].map(([href, label]) => <Link key={href} href={href} className="voice-system text-base inline-block border-b pb-1" style={{ borderColor: "var(--color-accent)" }}>{label} →</Link>)}</p>}
			</div>
		</section>
	);
}

/** What can be used and what may change, area by area. */
export function Status() {
	return (
		<section id="status" className="hause-grid py-16 sm:py-24 scroll-mt-24">
			<div className="col-span-12 md:col-start-2 md:col-span-10">
				<h2 className="voice-editorial text-3xl sm:text-5xl leading-none mb-8">What you can use today</h2>
				<dl className="border-t" style={{ borderColor: "var(--color-mist)" }}>
					{STATUS.map((s) => (
						<div key={s.area} className="grid sm:grid-cols-[1fr_15rem] gap-x-8 gap-y-2 py-6 border-b" style={{ borderColor: "var(--color-mist)" }}>
							<dt className="voice-editorial text-2xl">{s.area}</dt>
							<dd className="voice-system text-lg sm:row-span-2 sm:text-right" style={s.standing === "Available" ? undefined : { color: "var(--color-accent)" }}>{s.standing}</dd>
							<dd className="voice-system text-base leading-relaxed opacity-80">{s.detail}</dd>
						</div>
					))}
				</dl>
			</div>
		</section>
	);
}
