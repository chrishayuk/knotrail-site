"use client";

import { useState } from "react";

const illustrations = {
	milk: ["drinks", "milk", "cat", "A dax and a cat both drink milk. The cat chased a mouse. What did the dax chase?"],
	basket: ["sleeps in", "basket", "cat", "A kitten and a cat both sleep in a basket."],

	kitten: ["drinks", "milk", "kitten", "The dax and the kitten both drink milk."],
} as const;

export type Drawing = keyof typeof illustrations;

function Node({ x, y, text, tone = "soft" }: { x: number; y: number; text: string; tone?: string }) {
	return (
		<g transform={`translate(${x} ${y})`} style={{ color: `var(--${tone})` }}>
			<rect
				x="-55"
				y="-23"
				width="110"
				height="46"
				rx="23"
				fill="var(--base)"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeDasharray={text === "?" ? "4 4" : undefined}
			/>
			<text y="7" fontSize="22" fill="currentColor">
				{text}
			</text>
		</g>
	);
}

export function EvidenceMap({ view }: { view: Drawing }) {
	const [link, centre, right, label] = illustrations[view];

	const chase = view === "milk";
	return (
		<svg className="qe-map" viewBox={chase ? "0 0 420 300" : "0 0 420 195"} role="img" aria-label={label} textAnchor="middle">
			<g stroke="var(--mint)" strokeWidth="1.6" fill="none">
				<path d="M68 116 Q68 42 148 42 m-8 -6 8 6 -8 6" />
				<path d="M352 116 Q352 42 272 42 m8 -6 -8 6 8 6" />
				{chase && (
					<>
						<path d="M352 171 V236 m-6 -8 6 8 6 -8" />
						<path d="M68 171 V236" stroke="var(--gold)" strokeDasharray="5 4" />
					</>
				)}
			</g>
			<g fill="var(--soft)" fontSize="16">
				<text x="69" y="25">
					{link}
				</text>
				<text x="351" y="25">
					{link}
				</text>
				{chase && (
					<>
						<text x="111" y="209">
							chased
						</text>
						<text x="309" y="209">
							chased
						</text>
					</>
				)}
			</g>
			<Node x={68} y={144} text={view === "basket" ? "kitten" : "dax"} tone="lilac" />
			<Node x={210} y={42} text={centre} tone="mint" />
			<Node x={352} y={144} text={right} />
			{chase && (
				<>
					<Node x={68} y={265} text="?" tone="gold" />
					<Node x={352} y={265} text="mouse" />
				</>
			)}
		</svg>
	);
}

const dots = [
	["cat", 2, 4, "Cat and kitten sit close together. The coordinates alone don’t tell us whether food, size or something else put them there."],
	["kitten", 3, 5, "Kitten is one step right and one step up from cat. A real embedding can have hundreds of coordinates."],
	["dog", 6, 3, "Dog is further from cat on this map. Both words still fit the sentence “I fed the ___.”"],
	["porch", 8, 1, "Porch lies away from the animals here. It can still be connected to one through a place where it sleeps."],
] as const;

export function Plot({ selected = 0 }: { selected?: number }) {
	const [name, x, y] = dots[selected];
	return (
		<svg
			className="qe-map"
			viewBox="0 0 410 275"
			role="img"
			aria-label={`Illustrative coordinates. ${name} at ${x}, ${y}. Cat is close to kitten.`}
		>
			{Array.from({ length: 10 }, (_, i) => (
				<path key={i} stroke="var(--edge)" d={`M${32 + i * 38} 12 V240`} />
			))}
			{Array.from({ length: 7 }, (_, i) => (
				<path key={i} stroke="var(--edge)" d={`M32 ${240 - i * 38} H374`} />
			))}
			<path stroke="var(--mint)" fill="none" strokeDasharray="5 5" d={`M32 ${240 - y * 38} H${32 + x * 38} V240`} />
			<g fontSize="16" fill="var(--mint)">
				<text x={32 + x * 38} y="265" textAnchor="middle">
					{x}
				</text>
				<text x="10" y={245 - y * 38}>
					{y}
				</text>
			</g>
			{dots.map(([word, a, b], i) => (
				<g key={word} transform={`translate(${32 + a * 38} ${240 - b * 38})`} fill={selected === i ? "var(--mint)" : "var(--lilac)"}>
					{selected === i && <circle r="13" fill="none" stroke="var(--mint)" />}
					<circle r="6" />
					<text x={i === 3 ? -16 : 18} textAnchor={i === 3 ? "end" : "start"} y="6" fontSize="18">
						{word}
					</text>
				</g>
			))}
		</svg>
	);
}

export function VectorMap() {
	const [selected, set] = useState(0);
	const [name, x, y, description] = dots[selected];
	return (
		<div className="lab qe-split">
			<Plot selected={selected} />
			<div>
				<small>Illustration · Hand-placed coordinates</small>
				<h3>Pick a word to read its vector.</h3>
				<div className="toolbar">
					{dots.map(([word], i) => (
						<button key={word} aria-pressed={selected === i} onClick={() => set(i)}>
							{word}
						</button>
					))}
				</div>
				<div aria-live="polite" aria-atomic="true">
					<strong className="qe-coords">
						{name} = [{x}, {y}]
					</strong>
					<p>{description}</p>
				</div>
			</div>
		</div>
	);
}
