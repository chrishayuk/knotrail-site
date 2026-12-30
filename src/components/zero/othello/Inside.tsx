"use client";
import { useState } from "react";
import node from "../../../../public/othello/v1/data/node305.json";
import decisions from "../../../../public/othello/v1/data/decision.json";
import samples from "../../../../public/othello/v1/data/interaction.json";
import game from "../../../../public/othello/v1/data/game6077.json";
import addresses from "../../../../public/othello/v1/data/address.json";
import frames from "@/data/zero/othello-replays.json";
import { square } from "@/lib/zero/othello/channel";
import { cell, interactionBoard, rawBoard } from "@/lib/zero/othello/records";
import { DiscBoard } from "./Board";
import { Evidence, Tabs, Timeline } from "./Studies";
import { Thought } from "./Thought";

function Replace(){
	const [i,pick]=useState(0), [mode,set]=useState<"original"|"amended"|"restored">("original"), [at,go]=useState(0);
	const row=node.rows[i], changed=mode==="amended", marks=(changed?row.right:row.left).at(-1)!;
	return <div className="z-play">
		<div className="ot-table">
			<DiscBoard board={rawBoard(row.states[at][0] as string)} permanent={at?[]:marks} focus={row.cell} />
			<p className="z-note">The outline follows {row.square}. Rings show the original position’s predicted permanent discs.</p>
			{row.line.length>0 && <Timeline at={at} max={row.line.length} go={go} what="Reply"/>}
		</div>
		<div className="z-panel">
			<h2>Change one rule</h2>
			<p>Node 305 recognises two marked neighbours of the same colour. What happens if we replace it with an alternative Zero rejected?</p>
			<label className="z-field">Challenge position<select value={i} onChange={e=>{pick(+e.target.value);go(0);set("original");}}>
				{node.rows.map((v,k)=><option key={k} value={k}>{k+1} · {v.square} · {v.family?"Edge":"Uniform"} {v.id}</option>)}
			</select></label>
			<p className="z-record">{row.square} · {marks.includes(row.cell)?"marked":"unmarked"}</p>
			<p>{changed?"Alternative 1 checks a diagonal and a straight neighbour at 135° to each other.":"The acquired rule checks two straight neighbours at right angles."}</p>
			<div className="z-row"><button className="z-button z-primary" onClick={()=>{go(0);set(changed?"restored":"amended");}}>{changed?"Undo substitution":"Replace node 305"}</button></div>
			<p>{row.good?"This disc survives every legal continuation. Removing its mark loses a correct prediction.":
				at===row.line.length?"The disc has changed colour, disproving the original prediction.":"Use Next below the board to follow "+row.line.join(", ")+". Can that disc change hands?"}</p>
			{mode!=="original" && <p className="ot-read">{changed?"Across 1,024 boards the change withdrew 10 false claims and 6 true ones. Both later nodes kept their definitions.":"Restored. The undo reproduced all 1,024 original prediction masks."}</p>}
			<Evidence name="node305" detail="Single-snapshot history 0, sixth rule of eight. The later programme with zero refutations on 17,408 positions is a different revision." />
		</div>
	</div>;
}
type Proof={board:string;side:number;result:number;children?:Record<string,Proof>};
function Consequences(){
	const [i,pick]=useState(0), [off,toggle]=useState(0), [path,go]=useState<string[]>([]);
	const sample=decisions[i], root=sample.roots[off] as unknown as Proof;
	const here=path.reduce((node,m)=>node.children![m],root), moves=Object.keys(here.children??{});
	const own=here.side===root.side;
	return <div className="z-play">
		<div className="ot-table">
			<DiscBoard board={rawBoard(here.board)} permanent={path.length?[]:sample.marked}
				hints legal={moves.filter(s=>s.length===2).map(cell)} best={own && moves[0]?.length===2?cell(moves[0]):undefined}
				play={m=>go([...path,square(m)])} />
			<p className="z-note">{path.join(" · ")||"The gold dot is Zero’s move. Small dots are available replies."}</p>
		</div>
		<div className="z-panel">
			<h2>One rule, two consequences</h2>
			<p>Computation 1044 changes which move leads. Take it away on both boards. Which win have you saved?</p>
			<div className="z-row"/>
			<Tabs at={i} go={n=>{pick(n);go([]);}} items={["Board 263","Board 397"]}/>
			<Tabs at={off} go={n=>{toggle(n);go([]);}} items={["With 1044","Without 1044"]}/>
			<p className="z-record">{here.result>0?"Zero can force a win":here.result<0?"A defence beats Zero":"Best defence draws"}</p>
			<p>{moves.length===0?"Game over.":own?"Black follows the frozen policy.":"Play any reply for White."}</p>
			<div className="z-row">
				{moves.map(m=><button key={m} className="z-button z-primary" onClick={()=>go([...path,m])}>{m}</button>)}
				<button className="z-button" disabled={!path.length} onClick={()=>go(path.slice(0,-1))}>Back</button>
				<button className="z-button" onClick={()=>go([])}>Reset</button>
			</div>
			<Evidence name="decision" detail="Black’s decisions are fixed. Every legal White defence is represented. These positions were selected for the different effects of one substitution. The original exhibit also folds the rule into its parent."/>
		</div>
	</div>;
}
function Choices(){
	const [mask,choose]=useState(0), s=samples.find(row=>row.fit===4)!;
	const adjustment=s.termValues[mask]*s.termWeight;
	return <div className="z-play">
		<div className="ot-table"><DiscBoard board={interactionBoard(s,mask)} legal={s.pair} hints permanent={s.states[mask].flatMap((v,k)=>v>2?[k]:[])}/>
			<p className="z-note">White could play {square(s.pair[0])} or {square(s.pair[1])} on every board. The rings are predictions made by this earlier graph.</p>
		</div>
		<div className="z-panel">
			<h2>Three choices. Eight legal boards.</h2>
			<p>Choose three consecutive moves from a game. Can a new computation tell all three decisions apart?</p>
			<div className="z-row">{[0,1,2].map(k=><div key={k}>
				<p className="z-note">{k+1} · {k===1?"White":"Black"}</p>
				<Tabs items={s.options.slice(2*k,2*k+2).map(square)} at={(mask>>k)&1} go={v=>choose((mask&~(1<<k))|(v<<k))}/>
			</div>)}</div>
			<p className="z-ordinal">{s.chain.join(" → ")}</p>
			<p className="z-record">{(adjustment/1e6).toFixed(6)}</p>
			<p>Contribution of term {s.term} to the F1 minus C1 score. Try changing any one move.</p>
			<details className="z-more"><summary>Why reweighting fails here</summary><div>
				<p>Every observed square on these boards depends on at most one choice. Each old term looks at one or two squares, so it ignores at least one choice. Add its scores on boards with an even number of second choices and subtract the odd ones. Each term cancels in pairs, whatever its weight.</p>
				<p>The new adjustment sums to {s.margin/1e6}. That proves a difference in scores on reachable positions. It leaves open whether the move changes, or the player gets stronger.</p>
			</div></details>
			<Evidence name="interaction" detail="The original exhibit lets you test all five witnesses and each alternating sum. The search found no witness for the sixth fit." />
		</div>
	</div>;
}

function Turn(){
	const [at,go]=useState(2), [correct,change]=useState(0), line=correct?frames.won:frames.lost;
	const [removed,disable]=useState<string[]>([]);
	const scores=game.scores.filter(v=>v.history==="1" && v.stage==="1"), terms=game.terms.filter(t=>t.history==="1"&&t.source==="base"&&["22","23"].includes(t.index));
	const margin=Number(scores[0].parent)-Number(scores[1].parent)-terms.filter(t=>removed.includes(t.index)).reduce((n,t)=>n+Number(t.margin),0);
	return <div className="z-play">
		<div className="ot-table">
			<DiscBoard board={line.boards[at]} before={line.boards[at-1]} animate best={line.moves[at]!==64?line.moves[at]:undefined} last={line.moves[at-1]}/>
			<p>{line.moves.slice(0,at).map(square).join(" · ")||"White to move"}{line.moves[at]===64 && " · Black must pass"}</p>
			<Timeline at={at} max={line.moves.length} go={go} what="Turn"/>
		</div>
		<div className="z-panel">
			<h2>The win Zero let go</h2>
			<p>Game 6077. White chose A7. Black had just one reply, B7. White was still winning, but it preferred A8. Try both endings.</p>
			<div className="z-row"/>
			<Tabs items={["A8 · original","B8 · alternative"]} at={correct} go={v=>{change(v);go(2);}}/>
			{at===line.moves.length && <p className="z-record">White {line.result.white} · Black {line.result.black}</p>}
			<p>Did White lack the evidence? Remove the influence of these terms at the A8 versus B8 decision.</p>
			<div className="z-row">{terms.map(t=><label className="z-check" key={t.index}><input type="checkbox" checked={removed.includes(t.index)} onChange={e=>disable(e.target.checked?[...removed,t.index]:removed.filter(k=>k!==t.index))}/>Mute {t.index}</label>)}</div>
			<p className="ot-read">{margin>0?"A8":"B8"} leads by {Math.abs(margin).toFixed(5)}. This changes the local score comparison. Choose the line above to see the result.</p>
			<Evidence name="game6077" detail="History 1, the parent policy. The score calculation subtracts recorded contributions. The browser rules engine verified both continuations, including the compulsory pass after B8."/>
		</div>
	</div>;
}

function Address(){
	const [which,example]=useState(0), [mode,set]=useState(0);
	const d=which?addresses.random.harm:addresses.random.help;
	const move=mode?d.frozen_destination_choice:d.choice, dest=mode?d.training_mode:d.observed;
	const outcome=(d.wdl as Record<string,number>)[move], margin=(d.policy_margin as Record<string,number>)[move];
	return <div className="z-play">
		<div className="ot-table">
			<DiscBoard board={rawBoard(d.board.join(""))} focus={cell(dest)} best={cell(move)} />
			<p className="z-note">Outline · where to look. Gold dot · the chosen move.</p>
		</div>
		<div className="z-panel">
			<h2>Where should Zero look?</h2>
			<p>One computation chooses where to run another. Keep the weights fixed. Change just one destination back to its most common address during training.</p>
			<div className="z-row"/>
			<Tabs items={["Position A","Position B"]} at={which} go={example}/>
			<Tabs items={["Learned address","Fixed address"]} at={mode} go={set}/>
			<p className="z-record">Look at {dest} → play {move}</p>
			<p>With perfect continuation, this move {outcome>0?"wins":outcome<0?"loses":"draws"}. The frozen player’s worst margin against every defence here is {margin} discs.</p>
			<Evidence name="address" detail="Two selected examples from the random population. These show contrary effects of changing the address. They cannot establish how often a learned address helps."/>
		</div>
	</div>;
}
const screens=[Thought,Replace,Consequences,Choices,Turn,Address];
export function Inside(){
	const [at,go]=useState(0), Screen=screens[at];
	return <>
		<Tabs items={["Take a thought out","Swap a rule","One change, two results","Three choices","The missed win","Where to look"]} at={at} go={go}/>
		<Screen/>
	</>;
}
