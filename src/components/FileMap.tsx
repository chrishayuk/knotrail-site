"use client";

import { useState } from "react";
import { swap, tick } from "@chrishayuk/hause/sound";

const ACCENT = "var(--color-accent)";
const QUIET = "var(--color-mist)";
export type Part = { name: string; bytes: number; says: string; real: string };

/** What a real file holds, drawn in proportion. Press a part to read it. */
export function FileMap({ parts }: { parts: Part[] }) {
	const [i, setI] = useState(0);
	const p = parts[i];
	return (
		<div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-12 items-center">
			<div role="group" aria-label="The pieces in the file" className="border" style={{ borderColor: QUIET }}>
				{parts.map((x, k) => (
					<button key={x.name} aria-pressed={k === i} onClick={() => { setI(k); tick(); }} className={"w-full px-4 flex items-center justify-between gap-4 text-left " + (k ? "border-t" : "")} style={{ borderColor: QUIET, height: Math.max(48, Math.round(x.bytes / 6.5)), background: k === i ? ACCENT : "transparent", color: k === i ? "var(--color-ink)" : "inherit" }}>
						<span className="voice-editorial text-xl">{x.name}</span><span className="voice-evidence text-xs whitespace-nowrap">{x.bytes.toLocaleString("en-GB")} bytes</span>
					</button>
				))}
			</div>
			<div aria-live="polite" className="sm:min-h-64">
				<p className="voice-evidence text-sm opacity-70">Piece {i + 1} of {parts.length}</p>
				<p className="voice-editorial text-4xl leading-none mt-3">{p.name}</p>
				<p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{p.says}</p>
				<p className="voice-system text-base opacity-70 mt-6">In this file:</p>
				<p className="voice-evidence text-sm leading-relaxed mt-1" style={{ color: ACCENT }}>{p.real}</p>
			</div>
		</div>
	);
}

const digest = async (bytes: Uint8Array<ArrayBuffer>) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)), (x) => x.toString(16).padStart(2, "0")).join("");
/** Change one byte of a real piece and work out its fingerprint again, here in the page. */
export function Fingerprint({ hex, at, root }: { hex: string; at: number; root: string }) {
	const [changed, setChanged] = useState<string | null>(null);
	const press = async () => {
		if (changed) { setChanged(null); swap(); return; }
		const bytes = Uint8Array.from(hex.match(/../g)!, (b) => parseInt(b, 16));
		bytes[at] += 1;
		setChanged(await digest(bytes)); swap();
	};
	return (
		<div>
			<div className="border p-5 sm:p-6" style={{ borderColor: changed ? ACCENT : QUIET }}>
				<p className="voice-system text-base opacity-70">Generator 1&apos;s value</p>
				<p className="voice-editorial text-4xl mt-1">{changed ? 121 : 120}</p>
				<p className="voice-system text-base opacity-70 mt-6">The fingerprint of this piece</p>
				<p aria-live="polite" className="voice-evidence text-base break-all mt-1" style={{ color: changed ? ACCENT : "inherit" }}>{changed ?? root}</p>
			</div>
			<button onClick={press} className="voice-system text-base font-medium min-h-12 px-6 mt-6" style={{ background: ACCENT, color: "var(--color-ink)" }}>{changed ? "Change it back" : "Change one number"}</button>
		</div>
	);
}
