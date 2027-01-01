"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { asks, name, result, square, takeBack, type Player, type Seat, type Snapshot, type Turn } from "@/lib/zero/othello/channel";
import { GROUPS, named } from "@/data/zero/othello-players";
import { More } from "../More";
import { DiscBoard } from "./Board";
import { Inspection } from "./Inspection";

function Controls({label,seat,players,onEdit}:{label:string;seat:Seat;players:Player[];onEdit:(s:Seat)=>void}) {
	const chosen = players.find(p=>p.id===seat.player);
	return <div>
		<label className="z-field">{label}
			<select value={seat.player} onChange={e=>onEdit({...seat,player:e.target.value as Seat["player"]})}>
				{GROUPS.map(g=><optgroup key={g.title} label={g.title}>{g.players.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>)}
			</select>
			<small>{named(seat.player).text}</small>
		</label>
		{chosen?.search && <label className="z-field">{label} simulations per move
			<select value={seat.simulations} onChange={e=>onEdit({...seat,simulations:Number(e.target.value)})}>
				{[1,10,30,100,300,1000,3000,10000].map(n=><option key={n} value={n}>{n.toLocaleString("en-GB")}</option>)}
			</select>
		</label>}
	</div>;
}

const defaults = {B:{player:"value",simulations:100}, W:{player:"uct",simulations:100}} as const;
export function Match({arena=false}:{arena?:boolean}) {
	const [human,setHuman] = useState<Turn>("B"), [opponent,setOpponent] = useState<Seat>({player:"persistence",simulations:100});
	const [seats,setSeats] = useState<Record<Turn,Seat>>(defaults);
	const [path,setPath] = useState<number[]>([]), [at,setAt] = useState(0), [review,setReview] = useState(false);
	const [running,setRunning] = useState(false), [pace,setPace] = useState(825), [hints,setHints] = useState(true);
	const [show,setShow] = useState(false), [chosen,setChosen] = useState<number>(), [without,setWithout] = useState(false), [term,setTerm] = useState<number>();
	const [frame,setFrame] = useState<Snapshot & { key:string }>(), [error,setError] = useState("");
	const worker = useRef<Worker|null>(null), revision = useRef(0);
	const side = at % 2 ? "W" : "B", mine=!arena && human===side;
	const seat = arena?seats[side]:opponent;
	const request=JSON.stringify({path:path.slice(0,at),options:asks(seat),without:show && without,term:show ? term : undefined});
	useEffect(()=>{
		const w = new Worker("/othello/match.js",{type:"module"});
		worker.current=w;
		w.onerror=()=>setError("The worker could not load. Reload this page to retry.");
		return ()=>{worker.current=null;w.terminate();};
	},[]);
	useEffect(()=>{
		const w=worker.current!, id=++revision.current;
		w.onmessage=({data})=>{
			if(data.id!==id) return;
			if(data.error) setError(data.error);
			else { setFrame({...data,key:request}); setError(""); }
		};
		w.postMessage({id,...JSON.parse(request)});
	},[request]);
	const ready = frame?.key===request, state=frame?.state, end=!!state?.terminal, pass=!!state?.pass;
	const automatic = review?running:arena?running:!mine;
	function jump(i:number) {
		setReview(true); setRunning(false); setAt(i); setTerm(undefined);setWithout(false);setChosen(undefined);
	}
	function reset() {
		setPath([]); setAt(0); setRunning(false); setReview(false); setChosen(undefined);setTerm(undefined); setWithout(false);
	}
	function step(move?:number) {
		if(!ready || end) return;
		if(review){setAt(at+1);if(at+1===path.length)setRunning(false);}
		else {
			const m=move??(pass?64:frame?.answer?.move);
			if(m==null)return;
			setPath([...path.slice(0,at),m]);setAt(at+1);
		}
		setTerm(undefined); setWithout(false); setChosen(undefined);
	}
	useEffect(()=>{
		if(!ready || !automatic || end || error || review && at===path.length)return;
		const timer=window.setTimeout(()=>step(),pass?Math.max(pace,1200):arena || review?pace:570);
		return ()=>clearTimeout(timer);
	},[ready,automatic,end,pass,pace,at,review,path,request,arena,error]);
	useEffect(()=>{
		if(ready && end)setRunning(false);
	},[end,ready]);
	const nameOf = (turn:Turn)=> !arena && human===turn?"You":named((arena?seats[turn]:opponent).player).name;
	const toggle = (b:boolean)=>{setShow(b);setChosen(undefined);setTerm(undefined);setWithout(false);};
	const turn = mine?"Your turn":nameOf(side);
	const status = end && state ? result(state) : pass ? name(side)+" must pass" : review ? name(side)+" to play" : turn;
	if(error)return <p className="z-alert" role="alert">{error}</p>;
	if(!frame || !state)return <p role="status" className="ot-loading">Loading the local players…</p>;
	const ans=frame.answer, details=show || review;
	return <>
		<div className="z-play ot-match">
			<div className="ot-table">
				<div className="ot-score">{(["B","W"] as const).map(col=><div key={col} data-turn={!end && side===col||undefined}>
					<i data-colour={col}/><span>{nameOf(col)}</span><b>{col==="B"?state.black:state.white}</b>
				</div>)}</div>
				<DiscBoard board={frame.position.board} before={frame.before?.board} animate={pace>=450 && !review}
					legal={state.legal} hints={hints} last={path[frame.position.ply-1]} focus={chosen}
					play={ready && mine && !review && !pass && !end?step:undefined}
					select={details && ans?.inference?setChosen:undefined}
					permanent={details?ans?.inference?.permanent:undefined}
					support={details?ans?.inference?.links.find(l=>l.cell===chosen)?.requires:undefined}
					best={details && ans?.move!=null?ans.move:undefined}/>
				<div className="ot-update" aria-live="polite">
					<strong>{!ready?"Thinking…":status}</strong>
					<span>{review?"Review "+at+" / "+path.length:at?"Turn "+at:""}{at>0?" · "+name(side==="B"?"W":"B")+" "+square(path[at-1]):""}</span>
				</div>
				{pass && <p>No legal square for {name(side)}. The other colour moves again.</p>}
				{!review && mine && pass && ready && <button className="z-button z-primary" onClick={()=>step()}>Pass</button>}
				{end && <p>Neither colour has a legal move. The final count is {state.black} black and {state.white} white.</p>}
				{arena && !review && <div className="z-row">
					<button className="z-button z-primary" disabled={end} onClick={()=>setRunning(!running)}>{running?"Pause":"Play"}</button>
					<button className="z-button" disabled={running||!ready||end} onClick={()=>step()}>Step</button>
					<label className="ot-speed">Speed <select value={pace} onChange={e=>setPace(Number(e.target.value))}><option value="1500">Slow</option><option value="825">Normal</option><option value="470">Fast</option><option value="75">Sprint</option></select></label>
				</div>}
				{!review && <div className="z-row">
					<button className="z-button" disabled={!ready || at<=(arena||human==="B"?0:1)} onClick={()=>{const p=takeBack(at,arena?undefined:human);setRunning(false);setAt(p);setPath(path.slice(0,p));setChosen(undefined);setTerm(undefined);setWithout(false);}}>Undo</button>
					<button className="z-button" onClick={reset}>Restart</button>
					<button className={end?"z-button z-primary":"z-button"} disabled={!at} onClick={()=>jump(end?at-1:at)}>Review moves</button>
				</div>}
				{review && <>
					<label className="z-field">Move {at} of {path.length}
						<input type="range" min={0} max={path.length} value={at} onChange={e=>jump(Number(e.target.value))}/>
					</label>
					<div className="z-row">
						<button className="z-button" onClick={()=>jump(at-1)} disabled={!at}>Back</button>
						<button className="z-button" onClick={()=>jump(at+1)} disabled={at===path.length}>Next</button>
						<button className="z-button" onClick={()=>{if(at===path.length)setAt(0);setRunning(!running);}}>{running?"Pause":"Replay"}</button>
						<button className="z-button z-primary" onClick={()=>{jump(path.length);setReview(false);}}>Exit review</button>
					</div>
				</>}
			</div>
			<div className="z-side">
				{!review && <section className="z-panel ot-config">
					{arena ? <>
						<div className="ot-update"><h2>Players</h2>
							<button className="z-button" onClick={()=>{reset();setSeats({B:seats.W,W:seats.B});}}>Swap colours</button></div>
						{(["B","W"] as const).map(col=><Controls key={col} players={frame.players} label={name(col)} seat={seats[col]} onEdit={v=>{setSeats({...seats,[col]:v});reset();}}/>)}
						<p className="z-note">Changing a player starts a new match. The same number of simulations is not the same amount of time.</p>
					</> : <>
						<h2>Choose your colour</h2>
						<div className="z-tabs">{(["B","W"] as const).map(col=><button key={col} aria-pressed={col===human} onClick={()=>{if(col!==human){setHuman(col);reset();}}}>{name(col)}{col==="B"?" · first":""}</button>)}</div>
						<Controls players={frame.players} label="Opponent" seat={opponent} onEdit={s=>{reset();setOpponent(s);}}/>
						<p className="z-note">Changing colour, player or budget restarts the game.</p>
					</>}
					<label className="z-check"><input type="checkbox" checked={hints} onChange={e=>setHints(e.target.checked)}/>Legal squares</label>
					<label className="z-check"><input type="checkbox" checked={show} onChange={e=>toggle(e.target.checked)}/>Show what Zero knows</label>
				</section>}
				{details && ready && ans && <Inspection key={at} data={frame} player={seat.player} label={named(seat.player).name}
					lens={mine} chosen={chosen} choose={setChosen} without={without} term={term}
					disable={d=>{setWithout(d);setTerm(undefined);}} mute={i=>{setTerm(i);setWithout(false);}}
					actual={review?path[at]:undefined} />}
				{review && <section className="z-panel"><h2>Game record</h2><div className="ot-log">{path.map((m,i)=><button key={i} aria-pressed={at===i+1} onClick={()=>jump(i+1)}>{i+1} {square(m)}</button>)}</div></section>}
				{!arena && !review && <More title="How to play">
					<p>Place a disc to trap a straight line of the other colour between two of yours. Every trapped disc flips. The last placement has a dot. Use the arrow keys to move between legal squares and Enter or Space to play.</p>
					<p>Pass only if there is no legal move. The game ends when neither player can place a disc. Most discs wins.</p>
				</More>}
				{!review && <div className="z-row"><Link href={arena?"/zero/othello/leaderboard":"/zero/othello/discovery"}>{arena?"See the measured results":"Why some discs can never flip"}</Link>
					<Link href={arena?"/zero/othello":"/zero/othello/arena"}>{arena?"Play against Zero":"Watch the Arena"}</Link></div>}
			</div>
		</div>
	</>;
}
