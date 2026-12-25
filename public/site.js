const $ = selector => document.querySelector(selector);
if ($("#layers")) {
const ns = "http://www.w3.org/2000/svg";
function draw(parent, tag, attrs) {
  const element = document.createElementNS(ns, tag);
  for (const [k,v] of Object.entries(attrs)) element.setAttribute(k,v);
  parent.append(element);
  return element;
}

// Grid coordinates in the plane of each plate.
const point = ([x,y]) => [320+24*(x-y),155+12*(x+y)];
const plates = [
  [[-4,2],[-2,2],[-2,0],[1,0],[1,-3],[4,-3]],
  [[4,-3],[4,-1],[0,-1],[0,2],[-3,2],[-3,4]],
  [[-3,4],[2,4],[2,1],[4,1],[4,-2]]
];
const axes = $('#layers');
for(const x of [56,584,320]) {
  draw(axes,'line',{x1:x,x2:x,y1:5,y2:564,stroke:'#757575','stroke-dasharray':'3 6',opacity:'.55'});
  for(const y of [12,560]) draw(axes,'path',{d:`M${x-5} ${y}h10m-5 -5v10`,stroke:'#8a8987'});
}
for(let i=2;i>=0;i--) {
  const g = draw(axes,'g',{class:'layer',style:`transform:translateY(${132*i}px)`});
  draw(g,'use',{href:'#plate'});
  const path = points => 'M'+points.map(point).join('L');
  const active = plates[i];
  const nodes = new Map();
  for(let r=0;r<6;r++){
    const a = (r*3+i)%8-4;
    const b = (r*5+2*i)%7-3;
    const row = [[a,-4],[a,b],[r-2,b],[r-2,4]];
    if(r%2) row.forEach(p=>p.reverse());
    draw(g,'path',{d:path(row),stroke:'#c4c9ce',opacity:'.68','stroke-width':1.35,fill:'none'});
    row.forEach(p=>nodes.set(String(p),p));
  }
  for(const [key,p] of nodes) {
    if(active.some(a=>String(a)===key)) continue;
    const [x,y]=point(p);
    draw(g,'use',{href:'#dot',x,y});
    if(i>0 && (p[0]+p[1]+i)%3===0) draw(g,'line',{x1:x,y1:y,x2:x,y2:y-132,stroke:'#ccd1d4','stroke-dasharray':'3 4',opacity:'.7',class:'link'});
  }
  const [x,y] = point(active.at(-1));
  const route = path(active);
  for(const [d,cls] of [[route,''],...(i<2?[[`M${x} ${y}v132`,'link']]:[])]){
    const line={d,fill:'none',stroke:'#ff6c1f','stroke-width':3,'stroke-linejoin':'round',class:cls};
    draw(g,'path',{...line,'stroke-width':9,filter:'url(#blur)',opacity:.65});
    draw(g,'path',line);
    draw(g,'path',{...line,stroke:'#ffe2ad','stroke-width':2,class:cls+' flow'});
  }
  active.forEach(p=>{const [x,y]=point(p);draw(g,'use',{href:'#hot',x,y})});
}
$('#stack').onclick=()=>{
  const closed = axes.classList.toggle('closed');
  document.querySelectorAll('.layer').forEach((g,n)=>g.style.transform=`translateY(${132+(1-n)*(closed?18:132)}px)`);
  $('#stack').setAttribute('aria-pressed',closed);
  $('#stack span').textContent=closed?'Expand':'Collapse';
};

function links(id,data){
  for(const [name,url,detail] of data){
    const a=document.createElement('a');
    a.className='row';
    a.href=url;
    a.innerHTML=`<div><strong>${name}</strong>${detail?'<small>'+detail+'</small>':''}</div><svg><use href="#${url.startsWith('https')?'external':'arrow'}"/></svg>`;
    $(id).append(a);
  }
}
links('#features',[
  ['Store & restore','docs/storage-format.html','Save an immutable snapshot. Check its identity on reopen.'],
  ['Query & trace','docs/query-planning.html','Follow ordered edges with a bounded subset of Cypher.'],
  ['Evolve the graph','docs/ordered2.html','Branch, compare and merge revisions with experimental ordered2 storage.'],
  ['Recompute selectively','docs/compute.html','Run your own operations and track the dependencies they read with the experimental runtime.']
]);
links('#guides',[
  ['Getting started','docs/getting-started.html'],['Rust API','https://docs.rs/knotrail'],['CLI reference','docs/cli.html'],['Workbench for macOS','docs/workbench.html'],['Storage formats','docs/storage-format.html'],['Performance measurements','docs/performance.html']
]);
const commands=['cargo add knotrail@0.2','cargo install --locked knotrail-cli'];
const tabs=document.querySelectorAll('.tabs button');
tabs.forEach((b,i)=>b.onclick=()=>{
  tabs.forEach(t=>t.setAttribute('aria-pressed',t===b));
  $('#command').textContent=commands[i];
  $('#feedback').textContent='';
});
$('#copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('#command').textContent);
    $('#feedback').textContent='Copied';
  }catch{
    window.getSelection().selectAllChildren($('#command'));
    $('#feedback').textContent='Select and copy';
  }
  setTimeout(()=>$('#feedback').textContent='',2200);
};
$('#edit').onclick=()=>{
  const edited=$('#revision').textContent==='Original';
  $('#revision').textContent=edited?'Edited':'Original';
  $('#wire').setAttribute('d',edited?'M85 98C246 98 218 132 348 132':'M85 98C246 98 218 62 348 62');
  $('#result').textContent=edited?'["4", "5", "5"]':'["4", "4", "5"]';
  $('#edit').textContent=edited?'Restore original':'Redirect wire 2';
};
}
function menu(open){
  $('#nav').classList.toggle('open',open);
  $('.menu').setAttribute('aria-expanded',open);
  $('.menu').textContent=open?'Close':'Menu';
}
$('.menu').onclick=()=>menu(!$('#nav').classList.contains('open'));
$('#nav').onclick=()=>menu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape') menu(false)});

if ($('#input')) {
const cell=$('#input'), formula=$('#formula');
function sheet(panel){
  const points=panel?[0,7,-4]:[Number(cell.value)];
  $('#number').textContent=cell.value;
  const rows=points.map(x=>[x,x+x,x*Number(formula.value)]);
  $('#values').innerHTML=rows.map(([x,ref,candidate])=>
    `<tr><td>${x}</td><td>${ref}</td><td>${candidate} ${candidate===ref?'✓':'✕'}</td></tr>`
  ).join('');
  const count=rows.filter(([,a,b])=>a===b).length;
  $('#verdict').textContent=panel?
    (count===3?'3/3 matched. Accepted for these inputs.':count+'/3 matched. Replacement rejected.'):
    (count?'Equal at this input. Try the full test.':'Different results at this input.');
}
cell.oninput=formula.onchange=()=>sheet(false);
$('#test').onclick=()=>sheet(true);
sheet(false);
document.querySelectorAll('video').forEach(video=>video.onplay=()=>{
  document.querySelectorAll('video').forEach(other=>{if(other!==video) other.pause()});
});
}
const mode=$('#mode');
function applyMode(light){
  document.documentElement.dataset.mode=light?'light':'dark';
  mode.setAttribute('aria-pressed',light);
  mode.title=light?'Switch to dark mode':'Switch to light mode';
  mode.setAttribute('aria-label',mode.title);
}
applyMode(document.documentElement.dataset.mode==='light');
mode.onclick=()=>{
  applyMode(document.documentElement.dataset.mode!=='light');
  try {localStorage.setItem('hause-mode',document.documentElement.dataset.mode)} catch {}
};
document.querySelectorAll('article pre code').forEach(code=>{
  const button=document.createElement('button');
  button.className='copy-example';
  button.textContent='Copy';
  button.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(code.textContent);
      button.textContent='Copied';
    }catch{
      window.getSelection().selectAllChildren(code);
      button.textContent='Selected';
    }
    setTimeout(()=>button.textContent='Copy',1800);
  };
  const block=code.parentElement;
  const wrap=document.createElement('div');
  wrap.className='example';
  block.before(wrap);
  wrap.append(button,block);
});
