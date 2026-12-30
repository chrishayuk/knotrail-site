"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { More } from "../More";

export function Timeline({at,max,go,what="Step",auto=false}:{at:number;max:number;go:(v:number)=>void;what?:string;auto?:boolean}) {
	const [running,start]=useState(false);
	function choose(i:number){start(false);go(i);}
	useEffect(()=>{
		if(!running) return;
		if(at===max){start(false);return;}
		const timer=setTimeout(()=>go(at+1),600);
		return ()=>clearTimeout(timer);
	},[at,max,running,go]);
	return <div className="ot-timeline">
		<label>{what} {at} / {max}<input type="range" min={0} max={max} value={at} onChange={e=>choose(+e.target.value)} /></label>
		<div className="z-row">
			<button className="z-button" disabled={!at} onClick={()=>choose(0)}>Reset</button>
			<button className="z-button" disabled={!at} onClick={()=>choose(at-1)}>Back</button>
			<button className="z-button" disabled={at===max} onClick={()=>choose(at+1)}>Next</button>
			{auto && <button className="z-button" onClick={()=>{if(at===max)go(0);start(!running);}}>{running?"Pause":"Play"}</button>}
		</div>
	</div>;
}

export function Evidence({name,detail}:{name:string;detail?:string}) {
	return <More title="Inspect this record">
		{detail && <p>{detail}</p>}
		<p>These controls replay the experiment. The <Link href="/zero/othello">playable models</Link> evaluate new positions live.</p>
		<div className="z-row">
			<a href={"/othello/v1/data/"+name+".json"} download>Download observations</a>
			{name!=="persistence" && <a href={"/othello/v1/exhibits/"+name+".html"}>Open original exhibit</a>}
		</div>
	</More>;
}

const filming = { discovery:"/zero/othello/discovery/present",inside:"/zero/othello/inside/present",inference:"/zero/othello/inference/present" };
export function Present({page}:{page:keyof typeof filming}) {
	return <div className="z-row">
		{page!=="inside" && <span className="z-ordinal">Recorded experiment</span>}
		<Link prefetch={false} className="z-button" href={filming[page]}>Show it full screen, step by step</Link>
	</div>;
}

export function Tabs({items,at,go}:{items:string[];at:number;go:(v:number)=>void}) {
	return <div className="z-tabs ot-tabs">{items.map((text,i)=>
		<button key={text} aria-pressed={at===i} onClick={()=>go(i)}>{text}</button>
	)}</div>;
}
