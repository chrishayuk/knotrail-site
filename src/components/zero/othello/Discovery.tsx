"use client";
import { useState } from "react";
import replay from "@/data/zero/othello-replays.json";
import study from "../../../../public/othello/v1/data/persistence.json";
import heat from "../../../../public/othello/v1/data/heatmap.json";
import { square } from "@/lib/zero/othello/channel";
import { DiscBoard } from "./Board";
import { Timeline, Evidence, Tabs } from "./Studies";
import { Inference } from "./Inference";

export const marks = study.trace.additions.map(row=>row.map(s=>s.charCodeAt(0)-65+8*(+s[1]-1)));
export const last = replay.opening.at(-1)!;
function Observe(){
	const [at,go]=useState(14);
	return <div className="z-play">
		<div className="ot-table"><DiscBoard board={replay.opening[at]} before={replay.opening[at-1]} animate focus={0} /></div>
		<div className="z-panel">
			<h2>01 · What never changes?</h2>
			<p>Watch the top left square, A1. White takes it on turn 14. Advance through the same game and look for a disc that changes colour twice.</p>
			<Timeline at={at} max={replay.opening.length-1} go={go} what="Turn" auto />
			<p>Zero saw unfinished boards and later moves. In Connect Four, missing patterns had given it a clue. In Othello that approach failed. Here the clue was which occupied squares kept their colour.</p>
			<Evidence name="persistence" detail="This replay ends at the snapshot used in the chain example. A single trajectory shows what happened. It cannot rule out other continuations."/>
		</div>
	</div>;
}

export function Heat({title="Where would you play?"}:{title?:string}){
	const [stream,pick]=useState(0), [at,go]=useState(1), [atCell,cell]=useState(0);
	const index=stream*13+at, [seed,,,differences]=heat.rows[index], values=differences as number[];
	const number=(n:number)=>n.toFixed(1)+"%", selected=values[atCell];
	return <div className="z-play">
		<div className="ot-table"><div className="ot-heat">
			{values.map((v,i)=><button key={i} aria-label={square(i)+(heat.exposure[i]?" · difference "+v.toFixed(1)+" percentage points":" · never offered")}
				disabled={!heat.exposure[i]} aria-pressed={atCell===i} onClick={()=>cell(i)}
				style={{backgroundColor:"color-mix(in srgb, var(--z-panel), "+(v>0?"#187751":"#a44138")+" "+Math.min(100,Math.abs(v)*4)+"%)"}}>{square(i)}</button>)}
		</div>
		<p className="z-note"><span className="z-won">Green · chosen more often</span> / <span className="z-lost">Red · chosen less often</span>. Relative to uniform choice. Colour saturates at 25 points. The centre four squares never came up.</p></div>
		<div className="z-panel">
			<h2>{title}</h2>
			<p>In a separate experiment, Zero learned to choose moves from its own games. Compare a corner with its neighbours. Try generation zero.</p>
			<label className="z-field">Training history<select value={stream} onChange={e=>pick(+e.target.value)}>
				{[...new Set(heat.rows.map(r=>+r[0]))].map((v,i)=><option key={v} value={i}>Seed {v}</option>)}
			</select></label>
			<Timeline at={at} max={12} go={go} what="Generation" />
			<p className="z-record">{square(atCell)} · {number(selected+heat.base[atCell])}</p>
			<p>Share of {heat.exposure[atCell].toLocaleString("en-GB")} offers taken. Uniform choice would yield {number(heat.base[atCell])}.</p>
			<Evidence name="heatmap" detail={"Seed "+seed+". The same 29,795 decisions from 512 random games across all snapshots. Tied moves split credit. Forced moves were excluded. This measures preferences, not strategic correctness."}/>
		</div>
	</div>;
}

function Chain({blind}:{blind:boolean}) {
	const [at,go]=useState(blind?0:2), row=study.counterexample;
	return <div className="z-play">
		<div className="ot-table">
			{blind ? <DiscBoard board={replay.blind[at]} animate before={replay.blind[at-1]} focus={row.square} permanent={at===0?row.blind:[]}/>:
				<DiscBoard board={last} permanent={marks.slice(0,at).flat()} support={marks[at-1]} />}
		</div>
		<div className="z-panel">
			{blind ? <>
				<h2>04 · A convincing mistake</h2>
				<p>A simple rule marked neighbours that matched an already marked disc. It had worked once. Repeating it blindly marked G7, outlined on this board. Could that disc ever flip?</p>
				<Timeline at={at} max={replay.blind.length-1} go={go} what="Turn after snapshot" auto />
				{at===replay.blind.length-1 && <p className="z-lost">G7 flips to black. One legal continuation disproves the prediction.</p>}
				<p>The next relationship also checked the board boundary. Repeating that learned test gave a different result. It held back on G7.</p>
			</> : <>
				<h2>03 · One discovery leads to another</h2>
				<p>Three training histories independently picked the four corners. They held their colour in 1,466 fresh observations. What can already marked squares tell us about their neighbours?</p>
				<Timeline at={at} max={marks.length} go={go} what="Round" auto />
				<p className="z-record">{at?"New · "+study.trace.additions[at-1].join(" and "):"No marks yet"}</p>
				<p>The blue squares were just added. At this stage the learned test uses both a previously marked neighbour of the same colour and the board boundary. The board stays fixed throughout.</p>
			</>}
			<Evidence name="persistence" detail="Rust supplied the spatial tests and the option to repeat. Zero learned the useful relationships. The initial seed and the later repeated test are different steps." />
		</div>
	</div>;
}
const labels=["What never changes","The corners","One leads to another","A convincing mistake","A bigger world"];
export function Discovery(){
	const [at,go]=useState(0);
	return <>
		<Tabs items={labels.map((s,i)=>(i+1)+" · "+s)} at={at} go={go}/>
		{at===0?<Observe/>:at===1?<Heat title="02 · Where would you play?"/>:at===2?<Chain key="build" blind={false}/>:at===3?<Chain key="test" blind/>:<>
			<h2>05 · A much bigger world</h2>
			<p>The graph later acquired a richer test from examples of discs changing ownership. Another interpreter applied those same learned rows to a 32×32 board. Only four squares remain empty.</p>
			<Inference short />
		</>}
		<div className="z-row z-onward"><button className="z-button" onClick={()=>go(Math.max(0,at-1))} disabled={!at}>Previous chapter</button>
			<button className="z-button z-primary" onClick={()=>go((at+1)%labels.length)}>{at===4?"Start again":"Next · "+labels[at+1]}</button>
		</div>
	</>;
}
