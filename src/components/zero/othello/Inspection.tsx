"use client";
import { useState } from "react";
import { name, square, type Snapshot, type PlayerId } from "@/lib/zero/othello/channel";
const fmt = (v:number) => v.toFixed(4);
type Props = {
	data:Snapshot; player:PlayerId; label:string; lens:boolean; actual?:number; chosen?:number; choose:(cell:number)=>void;
	without:boolean; disable:(v:boolean)=>void; mute:(term?:number)=>void; term?:number;
};

export function Inspection({data,player,label,lens,actual,chosen,choose,without,disable,mute,term}:Props) {
	const a = data.answer!, marks = a.inference, j = a.judgement;
	const [candidate,view] = useState(a.move);
	const trace=marks?.links.find(l=>l.cell===chosen)?.requires, round=marks?.rounds.findIndex(group=>group.includes(chosen??-1));
	const scored=a.candidates.some(c=>c.score!=null), searched=a.simulations>0, hasMean=a.candidates.some(c=>c.mean!=null);
	const part=a.candidates.find(c=>c.move===candidate);
	return <section className="z-panel ot-eye">
		<p className="z-ordinal">{name(data.position.turn)} · {lens?"If played by ":""}{label}</p>
		<h2>{a.move!=null?"Choice "+square(a.move):"No move"}{actual!=null && " · played "+square(actual)}</h2>
		{marks && <>
			<p>{marks.permanent.length ? "Amber rings mark "+marks.permanent.length+" predictions across "+marks.rounds.length+" rounds." : "No discs marked yet."} Select a disc to inspect it.</p>
			{chosen!==undefined && <div className="ot-read">
				<b>{square(chosen)}</b> {round!=null && round>=0 ? <>marked in round {round+1}.
				{trace?.length ? <> Depends on {trace.map(i=><button key={i} className="ot-chip" onClick={()=>choose(i)}>{square(i)}</button>)}</> : " No individual earlier dependency recorded."}</> : <>is unmarked. Its future is unresolved.</>}
			</div>}
		</>}
		{j && <p className="z-note">The local comparison scored {fmt(j.score)}. Above {fmt(j.cut)} it switches from {square(j.first)} to {square(j.second)}.{searched?" Search can change the final choice.":""}</p>}
		{j && <details><summary>What favoured switching?</summary><p className="z-note">Positive contributions count towards switching. The starting score was {fmt(j.base)}.</p>
				{j.contributions.map((t,i)=><div className="ot-term" key={i}><span>Term {t.term}</span><span>{t.value.toFixed(6)}</span></div>)}
		</details>}
		{a.votes && <p>Three votes · {a.votes.map(square).join(" / ")}</p>}
		{searched && <p>{a.simulations.toLocaleString("en-GB")} simulations{a.proposal!=null?" · preliminary choice "+square(a.proposal):""}</p>}
		{(scored || searched) && <details open>
			<summary>Compare legal moves</summary>
			<table><thead><tr><th>Move</th>{scored && <th>{a.votes?"Votes":"Score"}</th>}{searched && <th>Visits</th>}{hasMean && <th>Mean</th>}</tr></thead>
				<tbody>{a.candidates.map(c=><tr key={c.move} data-picked={c.move===a.move||undefined}><th>{c.contributions?
					<button className="ot-chip" aria-pressed={candidate===c.move} onClick={()=>view(c.move)}>{square(c.move)}</button>:square(c.move)}</th>
					{scored && <td>{c.score==null?"Unscored":a.votes?c.score:fmt(c.score)}</td>}
					{searched && <td>{c.visits??0}</td>}
					{hasMean && <td>{c.mean==null?"Unvisited":fmt(c.mean)}</td>}
				</tr>)}</tbody></table>
			<p className="z-note">The chosen move is amber.{scored && !a.votes?" Scores are preferences before any final comparison or search.":""}{searched?" Mean is a simulation result, not a win probability.":""}</p>
		</details>}
		{part?.contributions && <details>
			<summary>Contributions to {square(part.move)}</summary>
			{part.base!=null && <p>Starting score {fmt(part.base)}</p>}
			{part.contributions.map(t=><div className="ot-term" key={t.term}><span>{t.parent? t.parent+" → ":""}{t.term}</span>
				<span>{t.value.toFixed(6)}</span>{player==="graph" && <button className="ot-chip" aria-pressed={term===t.term} onClick={()=>mute(term===t.term?undefined:t.term)}>{term===t.term?"Restore":"Mute"}</button>}</div>)}
			{!part.contributions.length && "No contributions recorded."}
		</details>}
		{marks && <label className="z-check"><input type="checkbox" checked={without} onChange={e=>disable(e.target.checked)}/>Compare without persistence</label>}
		{data.changed && <div className="ot-read" aria-live="polite"><b>{without?"No persistence":"Muted "+term}</b>
			<p>{a.move!=null && data.changed.move!=null && square(a.move)+" → "+square(data.changed.move)}. {a.move===data.changed.move?"The same move survives.":"The choice changes."}</p>
			<p className="z-note">This private comparison leaves the game unchanged.</p>
			{term!=null && <button className="ot-chip" onClick={()=>mute()}>Restore {term}</button>}
		</div>}
	</section>;
}
