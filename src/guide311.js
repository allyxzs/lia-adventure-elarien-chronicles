'use strict';
// Depois do último plano, só a marca. Pular a abertura também pula esta cartela.
function brand311(){
  const screen=$('title-screen');
  screen.classList.add('brand311');
  const end=()=>{
    screen.classList.remove('brand311');
    window.removeEventListener('keydown',end);
    screen.removeEventListener('pointerdown',end);
  };
  window.addEventListener('keydown',end);
  screen.addEventListener('pointerdown',end);
  setTimeout(end,1850);
}

const guide311=(()=>{
  const panel=$('hint-bar'),btn=$('btn-hints'),close=$('guide-close'),lesson=$('lesson');
  const held=new Set(),pref='elarien.guide311';
  btn.title=ptBR.guide_name;
  close.setAttribute('aria-label',ptBR.guide_hide);
  lesson.lastElementChild.setAttribute('aria-label',ptBR.guide_dismiss);
  const touch={move:ptBR.guide_drag,attack:'⚔',interact:'💬',owl:'🦉',dodge:'➤',run:'🏃',heal:'✚',swap:'🔀',perch:'🪶',map:'🗺',pause:'Ⅱ',pack:'🎒'};
  const pad={move:ptBR.guide_stick,attack:'X',interact:'A',owl:'RB',dodge:'B',run:'RT',heal:'LT',swap:'Y',perch:'LB',map:'View',pause:'Start'};
  const lessons=['move','interact','attack','dodge','owl','swap','fire','map'];
  const messages=[ptBR.guide_first,ptBR.guide_chat,ptBR.guide_attack,ptBR.guide_evade,ptBR.guide_skill,ptBR.guide_swap,ptBR.guide_fire,ptBR.guide_map];
  const modes={keys:ptBR.guide_keys,touch:ptBR.guide_touch,pad:ptBR.guide_pad};
  const actions=['move','run','interact','attack','dodge','owl','heal','swap','perch','map','pause','pack','group','journal','skills','photo','mute'];
  let mode=matchMedia('(pointer:coarse)').matches?'touch':'keys',current=-1,until=0,next=0,check=0;
  const names={move:ptBR.guide_move,interact:ptBR.guide_talk};
  function key(k){
    if(mode==='touch')return touch[k];
    if(mode==='pad')return pad[k];
    if(k==='move')return ['up','left','down','right'].map(key).join(' ');
    const code=options.keys[k]||Object.keys(bindings).find(b=>bindings[b]===k);
    return code==='Space'?ptBR.guide_space:code?.replace(/^(Key|Digit)/,'').replace(/^ShiftLeft$/,'Shift');
  }
  function describe(){
    if(current>=0)lesson.firstElementChild.textContent=tr307(messages[current],key(current===6?'interact':lessons[current]));
    if(panel.hidden)return;
    $('guide-heading').textContent=modes[mode]+' · '+(mode==='keys'?'F1':mode==='pad'?'R3':'?');
    const list=$('guide-keys');
    list.replaceChildren();
    for(const k of actions){
      const label=key(k);
      if(!label)continue;
      const row=document.createElement('div'),caption=document.createElement('dt'),desc=document.createElement('dd');
      caption.textContent=k==='move'&&mode==='pad'?label+' / '+ptBR.guide_dir:label;
      if(mode==='touch' && k!=='move'){
        const source=document.querySelector('[data-k="'+k+'"] canvas')||$('btn-'+({map:'worldmap',pack:'inventory'}[k]||k))?.querySelector('canvas');
        if(source){
          const icon=source.cloneNode();
          icon.getContext('2d').drawImage(source,0,0);
          caption.replaceChildren(icon);
          caption.setAttribute('aria-label',label);
        }
      }
      desc.textContent=k==='pause'&&mode!=='keys'?ptBR.guide_pause:names[k]||commands[k];
      if(k==='attack')desc.textContent+=' · '+ptBR.guide_hold;
      row.append(caption,desc);list.append(row);
    }
  }
  function device(kind){
    if(mode===kind)return;
    mode=kind;describe();
  }
  function dismiss(){
    if(current<0)return;
    current=-1;lesson.hidden=true;next=state.playSeconds+1.5;
  }
  function show(visible){
    panel.hidden=!visible;
    btn.setAttribute('aria-expanded',String(visible));
    if(visible){dismiss();describe()}
  }
  function scroll(sign){
    if(panel.hidden||panel.scrollHeight<=panel.clientHeight)return false;
    panel.scrollTop+=sign*Math.max(35,panel.clientHeight-52);
    return true;
  }
  function toggle(){
    show(panel.hidden);
    try{localStorage.setItem(pref,panel.hidden?'0':'1')}catch{}
  }
  function start(loaded,carry){
    let visible=false,previous=carry;
    try{
      visible=localStorage.getItem(pref)==='1';
      if(!loaded)previous=previous||!!localStorage.getItem(pref+'.played')||[1,2,3].some(n=>localStorage.getItem(keyFor(n)));
      localStorage.setItem(pref+'.played','1');
    }catch{}
    if(!loaded)state.lessons311=previous?255:0;
    current=-1;next=check=0;lesson.hidden=true;held.clear();show(visible);
  }
  function action(k){
    if(!playing())return;
    if(k==='left'||k==='right'||k==='down'||k==='up')k='move';
    if(k==='interact'&&nearestInteractable()?.kind==='campfire')k='fire';
    if(k==='journal')k='map';
    const n=lessons.indexOf(k);
    if(n<0)return;
    if(n===current)dismiss();
    if(n!==5||state.lariMet)state.lessons311|=1<<n;
  }
  function tick(){
    if(!playing()||runtime.arena||runtime.passage||runtime.boss?.seen&&!runtime.boss.dead||!panel.hidden){
      if(!runtime.paused)dismiss();
      return;
    }
    const t=state.playSeconds;
    if(current>=0 && t>=until)dismiss();
    if(current>=0||state.lessons311===255||t<next||t<check)return;
    check=t+.18;
    const seen=state.lessons311,enemy=$('hud').classList.contains('danger');
    const near=(seen&66)===66?null:nearestInteractable();
    let n=-1;
    if(!(seen&1))n=0;
    else if(enemy){
      if(!(seen&4))n=2;
      else if(!(seen&8)&&runtime.dashCd<=0)n=3;
      else if(!(seen&16)&&runtime.skillCd<=0)n=4;
    }else if(near?.kind==='campfire'&&!(seen&64))n=6;
    else if(near&&!(seen&2))n=1;
    else if(state.lariMet&&!(seen&32))n=5;
    else if(t>14&&!(seen&128))n=7;
    if(n<0)return;
    current=n;state.lessons311|=1<<n;until=t+5.5;
    describe();lesson.hidden=false;
  }
  window.addEventListener('pointerdown',e=>device(e.pointerType==='touch'?'touch':'keys'),true);
  btn.onclick=e=>{toggle();if(e.detail)btn.blur()};
  close.onclick=e=>{toggle();if(!e.detail)btn.focus()};
  lesson.lastElementChild.onclick=dismiss;
  return {scroll,tick,start,action,toggle,device,describe,held};
})();
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{
  document.documentElement.style.setProperty('--guideTop',Math.ceil($('hud').getBoundingClientRect().bottom)+'px');
}).observe($('hud'));
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{
  const box=$('dialogue').getBoundingClientRect();
  if(box.height)document.documentElement.style.setProperty('--guideFoot',Math.ceil(innerHeight-box.top)+'px');
}).observe($('dialogue'));
