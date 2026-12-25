// Replay only. Values, weights, identities and execution witnesses come from Rust.
(() => {
const tour=document.querySelector('#tour');
if(!tour)return;
const {frames,names}=window.knotrailTour;
const find=q=>tour.querySelector(q);
const points=[[82,62],[82,354],[82,208],[368,113],[368,324],[654,209]];
const buttons=frames.map((frame,i)=>{
  const button=document.createElement('button');
  button.textContent=frame.label;
  button.onclick=()=>render(i);
  find('.stages').append(button);
  return button;
});
let selected=5,at=0;
const label=n=>n===null?'Pending':String(n);
function inspect(){
  const frame=frames[at];
  const node=names[selected];
  const inputs=frame.edges.filter(e=>e.owner===selected+1).map(e=>
    e.role==='KEEPS'?'previous '+node: names[e.target-1]+' × '+e.weight+(e.role==='RESERVE'?' (conditional)':''));
  find('.why').textContent=node+' · '+frame.outcomes[selected]+' at tick '+frame.tick+' · Inputs in order: '+inputs.join(', ')+'.';
  tour.querySelectorAll('.station').forEach((b,i)=>b.setAttribute('aria-pressed',selected===i));
}
const nodes=names.map((name,i)=>{
  const button=document.createElement('button');
  button.className='station';
  button.style.left=points[i][0]/7.36+'%';
  button.style.top=points[i][1]/4.16+'%';
  button.onclick=()=>{selected=i;inspect()};
  find('.network').append(button);
  return button;
});
function render(i){
  at=i;
  const f=frames[i];
  const active=['reserve','resume','correct','undo'].includes(f.step);
  const pending=f.step==='fail';
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
  const lines=f.edges.filter(e=>e.role!=='KEEPS');
  find('.lines').innerHTML=lines.map(e=>{
    const [x,y]=points[e.target-1],[u,v]=points[e.owner-1];
    const y1=y+(v-y)*.25,y2=v-(v-y)*.25;
    const spare=e.role==='RESERVE';
    const status=spare?(active?'active':'standby'):f.outcomes[e.owner-1]==='ran'?'ran':'kept';
    const tag=spare&&!active?'Standby':'× '+e.weight;
    return `<g class="${status}"><path d="M${x+68} ${y1}L${u-69} ${y2}"/>
    <path d="M${u-77} ${y2-6}l8 6-8 6"/>
    <text x="${(x+u)/2}" y="${(y+v)/2+5}">${tag}</text></g>`;
  }).join('');
  nodes.forEach((b,j)=>{
    const fail=j===0&&(pending||active);
    const status=fail?'failed':j===2&&active?'active':f.outcomes[j]==='ran'?'ran':'kept';
    const result=fail?'10 ↓':label(f.values[j]);
    b.dataset.status=status;
    b.innerHTML=`<span>${names[j]}</span><strong>${result}</strong><small>${fail?'Low supply':pending?'Waiting':status==='active'?'Active':f.outcomes[j]}</small>`;
  });
  find('.stage-title').textContent=f.label;
  find('.reason').textContent=f.reason;
  find('.equation').textContent=f.formula+(pending?'':' = '+label(f.values[5]));
  find('.runs').textContent=f.ran.length;
  find('.kept-count').textContent=pending?'—':f.values.filter((v,j)=>v!==null&&f.outcomes[j]!=='ran'&&f.outcomes[j]!=='replaced').length;
  find('.record').textContent='Tick '+f.tick+' · '+f.root.slice(0,9);
  find('.work').textContent=f.ran.map(([t,id])=>'t'+t+' '+names[id-1]).join(' · ')||'No operations ran';
  find('.prev').disabled=i===0;
  find('.nextstep').disabled=i===frames.length-1;
  inspect();
}
find('.prev').onclick=()=>render(Math.max(0,at-1));
find('.nextstep').onclick=()=>render(Math.min(frames.length-1,at+1));
find('.reset').onclick=()=>{selected=5;tour.querySelectorAll('details').forEach(d=>d.open=false);patterns[0].click();render(0)};
for(const [j,title] of [[0,'Base'],[1,'East upgrade'],[7,'West upgrade'],[8,'Merged']]){
  const f=frames[j];
  const row=document.createElement('tr');
  const values=[title,f.root.slice(0,9),...([6,8].map(id=>f.edges.find(e=>e.id===id).weight)),f.values[5]];
  row.innerHTML=values.map(v=>'<td>'+v+'</td>').join('');
  find('tbody').append(row);
}
const patterns=window.knotrailTour.queries.map((q,i)=>{
  const b=document.createElement('button');
  b.textContent=['One hop','Two hops','Reverse','Filter East','Check reserve','Count'][i];
  b.onclick=()=>{
    patterns.forEach(p=>p.setAttribute('aria-pressed',b===p));
    find('.query-tour code').textContent=q.query;
    find('.query-tour output').textContent='Result '+JSON.stringify(q.result)+' · '+q.visits+' visits';
  };
  find('.patterns').append(b);
  return b;
});
patterns[0].click();
render(0);
})();
