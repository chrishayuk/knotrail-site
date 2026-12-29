"use client";
import { Children, type ReactNode, useCallback, useEffect, useRef, useState } from "react";

/** One stage at a time, each with an address of its own. The page gives every stage's section the id named here. */
export function Stages({ steps, children }: { steps: [id: string, title: string][]; children: ReactNode }) {
	const [at, setAt] = useState(0), top = useRef<HTMLElement>(null), all = Children.toArray(children);
	const read = useCallback(() => {
		// The page without a stage in its address is the first stage.
		const to = steps.findIndex(([id]) => "#" + id === location.hash);
		setAt(Math.max(to, 0));
		if (to < 0) return;
		requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" }));
	}, [steps]);
	useEffect(() => { read(); addEventListener("hashchange", read); return () => removeEventListener("hashchange", read); }, [read]);
	return (
		<>
			<nav className="z-steps" aria-label="Stages" ref={top}>{steps.map(([id, title], i) => <a key={id} href={"#" + id} aria-current={i === at ? "step" : undefined}><small>{"0" + (i + 1)}</small>{title}</a>)}</nav>
			{all.map((stage, i) => <div key={steps[i][0]} hidden={i !== at}>{stage}</div>)}
			<div className="z-row z-onward">{at > 0 && <a className="z-button" href={"#" + steps[at - 1][0]}>Back</a>}{at < steps.length - 1 && <a className="z-button" href={"#" + steps[at + 1][0]}>Next: {steps[at + 1][1]}</a>}</div>
		</>
	);
}