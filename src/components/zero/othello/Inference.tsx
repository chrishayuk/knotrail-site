"use client";
import { useState } from "react";
import Link from "next/link";
import samples from "../../../../public/othello/v1/data/inference.json";
import { Evidence,Timeline } from "./Studies";
export const largest = samples.findIndex(s=>s.n===32 && s.path.length===40);
import {coordinates as coordinate} from "@/lib/zero/othello/records";

/** The board is fixed. A round counts only when it adds new marks. */
export function ScaleBoard({index,at,truth=false}:{index:number;at:number;truth?:boolean}) {
	const s=samples[index], n=s.n, last=s.path[at-1], safe=new Set(s.permanent);
	return <div className="ot-scale" role="img" aria-label={n+" by "+n+" board, "+s.layers.filter(v=>v>0&&v<=at).length+" marked after "+at+" rounds"}
		style={{gridTemplateColumns:"repeat("+n+",1fr)"}}>
		{s.board.map((v,i)=>{
			const marked=s.layers[i]>0 && s.layers[i]<=at, focus=i===last;
			return <div key={i} data-marked={marked||undefined} data-step={at>0&&s.layers[i]===at||undefined}
				data-current={focus||undefined} data-missed={truth&&!marked&&safe.has(i)||undefined}
				title={coordinate(i,n)+(v?" · "+(v>0?"Black":"White")+(marked?" · marked in round "+s.layers[i]:""):" · empty")}>
				{v!==0 && <i data-colour={v>0?"B":"W"} />}
			</div>;
		})}
	</div>;
}
export function Inference({short=false}:{short?:boolean}) {
	const [index,select]=useState(largest), [at,go]=useState(short?1:0), [truth,check]=useState(false);
	const s=samples[index], n=s.n, marked=s.layers.filter(v=>v>0 && v<=at).length;
	return <div className="z-play">
		<ScaleBoard index={index} at={at} truth={truth} />
		<div className="z-panel">
			{!short && <label className="z-field">Choose an archived position
				<select value={index} onChange={e=>{select(+e.target.value);go(0);check(false);}}>
					{samples.map((v,i)=><option key={i} value={i}>{v.n} × {v.n} · {v.biased?"Edge-biased":"Random"} · {v.path.length} rounds</option>)}
				</select>
			</label>}
			<p className="z-record" aria-live="polite">{marked} marked{at>0 && " · "+s.layers.filter(d=>d===at).length+" new"}</p>
			<p>Each round starts from what was known at the end of the last. The pieces stay still. Gold shows new conclusions, green shows earlier ones.</p>
			{at>0 && <p>The ring follows one chain. <b>{coordinate(s.path[at-1],n)}</b>{at>1 && s.single[at-2]?" depends on "+coordinate(s.path[at-2],n):" is marked"} in this round.</p>}
			<Timeline key={index} at={at} max={s.path.length} go={go} what="Round" auto />
			{at===s.path.length && <p>The next pass adds nothing. Zero found {marked} of {s.permanent.length} permanent discs here. Every prediction held through every legal ending.</p>}
			<label className="z-check"><input type="checkbox" checked={truth} onChange={e=>check(e.target.checked)}/>Compare with all legal endings</label>
			{truth && <p className="z-note">Blue marks the {s.permanent.length-marked} permanent discs still missing. An independent verifier checked this position down to the end. Its answers stayed outside learning.</p>}
			{short ? <p className="z-note"><Link href="/zero/othello/inference">Explore all twelve positions</Link></p> :
			<Evidence name="inference" detail="A separate interpreter ran a table acquired on 8×8 boards. These four-empty examples were selected for depth. The live game is always 8×8." />}
		</div>
	</div>;
}
