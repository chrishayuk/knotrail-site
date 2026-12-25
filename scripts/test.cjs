const {JSDOM} = require('jsdom');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {window}=new JSDOM(fs.readFileSync('public/index.html','utf8'),{runScripts:'outside-only'});
window.eval(fs.readFileSync('public/site.js','utf8'));
const $=s=>window.document.querySelector(s);
const all=s=>[...window.document.querySelectorAll(s)];
for(const el of all('[href],[src],[poster]')){
  for(const key of ['href','src','poster']){
    const path=el.getAttribute(key);
    if(!path||path.startsWith('https:')) continue;
    if(path.startsWith('#')) assert.ok(window.document.getElementById(path.slice(1)),path);
    else assert.ok(fs.existsSync('public/'+path),path);
  }
}
assert.equal(all('.layer').length,3);
assert.equal(all('#guides a').length,6);
$('#stack').click();
assert.equal($('#stack span').textContent,'Expand');
$('#stack').click();
$('.menu').click();
assert.equal($('#nav').classList.contains('open'),true);
$('.tabs button:last-child').click();
assert.equal($('#command').textContent,'cargo install --locked knotrail-cli');
for(const expected of [[4,5,5],[4,4,5]]){
  $('#edit').click();
  assert.deepEqual(JSON.parse($('#result').textContent),expected.map(String));
}
for(const [mode,count] of [[1,1],[2,3]]){
  $('#formula').value=String(mode);
  for(let x=-10;x<=10;x++){
    $('#input').value=x;
    $('#input').oninput();
    assert.equal(parseInt($('#values td:last-child').textContent),x*mode);
  }
  $('#test').click();
  assert.ok($('#verdict').textContent.startsWith(count+'/3'));
}
console.log('Assets, graph layers, menu, commands, wiring, 42 spreadsheet inputs and both panels passed.');
$('#mode').click();
assert.equal(window.document.documentElement.dataset.mode,'light');
$('#mode').click();
assert.equal(window.document.documentElement.dataset.mode,'dark');
const {createHash}=require('node:crypto');
for(const [name,digest] of Object.entries(require('../hause.lock.json').files)){
  if(name==='mode.ts') continue;
  const asset=name.endsWith('.css')?name:'fonts/'+name+'.woff2';
  assert.equal(createHash('sha256').update(fs.readFileSync('public/'+asset)).digest('hex'),digest);
}
console.log('HAUSE themes, styles and typeface hashes passed.');
const path=require('node:path');
const files=['index.html',...fs.readdirSync('public/docs').map(f=>'docs/'+f)];
const pages=new Map(files.map(file=>[file,new JSDOM(fs.readFileSync('public/'+file,'utf8'),{runScripts:'outside-only'})]));
for(const [file,page] of pages){
  page.window.eval(fs.readFileSync('public/site.js','utf8'));
  const doc=page.window.document;
  assert.equal(doc.querySelectorAll('h1').length,1,file);
  for(const el of doc.querySelectorAll('[href],[src]')){
    const url=el.getAttribute('href')||el.getAttribute('src');
    if(url.startsWith('https://'))continue;
    const [relative,fragment]=url.split('#');
    const dest=relative?path.normalize(path.join(path.dirname(file),relative)):file;
    assert.ok(fs.existsSync('public/'+dest),file+' → '+url);
    if(fragment)assert.ok(pages.get(dest)?.window.document.getElementById(fragment),file+' → '+url);
  }
}
console.log(files.length+' pages checked, including internal links and fragments.');
let stepsChecked=0;
for(const [file,page] of pages) {
  if(!file.startsWith('docs/'))continue;
  const doc=page.window.document;
  page.window.eval(fs.readFileSync('public/manual.js','utf8'));
  assert.equal(doc.querySelectorAll('figure.hause-visual-plate').length,1,file);
  assert.equal(doc.querySelectorAll('.language-mermaid').length,0,file);
  for(const player of doc.querySelectorAll('.hause-sequence-player')){
    const buttons=player.querySelectorAll('button');
    const stages=player.querySelectorAll('.step');
    assert.equal(buttons.length,stages.length);
    buttons.forEach((b,i)=>{
      b.focus();
      b.click();
      assert.equal(doc.activeElement,b);
      assert.equal(b.getAttribute('aria-pressed'),'true');
      assert.equal(player.querySelectorAll('[aria-pressed=true]').length,1);
      assert.deepEqual([...stages].filter(s=>!s.hidden),[stages[i]]);
      stepsChecked++;
    });
  }
}
const layout=pages.get('docs/storage-format.html').window.document;
let start=0;
const keys=layout.querySelectorAll('.keys button');
assert.equal(keys.length,6);
keys.forEach((key,i)=>{
  key.focus();
  const n=Number(key.querySelector('b').textContent.replaceAll(/\D/g,''));
  assert.equal(key.dataset.range.replaceAll(',',''),start+'–'+(start+n-1));
  assert.ok(layout.querySelector('output').textContent.includes(key.dataset.range));
  assert.equal(layout.querySelectorAll('.byte-bar span')[i].className,'active');
  start+=n;
});
assert.equal(start,1916);
const perf=pages.get('docs/performance.html').window.document;
const data=[...perf.querySelectorAll('table:first-of-type tbody tr')].slice(0,4);
perf.querySelectorAll('.bars').forEach((chart,i)=>{
  chart.querySelectorAll('div').forEach((bar,j)=>{
    assert.equal(bar.firstChild.textContent.trim(),data[j].cells[0].textContent);
    assert.equal(bar.lastChild.textContent,data[j].cells[[7,5,6][i]].textContent+' ms');
  });
});
console.log(stepsChecked+' interactive views, six contiguous byte ranges and benchmark chart labels checked.');

window.eval(fs.readFileSync('public/grid-data.js','utf8'));
window.eval(fs.readFileSync('public/tour.js','utf8'));
const stages=all('#tour .stages button');
const stations=all('#tour .station');
assert.equal(stages.length,10);
assert.equal(stations.length,6);
assert.equal(files.filter(f=>f.startsWith('docs/op-')).length,41);
assert.deepEqual(all('#tour tbody tr').map(row=>row.lastChild.textContent),['129.6','138.6','132.8','141.8']);
const expected=[129.6,138.6,null,92.7,92.7,99.9,92.7,132.8,141.8,129.6];
for(let i=0;i<10;i++){
  assert.equal(stages[i].getAttribute('aria-pressed'),'true');
  assert.equal(Number($('#tour .runs').textContent),[6,1,0,5,0,5,0,2,1,0][i]);
  assert.equal(stations[5].querySelector('strong').textContent,String(expected[i]??'Pending'));
  assert.equal(all('#tour .lines g').length,5);
  stations[3].click();
  assert.match($('#tour .why').textContent,/North × 0.9, Reserve × 0.5/);
  if(i===1)assert.equal($('#tour .kept-count').textContent,'5');
  if(i===3)assert.match(stations[4].textContent,/same cause/);
  if(i===4)assert.equal($('#tour .kept-count').textContent,'6');
  $('#tour .nextstep').click();
}
assert.equal($('#tour .nextstep').disabled,true);
$('#tour .prev').click();
assert.equal(stages[8].getAttribute('aria-pressed'),'true');
$('#tour .reset').click();
assert.equal(stations[5].getAttribute('aria-pressed'),'true');
assert.equal($('#tour .prev').disabled,true);
console.log('Ten grid stages, node inputs, cached outcomes, revision comparison and reset passed.');
const patterns=all('#tour .patterns button');
assert.equal(patterns.length,6);
patterns.forEach((b,i)=>{
  b.click();
  assert.equal($('#tour .query-tour output').textContent,
    'Result '+JSON.stringify([['4'],['6'],['4','5'],['4'],[],2][i])+' · '+[2,3,3,3,2,3][i]+' visits');
});
console.log('Six recorded CLI queries passed.');
