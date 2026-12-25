"use client";

import { useEffect, useRef, useState } from "react";
import { hatch, reducedMotion } from "@chrishayuk/hause/figure";
import { settle } from "@chrishayuk/hause/sound";

/**
 * The opening. A drawing shows one line from Generator 1 to Switch 4. The line
 * opens and turns out to be two. The weights are the demo grid's own.
 *
 * A performance: it plays once in view. The open state is what the server
 * renders, so reduced motion and no JavaScript both get the finished drawing.
 */
const TOP = 110;
const LOW = 290;
const WIRES = [
	{ d: `M0 ${TOP} C30 ${TOP - 92} 70 ${TOP - 92} 100 ${TOP}`, label: "1st wire · weight 1", y: 22 },
	{ d: `M0 ${TOP} C30 ${TOP + 92} 70 ${TOP + 92} 100 ${TOP}`, label: "2nd wire · weight 0.5", y: 142 },
];

function Node({ name, id, y }: { name: string; id: number; y: number }) {
	return (
		<div className="absolute inset-x-0 border h-16 sm:h-20 flex flex-col justify-center px-3 sm:px-5 -translate-y-1/2" style={{ top: y, borderColor: "var(--fg)", background: "var(--bg)" }}>
			<span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5" style={{ backgroundImage: hatch("var(--color-mist)") }} />
			<span className="voice-evidence text-[10px] sm:text-xs uppercase tracking-[0.08em] opacity-60">{name}</span>
			<span className="voice-evidence text-lg sm:text-2xl">{id}</span>
		</div>
	);
}

export function WiresReveal() {
	const ref = useRef<HTMLElement>(null);
	const [open, setOpen] = useState(true);
	const [instant, setInstant] = useState(true);
	useEffect(() => {
		if (reducedMotion() || !ref.current) return;
		setOpen(false);
		const timers: ReturnType<typeof setTimeout>[] = [];
		const raf = requestAnimationFrame(() => requestAnimationFrame(() => setInstant(false)));
		const seen = new IntersectionObserver(([e]) => {
			if (!e.isIntersecting) return;
			seen.disconnect();
			timers.push(setTimeout(() => setOpen(true), 1300), setTimeout(settle, 2600));
		}, { threshold: 0.4 });
		seen.observe(ref.current);
		return () => { cancelAnimationFrame(raf); seen.disconnect(); timers.forEach(clearTimeout); };
	}, []);
	const ease = (property: string, ms = 0) => (instant ? "none" : `${property} var(--motion-cinematic) var(--ease-hause) ${ms}ms`);
	return (
		<section ref={ref} className="hause-grid min-h-[70svh] content-center py-16" aria-label="One drawn line opening into two separate wires">
			<div className="col-span-12 md:col-start-2 md:col-span-10">
				<p className="voice-evidence text-xs sm:text-sm tracking-[0.14em] uppercase mb-10" style={{ color: "var(--color-accent)" }}>LOOK CLOSER</p>
				<div className="grid grid-cols-[5.5rem_1fr_5.5rem] sm:grid-cols-[11rem_1fr_11rem]" style={{ height: 350 }}>
					<div className="relative"><Node name="Generator" id={1} y={TOP} /></div>
					<div className="relative">
						<svg viewBox="0 0 100 350" preserveAspectRatio="none" className="absolute inset-0 w-full h-full overflow-visible" fill="none" aria-hidden="true">
							<path d={`M0 ${TOP} C45 ${TOP} 55 ${LOW} 100 ${LOW}`} stroke="var(--color-mist)" vectorEffect="non-scaling-stroke" />
							{WIRES.map((w, i) => (
								<path key={w.d} d={w.d} vectorEffect="non-scaling-stroke" strokeWidth={i ? 2 : 1.25} stroke={i && open ? "var(--color-accent)" : "var(--fg)"}
									style={{ transformOrigin: `0 ${TOP}px`, transform: open ? "none" : "scaleY(0.001)", transition: `${ease("transform")}, ${ease("stroke")}` }} />
							))}
							{!open && <path d={`M0 ${TOP}H100`} stroke="var(--fg)" vectorEffect="non-scaling-stroke" strokeWidth={1.25} />}
						</svg>
						{WIRES.map((w, i) => (
							<span key={w.label} className="voice-evidence absolute inset-x-0 text-center text-[10px] sm:text-xs whitespace-nowrap" style={{ top: i ? w.y + 48 : w.y - 12, color: i ? "var(--color-accent)" : undefined, opacity: open ? 1 : 0, transition: ease("opacity", 500) }}>{w.label}</span>
						))}
					</div>
					<div className="relative"><Node name="Switch" id={4} y={TOP} /><Node name="Switch" id={5} y={LOW} /></div>
				</div>
				<p className="voice-evidence text-xs opacity-50 leading-relaxed max-w-2xl mt-10">
					A drawing shows one line from Generator 1 to Switch 4. There are really two, and one carries half as much as the other. A third wire goes to Switch 5.
				</p>
							</div>
		</section>
	);
}
