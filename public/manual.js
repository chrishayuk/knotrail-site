// Each HAUSE sequence has a static first view and user-directed steps.
for(const player of document.querySelectorAll('.hause-sequence-player')){
  const buttons=player.querySelectorAll('button');
  const steps=player.querySelectorAll('.step');
  buttons.forEach((button,index)=>{
    button.onclick=()=>{
      steps.forEach((step,i)=>{
        step.hidden=i!==index;
        buttons[i].setAttribute('aria-pressed',i===index);
      });
    };
  });
}
for(const map of document.querySelectorAll('.byte-map')){
  const fields=map.querySelectorAll('.byte-bar span');
  const keys=map.querySelectorAll('.keys button');
  function select(index){
    keys.forEach((key,i)=>{
      key.setAttribute('aria-pressed',i===index);
      fields[i].classList.toggle('active',i===index);
    });
    const key=keys[index];
    map.querySelector('output').textContent=key.firstChild.textContent+'· bytes '+key.dataset.range;
  }
  keys.forEach((key,i)=>{
    key.onclick=key.onfocus=key.onmouseenter=fields[i].onmouseenter=()=>select(i);
  });
  select(0);
}
