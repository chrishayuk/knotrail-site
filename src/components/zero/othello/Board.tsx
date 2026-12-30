"use client";
import { type CSSProperties, type KeyboardEvent, useRef } from "react";
import { square } from "@/lib/zero/othello/channel";

type Props = {
	board: string; before?: string; last?: number; legal?: number[]; hints?: boolean;
	permanent?: number[]; support?: number[]; focus?: number; best?: number;
	play?: (m:number) => void; select?: (m:number) => void; animate?: boolean;
};

/** A1 is top left. Keep native buttons for touch, Enter, Space and assistive technology. */
export function DiscBoard({board,before,last,legal=[],hints,permanent=[],support=[],focus,best,play,select,animate}:Props) {
	const ref = useRef<HTMLDivElement>(null);
	const cursor = focus ?? (play ? legal[0] : undefined) ?? (select ? board.search(/[BW]/) : -1);
	function arrows(e:KeyboardEvent, i:number) {
		const delta = new Map([["ArrowRight",1],["ArrowLeft",-1],["ArrowDown",8],["ArrowUp",-8]]).get(e.key);
		if (!delta) return;
		e.preventDefault();
		const all = ref.current!.querySelectorAll<HTMLButtonElement>("button");
		for (let j=1;j<=64;j++) {
			const btn=all[(i+delta*j+512)%64];
			if (!btn.disabled) { btn.focus(); return; }
		}
	}
	return <div className="ot-grid" ref={ref} aria-label="Othello board, A1 at top left" role="group">
		{[..."ABCDEFGH"].map((c,k) => <span key={c} className="ot-file" style={{left: (k+.5)*12.5+"%"}}>{c}</span>)}
		{[..."12345678"].map((c,k) => <span key={c} className="ot-rank" style={{top: (k+.5)*12.5+"%"}}>{c}</span>)}
		{[...board].map((d,i)=>{
			const move = legal.includes(i), occupied = d !== ".", isLast = last === i, marked = permanent.includes(i);
			const flip = occupied && before && before[i] !== "." && d !== before[i] && animate;
			const label = [square(i), d === "B" ? "black" : d === "W" ? "white" : "empty", move && "legal", isLast && "last move", marked && "predicted permanent", best === i && "suggested"].filter(Boolean).join(", ");
			const distance = last === undefined ? 0 : Math.max(Math.abs(i%8-last%8), Math.abs((i>>3)-(last>>3)));
			return <button type="button" key={i} tabIndex={cursor === i ? 0 : -1}
				aria-label={label} title={label} disabled={!(play && move || select && occupied)}
				onKeyDown={e=>arrows(e,i)} onClick={()=>occupied?select?.(i):play?.(i)}
				data-point={[18,21,42,45].includes(i)||undefined} data-focus={focus===i||undefined} data-support={support.includes(i)||undefined}
				data-legal={hints && move || undefined} data-best={best===i||undefined}>
				{occupied && <span key={d} className="ot-stone" style={{"--delay":distance*37+"ms"} as CSSProperties}
					data-colour={d} data-flip={flip||undefined} data-land={isLast && animate||undefined}>
					<i /> <i />
				</span>}
				{isLast && <span className="ot-last" />}{marked && <span className="ot-halo" />}
			</button>;
		})}
	</div>;
}
