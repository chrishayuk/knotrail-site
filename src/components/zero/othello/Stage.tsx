"use client";
import { useEffect, useRef, useState } from "react";
import frames from "@/data/zero/othello-replays.json";
import node from "../../../../public/othello/v1/data/node305.json";
import decisions from "../../../../public/othello/v1/data/decision.json";
import samples from "../../../../public/othello/v1/data/interaction.json";
import address from "../../../../public/othello/v1/data/address.json";
import scale from "../../../../public/othello/v1/data/inference.json";
import { cell,interactionBoard,rawBoard } from "@/lib/zero/othello/records";
import { THOUGHTS } from "@/lib/zero/othello/thought";
import { DiscBoard } from "./Board";
import { largest,ScaleBoard } from "./Inference";
import { marks,last } from "./Discovery";

type Scene = {
	title:string; reveal:string; board?:string; highlight?:number; focus?:number; evidence?:number[]; hints?:number[]; scale?:number;
};
const s = scale[largest], row=node.rows[0], witness=samples.find(r=>r.fit===4)!, branch=address.random.help;
const sets:Record<string,Scene[]> = {
	discovery:[
		{title:"Which disc would you keep?",board:frames.opening[14],reveal:"Watch A1, in the top left. White has just taken it.",focus:0},
		{title:"Eighteen turns later",board:last,reveal:"A1 is still white. That is one example. Could the learner find a pattern?",focus:0},
		{title:"What never changes?",board:last,evidence:marks[0],reveal:"All three training histories picked the corners. Zero observed 1,466 fresh cases with no change of colour."},
		...marks.slice(1).map((m,i)=>({title:"What follows?",board:last,evidence:marks.slice(0,i+2).flat(),reveal:"Another round of the learned test marked "+m.length+" more "+(m.length===1?"disc.":"discs.")})),
		{title:"Would any repetition do?",board:frames.blind[0],focus:54,evidence:[54],reveal:"A simpler rule, repeated blindly, marked G7. Would you trust it?"},
		{title:"Thirteen turns later",board:frames.blind.at(-1),focus:54,reveal:"G7 flipped. A single legal reply sequence disproves permanence."},
		{title:"Can it go further?",scale:0,reveal:"A later graph learned a richer test on 8×8 boards. This board is 32×32."},
		{title:"The same board",scale:s.path.length,reveal:"Forty rounds added marks. The learner acquired the relationships. We supplied repetition."},
	],
	inference:Array.from({length:s.path.length+1},(_,k)=>({
		title:k?"Round "+k:"How far can it go?",scale:k,
		reveal:k===s.path.length?"The next pass adds nothing. Every marked disc survived every legal ending here.":k?
			s.layers.filter(m=>m>0&&m<=k).length+" discs marked. Watch the white ring move along one chain.":"One table learned on 8×8. No more training. No moves played.",
	})),
	inside:[
		{title:"Where would Zero play?",board:THOUGHTS[0].board,highlight:THOUGHTS[0].with,reveal:"A7. With perfect play from there, it wins."},
		{title:"Take one thought out",board:THOUGHTS[0].board,highlight:THOUGHTS[0].without,reveal:"Now it plays B5, and the win has gone."},
		{title:"Another board",board:THOUGHTS[1].board,highlight:THOUGHTS[1].with,reveal:"With the thought back in, Zero plays A2. This time, it loses."},
		{title:"Take the same thought out",board:THOUGHTS[1].board,highlight:THOUGHTS[1].without,reveal:"Now it takes the corner, H8, and wins."},
		{title:"Would you trust this prediction?",board:rawBoard(String(row.states[0][0])),focus:row.cell,evidence:row.left.at(-1),reveal:"Zero marked G2 as permanent. Let’s put that to the test."},
		{title:"Two legal moves",board:rawBoard(String(row.states.at(-1)![0])),focus:row.cell,reveal:"H7, then F1. G2 changed colour."},
		{title:"Swap one rule",board:rawBoard(String(row.states[0][0])),focus:row.cell,evidence:row.right.at(-1),reveal:"A rule that Zero rejected removes ten false predictions. It costs six true ones."},
		{title:"Put it back",board:rawBoard(String(row.states[0][0])),focus:row.cell,evidence:row.left.at(-1),reveal:"The original predictions return on all 1,024 positions."},
		...decisions.map(d=>({title:d.direction==="help"?"Remove one adjustment":"The same adjustment",board:rawBoard(d.roots[0].board),highlight:d.intervention[0],reveal:d.direction==="help"?"Take it out here, and Black loses a guaranteed win.":"Take it out here, and Black gets a guaranteed win back."})),
		{title:"Three choices",board:interactionBoard(witness,0),hints:witness.pair,reveal:"A new computation changes the score here. Could the old ones have done the same?"},
		{title:"Change just one",board:interactionBoard(witness,1),hints:witness.pair,reveal:"On these eight legal boards, no weights on the original 1,056 computations can match the new one."},
		{title:"Where should Zero look?",board:rawBoard(branch.board.join("")),focus:cell(branch.observed),highlight:cell(branch.choice),reveal:"The outlined square is an acquired address. The gold move leaves a winning opportunity."},
		{title:"Can White finish?",board:frames.lost.boards[2],hints:[56,57],reveal:"Game 6077. A7, then B7. Only two moves remain available."},
		{title:"The original choice",board:frames.lost.boards.at(-1),reveal:"White chose A8 and lost 31 to 33."},
		{title:"The other choice",board:frames.won.boards.at(-1),reveal:"B8 forced Black to pass. White took A8 and won 39 to 25."},
	],
};

export function Stage({series}:{series:"inside"|"discovery"|"inference"}){
	const list=sets[series], [index,move]=useState(0), [told,reveal]=useState(false), [help,keys]=useState(true), ref=useRef<HTMLDivElement>(null);
	const scene=list[index], manual=series==="inference";
	function go(i:number){ if(i<0||i>=list.length)return;move(i);reveal(false); }
	function next(){ if(!told&&!manual)reveal(true);else go(index+1); }
	function previous(){ if(told&&!manual)reveal(false);else go(index-1); }
	function full(){ if(document.fullscreenElement)void document.exitFullscreen();else ref.current?.requestFullscreen?.().catch(()=>{}); }
	useEffect(()=>{
		function press(e:KeyboardEvent){
			if(e.metaKey||e.altKey||e.ctrlKey||e.repeat)return;
			const keysByCode:Record<string,()=>void>={
				arrowright:next,arrowleft:previous,f:full,h:()=>keys(!help),r:()=>go(0),c:()=>reveal(!told),
				...(e.target instanceof HTMLButtonElement?{}:{" ":next}),
			};
			const action=keysByCode[e.key.toLowerCase()];
			if(action){e.preventDefault();action();}
		}
		addEventListener("keydown",press);return()=>removeEventListener("keydown",press);
	});
	return <div className="z-theatre ot-show" ref={ref}>
		<div className="z-screen">
			<div className="z-picture">
				{scene.scale!=null ? <ScaleBoard index={largest} at={manual||told?scene.scale:0}/> :
					<DiscBoard board={scene.board!} hints legal={scene.hints} focus={scene.focus}
						permanent={told?scene.evidence:undefined} best={told?scene.highlight:undefined}/>}
			</div>
			<div className="z-words" aria-live="polite"><h1>{scene.title}</h1>
				{told && <p className="z-lede">{scene.reveal}</p>}
			</div>
		</div>
		{help && <div className="z-keys">
			<button onClick={previous}><kbd>←</kbd> Back</button><button onClick={next}><kbd>→</kbd> Next</button>
			<button onClick={()=>reveal(!told)}><kbd>C</kbd> {told?"Conceal":"Reveal"}</button>
			<button onClick={()=>go(0)}><kbd>R</kbd> Reset</button><button onClick={full}><kbd>F</kbd> Full screen</button>
			<button onClick={()=>keys(false)}><kbd>H</kbd> Hide keys</button>
		</div>}
	</div>;
}
