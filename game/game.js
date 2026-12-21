/* Lia Adventure: Elarien Chronicles — protótipo jogável local (pt-BR)
   Sem build, sem assets externos: só os PNGs em ../sprites/ e assets/ gerados deles.
   Sprites da Lia: recortes verificados da folha 05-lia-spritesheet.png (flood-fill
   do fundo escuro, vestido preto preservado). Retratos: cópias transparentes. */
'use strict';
const $=id=>document.getElementById(id);
const canvas=$('game'), ctx=canvas.getContext('2d');
const TILE=48, VW=960, VH=540;
const SAVE_KEY='lia-adventure-save-v1';

/* ---------------- Assets ---------------- */
const ASSET_LIST=[
  ['lia-idle-down-0','assets/lia-idle-down-0.png'],['lia-idle-down-1','assets/lia-idle-down-1.png'],
  ['lia-idle-down-2','assets/lia-idle-down-2.png'],['lia-idle-down-3','assets/lia-idle-down-3.png'],
  ['lia-idle-up-0','assets/lia-idle-up-0.png'],['lia-idle-up-1','assets/lia-idle-up-1.png'],
  ['lia-idle-up-2','assets/lia-idle-up-2.png'],['lia-idle-up-3','assets/lia-idle-up-3.png'],
  ['lia-walk-down-0','assets/lia-walk-down-0.png'],['lia-walk-down-1','assets/lia-walk-down-1.png'],
  ['lia-walk-down-2','assets/lia-walk-down-2.png'],['lia-walk-down-3','assets/lia-walk-down-3.png'],
  ['lia-walk-up-0','assets/lia-walk-up-0.png'],['lia-walk-up-1','assets/lia-walk-up-1.png'],
  ['lia-walk-up-2','assets/lia-walk-up-2.png'],['lia-walk-up-3','assets/lia-walk-up-3.png'],
  ['lia-walk-left-0','assets/lia-walk-left-0.png'],['lia-walk-left-1','assets/lia-walk-left-1.png'],
  ['lia-walk-left-2','assets/lia-walk-left-2.png'],['lia-walk-left-3','assets/lia-walk-left-3.png'],
  ['lia-walk-right-0','assets/lia-walk-right-0.png'],['lia-walk-right-1','assets/lia-walk-right-1.png'],
  ['lia-walk-right-2','assets/lia-walk-right-2.png'],['lia-walk-right-3','assets/lia-walk-right-3.png'],
  ['lia-run-down-0','assets/lia-run-down-0.png'],['lia-run-down-1','assets/lia-run-down-1.png'],
  ['lia-run-down-2','assets/lia-run-down-2.png'],['lia-run-down-3','assets/lia-run-down-3.png'],
  ['lia-run-left-0','assets/lia-run-left-0.png'],['lia-run-left-1','assets/lia-run-left-1.png'],
  ['lia-run-left-2','assets/lia-run-left-2.png'],['lia-run-left-3','assets/lia-run-left-3.png'],
  ['lia-run-right-0','assets/lia-run-right-0.png'],['lia-run-right-1','assets/lia-run-right-1.png'],
  ['lia-run-right-2','assets/lia-run-right-2.png'],['lia-run-right-3','assets/lia-run-right-3.png'],
  ['lia-expr-normal','assets/lia-expr-normal.png'],['lia-expr-happy','assets/lia-expr-happy.png'],
  ['lia-expr-blush','assets/lia-expr-blush.png'],['lia-expr-sad','assets/lia-expr-sad.png'],
  ['lia-expr-surprised','assets/lia-expr-surprised.png'],['lia-expr-confused','assets/lia-expr-confused.png'],
  ['lia-expr-sit','assets/lia-expr-sit.png'],['lia-expr-sleep','assets/lia-expr-sleep.png'],
  ['lia','assets/lia-transparent.png'],['luna','assets/luna-transparent.png'],
  ['ren','assets/ren-transparent.png'],['owl','assets/owl-transparent.png'],
  ['owl-fly','assets/owl-fly-transparent.png'],
  ['title','../sprites/01-tela-carregamento.png'],
];
const IMG={}; let loadedAssets=0, failedAssets=[];
function loadAssets(){
  return Promise.all(ASSET_LIST.map(([k,src])=>new Promise(res=>{
    const im=new Image();
    im.onload=()=>{IMG[k]=im;loadedAssets++;res();};
    im.onerror=()=>{failedAssets.push(src);res();};
    im.src=src;
  })));
}
function frameFor(state,dir,frame){
  const key=`lia-${state}-${dir}-${frame%4}`;
  if(IMG[key]) return IMG[key];
  // fallbacks: correr p/ cima usa andar p/ cima; parado p/ lados usa andar parado
  if(state==='run'&&dir==='up') return IMG[`lia-walk-up-${frame%4}`]||IMG['lia-walk-down-0'];
  if(state==='idle'&&(dir==='left'||dir==='right')) return IMG[`lia-walk-${dir}-0`]||IMG['lia-idle-down-0'];
  if(state==='run'&&dir==='right') return IMG['lia-run-left-0'];
  return IMG['lia-idle-down-0'];
}

/* ---------------- Áudio procedural (WebAudio chiptune) ---------------- */
let audioCtx=null, muted=false, musicTimer=null, musicStep=0;
const MELODIES={
  village:[523,659,784,659,587,659,523,0, 523,659,784,880,784,659,587,523],
  forest:[440,523,659,523,440,392,440,0, 440,523,587,659,587,523,440,392],
  temple:[392,466,523,466,392,330,392,0, 392,466,587,523,466,392,330,262],
};
function ensureAudio(){ if(!audioCtx){ try{audioCtx=new (window.AudioContext||window.webkitAudioContext)();}catch(e){} } if(audioCtx&&audioCtx.state==='suspended') audioCtx.resume(); }
function beep(freq,dur,type,vol,when=0){
  if(!audioCtx||muted||!freq) return;
  const t=audioCtx.currentTime+when, o=audioCtx.createOscillator(), g=audioCtx.createGain();
  o.type=type||'square'; o.frequency.value=freq;
  g.gain.setValueAtTime(vol||0.05,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t+dur);
}
const sfx={
  coin(){beep(988,.09,'square',.06);beep(1319,.14,'square',.06,.07);},
  hit(){beep(180,.08,'sawtooth',.07);},
  hurt(){beep(140,.18,'sawtooth',.09);},
  heal(){beep(523,.12,'sine',.07);beep(784,.18,'sine',.07,.1);},
  flower(){beep(659,.1,'sine',.07);beep(880,.1,'sine',.07,.09);beep(1047,.2,'sine',.07,.18);},
  torch(){beep(392,.15,'triangle',.08);beep(587,.2,'triangle',.08,.12);},
  level(){[523,659,784,1047].forEach((f,i)=>beep(f,.14,'square',.06,i*.09));},
  boss(){[220,207,196,185].forEach((f,i)=>beep(f,.3,'sawtooth',.07,i*.18));},
};
function startMusic(area){
  stopMusic();
  const mel=MELODIES[area]||MELODIES.village; musicStep=0;
  musicTimer=setInterval(()=>{
    if(muted||!audioCtx) return;
    const f=mel[musicStep%mel.length]; musicStep++;
    if(f) beep(f,.22,'triangle',.035);
    if(musicStep%8===0) beep(131,.3,'sine',.04);
  },340);
}
function stopMusic(){ if(musicTimer){clearInterval(musicTimer);musicTimer=null;} }
function toggleMute(){ muted=!muted; $('btn-mute').textContent=muted?'🔇':'🔊'; if(muted) stopMusic(); else startMusic(state.area); }

/* ---------------- Estado / save ---------------- */
function freshState(){ return {
  area:'village', x:960, y:700, dir:'down', hp:100, maxHp:100, energy:100, maxEnergy:100,
  level:1, xp:0, coins:0, flowers:0, fragments:0, potions:1,
  quest:'talk-luna', torches:0, talkedRen:false, bossDead:false, playSeconds:0,
  inv:{'Flor de Elarien':0,'Fragmento de Elarien':0,'Poção de cura':1,'Moeda de Elarien':0},
};}
let state=freshState();
let runtime={ enemies:[], bullets:[], particles:[], slash:null, slashT:0, owlT:0, hitCd:0, atkCd:0,
  camX:0, camY:0, running:false, paused:false, dialogue:null, dlgIdx:0, started:false, over:false,
  flags:{village:{flowers:[],chests:[]},forest:{chests:[],torches:[]},temple:{chests:[]}}, boss:null, time:0 };
function saveGame(){
  try{ localStorage.setItem(SAVE_KEY, JSON.stringify({state, flags:runtime.flags})); return true; }catch(e){ return false; }
}
function loadSave(){
  try{ const raw=localStorage.getItem(SAVE_KEY); if(!raw) return null; return JSON.parse(raw); }catch(e){ return null; }
}
function hasSave(){ return !!loadSave(); }

/* ---------------- Mapas ---------------- */
function rect(x,y,w,h){ return {x,y,w,h}; }
const AREAS={
  village:{ name:'🌇 Vila do Pôr do Sol', music:'village', w:1920, h:1280, ground:'#5d8a4a', ground2:'#547e43',
    spawn:{x:960,y:700},
    obstacles:[
      rect(80,80,260,180), rect(1580,80,260,180), rect(80,1020,260,180), rect(1580,1020,260,180), // casas
      rect(420,140,70,70), rect(700,100,70,70), rect(1150,120,70,70), // árvores
      rect(300,520,70,70), rect(1550,520,70,70), rect(900,180,120,60), // árvores / fonte
      rect(620,900,180,90), // lagoa
    ],
    npcs:[
      {id:'luna',name:'Luna',x:330,y:330,img:'luna',expr:'lia-expr-normal'},
      {id:'ren',name:'Ren',x:1560,y:330,img:'ren',expr:'lia-expr-normal'},
    ],
    flowers:[{x:520,y:950},{x:1380,y:950},{x:960,y:220}],
    chests:[{x:1700,y:1080,coins:25}],
    campfire:{x:960,y:640},
    portal:{x:1820,y:130, to:'forest', label:'Floresta Sussurrante'},
  },
  forest:{ name:'🌲 Floresta Sussurrante', music:'forest', w:1920, h:1280, ground:'#2f5d33', ground2:'#2a5230',
    spawn:{x:960,y:1150},
    obstacles:[
      rect(150,150,70,70),rect(420,220,70,70),rect(700,150,70,70),rect(1000,220,70,70),rect(1300,150,70,70),rect(1600,220,70,70),
      rect(250,600,70,70),rect(600,700,70,70),rect(950,600,70,70),rect(1300,700,70,70),rect(1650,600,70,70),
      rect(150,950,70,70),rect(500,1000,70,70),rect(1450,1000,70,70),rect(1700,950,70,70),
      rect(820,300,280,60), // tronco caído
    ],
    npcs:[],
    flowers:[],
    chests:[{x:180,y:1100,coins:30},{x:1750,y:1100,coins:20}],
    campfire:{x:960,y:1150},
    torches:[{x:300,y:350},{x:960,y:300},{x:1620,y:350}],
    portal:{x:960,y:90, to:'temple', label:'Templo de Elarien'},
  },
  temple:{ name:'⛩️ Templo de Elarien', music:'temple', w:1600, h:1080, ground:'#6b6f7a', ground2:'#61656f',
    spawn:{x:800,y:950},
    obstacles:[
      rect(200,200,60,220),rect(1340,200,60,220),rect(200,650,60,220),rect(1340,650,60,220), // pilares
      rect(650,180,300,60), // altar
    ],
    npcs:[],
    flowers:[],
    chests:[{x:150,y:950,coins:40}],
    campfire:{x:800,y:950},
    portal:null,
    boss:{x:800,y:420},
  },
};
const ENEMY_DEFS={
  slime:{name:'Slime',hp:20,speed:55,dmg:6,xp:20,coins:6,color:'#7ed957',r:20},
  shadow:{name:'Sombra',hp:35,speed:75,dmg:10,xp:35,coins:10,color:'#3a2a55',r:22},
  boss:{name:'Guardião das Sombras',hp:150,speed:60,dmg:14,xp:150,coins:100,color:'#1c1030',r:44},
};
function areaDef(){ return AREAS[state.area]; }
function flagList(kind){ const f=runtime.flags[state.area]; return (f&&f[kind])||[]; }
function spawnEnemies(){
  runtime.enemies=[]; runtime.bullets=[];
  const spots = state.area==='village' ? [['slime',500,600],['slime',1400,700],['shadow',1200,900]]
    : state.area==='forest' ? [['slime',500,450],['slime',1400,450],['shadow',800,500],['shadow',1100,800],['slime',1600,800],['shadow',960,650]]
    : [['shadow',400,400],['shadow',1200,400],['slime',800,650],['shadow',500,800]];
  for(const [type,x,y] of spots){
    const d=ENEMY_DEFS[type];
    runtime.enemies.push({type,name:d.name,x,y,hp:d.hp,maxHp:d.hp,speed:d.speed,dmg:d.dmg,xp:d.xp,coins:d.coins,color:d.color,r:d.r,stun:0,hitT:0,wx:x,wy:y,wt:0});
  }
  if(state.area==='temple' && !state.bossDead){
    const d=ENEMY_DEFS.boss;
    runtime.boss={type:'boss',name:d.name,x:800,y:420,hp:d.hp,maxHp:d.hp,speed:d.speed,dmg:d.dmg,xp:d.xp,coins:d.coins,color:d.color,r:d.r,stun:0,hitT:0,shootT:2};
    runtime.enemies.push(runtime.boss);
  } else runtime.boss=null;
}
function enterArea(name, spawnPos){
  state.area=name;
  const a=areaDef();
  state.x=(spawnPos||a.spawn).x; state.y=(spawnPos||a.spawn).y;
  spawnEnemies();
  $('area-name').textContent=a.name;
  startMusic(a.music);
  updateObjective(); updateHUD();
}

/* ---------------- Objetivos / missões ---------------- */
function objectiveText(){
  if(state.quest==='talk-luna') return '🎯 Fale com Luna na vila';
  if(state.quest==='flowers') return `🎯 Colete as Flores de Elarien (${state.flowers}/3)`;
  if(state.quest==='talk-ren') return '🎯 Fale com Ren para abrir a floresta';
  if(state.quest==='torches') return `🎯 Acenda as tochas com a coruja — Q (${state.torches}/3)`;
  if(state.quest==='temple') return '🎯 Vá ao Templo de Elarien';
  if(state.quest==='boss') return '🎯 Derrote o Guardião das Sombras!';
  if(state.quest==='done') return '✨ Elarien está em paz. Obrigada, Lia!';
  return '🎯 Explore Elarien';
}
function updateObjective(){ $('objective').textContent=objectiveText(); }
function toast(msg,ms){
  const t=$('toast'); t.textContent=msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.remove('show'), ms||2600);
}
function gainXp(n){
  state.xp+=n;
  const need=state.level*50;
  if(state.xp>=need){
    state.xp-=need; state.level++; state.maxHp+=15; state.hp=state.maxHp;
    state.maxEnergy+=10; state.energy=state.maxEnergy;
    sfx.level(); toast(`🌟 Lia subiu para o nível ${state.level}! HP máximo aumentado!`,3500);
    openDialogue([{name:'Lia',img:'lia-expr-happy',text:`Nível ${state.level}! Sinto a magia de Elarien ficando mais forte em mim.`}]);
  }
  updateHUD();
}

/* ---------------- Diálogo ---------------- */
function openDialogue(lines){
  runtime.dialogue=lines; runtime.dlgIdx=0; showDlgLine();
  $('dialogue').classList.remove('hidden');
}
function showDlgLine(){
  const line=runtime.dialogue[runtime.dlgIdx];
  $('dlg-name').textContent=line.name;
  $('dlg-text').textContent=line.text;
  const img=$('dlg-portrait');
  const key=line.img||'lia-expr-normal';
  img.src = IMG[key] ? IMG[key].src : 'assets/lia-expr-normal.png';
  img.alt=line.name;
}
function advanceDialogue(){
  if(!runtime.dialogue) return;
  runtime.dlgIdx++;
  if(runtime.dlgIdx>=runtime.dialogue.length){ runtime.dialogue=null; $('dialogue').classList.add('hidden'); }
  else showDlgLine();
}
function npcDialogue(npc){
  if(npc.id==='luna'){
    if(state.quest==='talk-luna'){
      state.quest='flowers'; updateObjective();
      openDialogue([
        {name:'Luna',img:'luna',text:'Lia! Que bom que você chegou. As Flores de Elarien sumiram da praça... sem elas, a vila perde a luz do pôr do sol.'},
        {name:'Lia',img:'lia-expr-surprised',text:'Sumiram? Eu vou procurar! Quantas são?'},
        {name:'Luna',img:'luna',text:'São 3 flores cor-de-rosa, escondidas pela vila. Aperte E perto delas para colher. Cuidado com os slimes!'},
        {name:'Lia',img:'lia-expr-happy',text:'Pode deixar! A coruja e eu vamos achar todas.'},
      ]);
    } else if(state.quest==='flowers'){
      openDialogue([{name:'Luna',img:'luna',text:`Você já achou ${state.flowers} de 3 flores. Elas brilham cor-de-rosa — procure perto da lagoa e das casas!`}]);
    } else if(state.quest==='talk-ren'){
      openDialogue([{name:'Luna',img:'luna',text:'Você conseguiu! Agora fale com o Ren, perto da casa da direita. Ele guarda o caminho da floresta.'}]);
    } else {
      openDialogue([{name:'Luna',img:'luna',text:'A vila voltou a brilhar graças a você, Lia. Boa sorte no templo!'}]);
    }
  }
  if(npc.id==='ren'){
    if(state.quest==='talk-ren'){
      state.quest='torches'; state.talkedRen=true; updateObjective();
      openDialogue([
        {name:'Ren',img:'ren',text:'Então você trouxe as 3 flores. Impressionante, Lia.'},
        {name:'Ren',img:'ren',text:'O caminho da floresta está aberto, mas as tochas se apagaram. Só o pio da sua coruja acende elas — aperte Q perto de cada tocha.'},
        {name:'Lia',img:'lia-expr-happy',text:'A coruja adora isso! Vamos acender as 3 tochas.'},
      ]);
      toast('🌲 Caminho para a Floresta Sussurrante aberto!');
    } else if(state.quest==='flowers'||state.quest==='talk-luna'){
      openDialogue([{name:'Ren',img:'ren',text:'Fale primeiro com a Luna. Ela está preocupada com as flores.'}]);
    } else {
      openDialogue([{name:'Ren',img:'ren',text:'As tochas da floresta precisam da sua coruja. E no templo... tome cuidado com o Guardião.'}]);
    }
  }
}

/* ---------------- Interação ---------------- */
function nearestInteractable(){
  const a=areaDef(); const d=(x,y)=>Math.hypot(state.x-x,state.y-y);
  for(const n of (a.npcs||[])) if(d(n.x,n.y)<70) return {kind:'npc',npc:n};
  for(let i=0;i<(a.flowers||[]).length;i++) if(!flagList('flowers').includes(i)&&d(a.flowers[i].x,a.flowers[i].y)<60) return {kind:'flower',i};
  for(let i=0;i<(a.chests||[]).length;i++) if(!flagList('chests').includes(i)&&d(a.chests[i].x,a.chests[i].y)<65) return {kind:'chest',i};
  if(a.campfire&&d(a.campfire.x,a.campfire.y)<75) return {kind:'campfire'};
  if(a.torches) for(let i=0;i<a.torches.length;i++) if(!flagList('torches').includes(i)&&d(a.torches[i].x,a.torches[i].y)<70) return {kind:'torch',i,lit:false};
  if(a.portal&&d(a.portal.x,a.portal.y)<70) return {kind:'portal'};
  return null;
}
function interact(){
  if(runtime.dialogue){ advanceDialogue(); return; }
  const t=nearestInteractable(); if(!t) return;
  const a=areaDef();
  if(t.kind==='npc'){ npcDialogue(t.npc); return; }
  if(t.kind==='flower'){
    flagList('flowers').push(t.i); state.flowers++;
    state.inv['Flor de Elarien']++; sfx.flower();
    toast(`🌸 Flor de Elarien coletada! (${state.flowers}/3)`);
    if(state.flowers>=3){ state.quest='talk-ren'; toast('🌸 Todas as flores! Fale com Ren para abrir a floresta.',3500); }
    updateObjective(); updateHUD(); return;
  }
  if(t.kind==='chest'){
    flagList('chests').push(t.i); const c=a.chests[t.i];
    state.coins+=c.coins; state.inv['Moeda de Elarien']+=c.coins; state.potions++; state.inv['Poção de cura']++;
    sfx.coin(); toast(`🧰 Baú aberto! +${c.coins} moedas e +1 poção de cura!`); updateHUD(); return;
  }
  if(t.kind==='campfire'){
    state.hp=state.maxHp; state.energy=state.maxEnergy;
    saveGame(); sfx.heal();
    openDialogue([{name:'Lia',img:'lia-expr-happy',text:'A fogueira me curou... e o jogo foi salvo! Dá para continuar depois pelo botão Continuar.'}]);
    toast('🔥 Descanso na fogueira — HP e energia cheios, jogo salvo!'); updateHUD(); return;
  }
  if(t.kind==='torch'){
    toast('🕯️ Esta tocha está apagada. Aperte Q perto dela para a coruja acender!'); return;
  }
  if(t.kind==='portal'){
    if(state.area==='village' && state.quest!=='torches' && state.quest!=='temple' && state.quest!=='boss' && state.quest!=='done'){
      openDialogue([{name:'Lia',img:'lia-expr-confused',text:'O caminho está fechado por uma barreira mágica... Preciso resolver a missão da vila primeiro.'}]);
      return;
    }
    if(state.area==='forest' && state.quest!=='temple' && state.quest!=='boss' && state.quest!=='done'){
      openDialogue([{name:'Lia',img:'lia-expr-confused',text:'O portal do templo ainda está selado. Acenda as 3 tochas da floresta com a coruja (Q).'}]);
      return;
    }
    saveGame();
    if(a.portal.to==='forest'){ enterArea('forest'); toast('🌲 Você entrou na Floresta Sussurrante!'); }
    else if(a.portal.to==='temple'){ state.quest='boss'; enterArea('temple'); toast('⛩️ Você entrou no Templo de Elarien...'); sfx.boss();
      openDialogue([{name:'Lia',img:'lia-expr-surprised',text:'Que lugar escuro... O Guardião das Sombras está aqui dentro. Coruja, fique perto de mim!'}]); }
    return;
  }
}
function owlSkill(){
  if(runtime.dialogue||runtime.paused) return;
  if(state.energy<20){ toast('🦉 Sem energia! Descanse na fogueira ou espere recuperar.'); return; }
  state.energy-=20; runtime.owlT=0.6; sfx.torch();
  const a=areaDef();
  // acende tocha perto
  if(a.torches) for(let i=0;i<a.torches.length;i++){
    if(!flagList('torches').includes(i)&&Math.hypot(state.x-a.torches[i].x,state.y-a.torches[i].y)<95){
      flagList('torches').push(i); state.torches++;
      toast(`🔥 Tocha acesa! (${state.torches}/3)`);
      if(state.torches>=3){ state.quest='temple'; toast('🔥 Todas as tochas acesas! O portal do Templo de Elarien se abriu!',3500); }
      updateObjective();
    }
  }
  // atordoa e fere inimigos perto
  for(const e of runtime.enemies){
    if(Math.hypot(e.x-state.x,e.y-state.y)<150){ e.stun=2; damageEnemy(e,8); }
  }
  burst(state.x,state.y-20,'#ffd23a',14);
  updateHUD();
}
function usePotion(){
  if(state.potions<=0){ toast('🧪 Você não tem poções. Procure baús!'); return; }
  if(state.hp>=state.maxHp){ toast('💚 Seu HP já está cheio!'); return; }
  state.potions--; state.inv['Poção de cura']--;
  state.hp=Math.min(state.maxHp,state.hp+40); sfx.heal();
  toast('🧪 Poção usada! +40 HP'); updateHUD(); renderInventory();
}
function attack(){
  if(runtime.dialogue||runtime.paused||runtime.atkCd>0) return;
  runtime.atkCd=0.35; runtime.slashT=0.22;
  if(state.energy>=5) state.energy-=5;
  sfx.hit();
  const reach=62, arc={down:[0,1],up:[0,-1],left:[-1,0],right:[1,0]}[state.dir];
  for(const e of [...runtime.enemies]){
    const dx=e.x-state.x, dy=e.y-state.y, dist=Math.hypot(dx,dy);
    const dot=(dx*arc[0]+dy*arc[1])/(dist||1);
    if(dist<reach+e.r && dot>-0.2) damageEnemy(e, 10+state.level*2);
  }
  updateHUD();
}
function damageEnemy(e,dmg){
  e.hp-=dmg; e.hitT=0.15; burst(e.x,e.y,'#fff',6);
  if(e.hp<=0){
    runtime.enemies=runtime.enemies.filter(x=>x!==e);
    state.coins+=e.coins; state.inv['Moeda de Elarien']+=e.coins;
    sfx.coin(); burst(e.x,e.y,'#ffd23a',16);
    toast(`💥 ${e.name} derrotado! +${e.xp} XP, +${e.coins} moedas`);
    if(e.type==='boss'){
      state.bossDead=true; state.quest='done'; state.fragments+=1; state.inv['Fragmento de Elarien']++;
      updateObjective(); endGame(true);
    } else {
      // fragmentos caem de sombras no templo/floresta
      if(e.type==='shadow' && state.fragments<3 && Math.random()<0.5){
        state.fragments++; state.inv['Fragmento de Elarien']++;
        toast(`💎 Fragmento de Elarien encontrado! (${state.fragments}/3)`,3000);
      }
      gainXp(e.xp);
    }
    updateHUD();
  }
}
function burst(x,y,color,n){
  for(let i=0;i<n;i++) runtime.particles.push({x,y,vx:(Math.random()-0.5)*160,vy:(Math.random()-0.5)*160,life:0.5,color});
}
function hurtPlayer(dmg){
  if(runtime.hitCd>0||runtime.over) return;
  runtime.hitCd=0.9; state.hp-=dmg; sfx.hurt(); burst(state.x,state.y,'#e5484d',10);
  if(state.hp<=0){ state.hp=0; updateHUD(); endGame(false); }
  updateHUD();
}

/* ---------------- Fim de jogo ---------------- */
function endGame(won){
  runtime.over=true; stopMusic();
  const mins=Math.floor(state.playSeconds/60);
  $('end-title').textContent=won?'✨ Vitória! Elarien está em paz!':'💔 A Lia caiu...';
  $('end-text').textContent=won
    ? 'O Guardião das Sombras se desfez em luz. As Flores de Elarien voltaram a brilhar na vila, e a coruja pousou orgulhosa na cabeça da Lia. Fim — por enquanto!'
    : 'As sombras foram mais fortes desta vez. Descanse na fogueira, suba de nível e tente de novo — a Lia não desiste!';
  $('end-stats').innerHTML=`Nível: ${state.level} &nbsp;•&nbsp; Tempo: ${mins} min<br>Moedas: ${state.coins} &nbsp;•&nbsp; Flores: ${state.flowers}/3 &nbsp;•&nbsp; Fragmentos: ${state.fragments}/3<br>Inimigos derrotados contam para o seu XP — tente de novo!`;
  $('end-screen').classList.remove('hidden');
  if(won) sfx.level();
  try{ localStorage.removeItem(SAVE_KEY); }catch(e){}
}

/* ---------------- Entrada ---------------- */
const keys={};
const KEYMAP={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ShiftLeft:'run',ShiftRight:'run'};
window.addEventListener('keydown',e=>{
  if(e.code==='Space'){ e.preventDefault(); if(runtime.started&&!runtime.over) attack(); return; }
  if(e.code==='KeyE'){ if(runtime.started) interact(); return; }
  if(e.code==='KeyQ'){ if(runtime.started) owlSkill(); return; }
  if(e.code==='KeyH'){ if(runtime.started) usePotion(); return; }
  if(e.code==='KeyI'){ if(runtime.started) toggleInventory(); return; }
  if(e.code==='KeyM'){ toggleMute(); return; }
  if(e.code==='KeyP'){ if(runtime.started) togglePause(); return; }
  if(KEYMAP[e.code]){ keys[KEYMAP[e.code]]=true; e.preventDefault(); }
});
window.addEventListener('keyup',e=>{ if(KEYMAP[e.code]) keys[KEYMAP[e.code]]=false; });
$('dialogue').addEventListener('click',advanceDialogue);
// joystick móvel
const joy=$('joystick'), stick=$('stick'); let joyVec={x:0,y:0}, joyId=null;
function joyMove(t){
  const r=joy.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
  let dx=(t.clientX-cx)/(r.width/2), dy=(t.clientY-cy)/(r.height/2);
  const len=Math.hypot(dx,dy); if(len>1){dx/=len;dy/=len;}
  joyVec={x:dx,y:dy}; stick.style.left=(35+dx*32)+'px'; stick.style.top=(35+dy*32)+'px';
  keys.up=dy<-0.3; keys.down=dy>0.3; keys.left=dx<-0.3; keys.right=dx>0.3;
}
joy.addEventListener('touchstart',e=>{e.preventDefault(); joyId=e.changedTouches[0].identifier; joyMove(e.changedTouches[0]);},{passive:false});
joy.addEventListener('touchmove',e=>{e.preventDefault(); for(const t of e.changedTouches) if(t.identifier===joyId) joyMove(t);},{passive:false});
joy.addEventListener('touchend',e=>{joyVec={x:0,y:0}; stick.style.left='35px'; stick.style.top='35px'; keys.up=keys.down=keys.left=keys.right=false;});
document.querySelectorAll('.mobile-buttons button').forEach(b=>{
  b.addEventListener('touchstart',e=>{e.preventDefault();
    const k=b.dataset.k;
    if(k==='attack') attack(); if(k==='owl') owlSkill(); if(k==='interact') interact();
    if(k==='run') keys.run=!keys.run;
  },{passive:false});
});

/* ---------------- Colisão ---------------- */
function collides(x,y){
  const a=areaDef();
  if(x<30||y<30||x>a.w-30||y>a.h-30) return true;
  for(const o of a.obstacles) if(x>o.x-14&&x<o.x+o.w+14&&y>o.y-10&&y<o.y+o.h+10) return true;
  return false;
}
function moveEntity(e,dx,dy){
  const nx=e.x+dx; if(!collides(nx,e.y)) e.x=nx;
  const ny=e.y+dy; if(!collides(e.x,ny)) e.y=ny;
}

/* ---------------- Update ---------------- */
let lastT=0, animT=0, animFrame=0;
function update(dt){
  runtime.time+=dt; state.playSeconds+=dt;
  if(runtime.dialogue||runtime.paused||runtime.over) return;
  // regeneração de energia
  state.energy=Math.min(state.maxEnergy,state.energy+6*dt);
  runtime.atkCd=Math.max(0,runtime.atkCd-dt); runtime.hitCd=Math.max(0,runtime.hitCd-dt);
  runtime.slashT=Math.max(0,runtime.slashT-dt); runtime.owlT=Math.max(0,runtime.owlT-dt);
  // movimento do jogador
  let dx=0,dy=0;
  if(keys.up)dy-=1; if(keys.down)dy+=1; if(keys.left)dx-=1; if(keys.right)dx+=1;
  const moving=dx||dy;
  if(moving){
    if(Math.abs(dx)>Math.abs(dy)) state.dir=dx>0?'right':'left'; else state.dir=dy>0?'down':'up';
    const len=Math.hypot(dx,dy); dx/=len; dy/=len;
    const run=keys.run&&state.energy>1;
    const speed=run?230:140;
    if(run) state.energy=Math.max(0,state.energy-8*dt);
    moveEntity(state,dx*speed*dt,dy*speed*dt);
    animT+=dt*(run?1.8:1);
    if(animT>0.14){animT=0;animFrame=(animFrame+1)%4;}
    runtime.moving=true; runtime.running=run;
  } else { runtime.moving=false; animT+=dt; if(animT>0.4){animT=0;animFrame=(animFrame+1)%4;} }
  // coruja segue a Lia
  runtime.owl= runtime.owl||{x:state.x-40,y:state.y-30};
  const ox=state.x-44, oy=state.y-36;
  runtime.owl.x+=(ox-runtime.owl.x)*Math.min(1,dt*4);
  runtime.owl.y+=(oy-runtime.owl.y)*Math.min(1,dt*4)+Math.sin(runtime.time*3)*4*dt*10;
  // inimigos
  for(const e of [...runtime.enemies]){
    if(e.stun>0){ e.stun-=dt; continue; }
    e.hitT=Math.max(0,e.hitT-dt);
    const d=Math.hypot(state.x-e.x,state.y-e.y);
    if(d<280){
      const vx=(state.x-e.x)/(d||1), vy=(state.y-e.y)/(d||1);
      moveEntity(e,vx*e.speed*dt,vy*e.speed*dt);
      if(d<e.r+22) hurtPlayer(e.dmg);
    } else {
      e.wt-=dt;
      if(e.wt<=0){ e.wt=1+Math.random()*2; e.wx=e.x+(Math.random()-0.5)*120; e.wy=e.y+(Math.random()-0.5)*120; }
      const wd=Math.hypot(e.wx-e.x,e.wy-e.y);
      if(wd>10) moveEntity(e,(e.wx-e.x)/wd*e.speed*0.4*dt,(e.wy-e.y)/wd*e.speed*0.4*dt);
    }
    // chefe atira projéteis
    if(e.type==='boss'){
      e.shootT-=dt;
      if(e.shootT<=0&&d<420){
        e.shootT=2.2;
        const vx=(state.x-e.x)/(d||1), vy=(state.y-e.y)/(d||1);
        runtime.bullets.push({x:e.x,y:e.y,vx:vx*220,vy:vy*220,life:3});
        beep(110,.2,'sawtooth',.06);
      }
    }
  }
  // projéteis
  for(const b of [...runtime.bullets]){
    b.x+=b.vx*dt; b.y+=b.vy*dt; b.life-=dt;
    if(Math.hypot(b.x-state.x,b.y-state.y)<24){ hurtPlayer(12); runtime.bullets=runtime.bullets.filter(x=>x!==b); }
    if(b.life<=0) runtime.bullets=runtime.bullets.filter(x=>x!==b);
  }
  // partículas
  for(const p of [...runtime.particles]){ p.x+=p.vx*dt; p.y+=p.vy*dt; p.life-=dt; if(p.life<=0) runtime.particles=runtime.particles.filter(x=>x!==p); }
  // câmera
  runtime.camX=Math.max(0,Math.min(areaDef().w-VW,state.x-VW/2));
  runtime.camY=Math.max(0,Math.min(areaDef().h-VH,state.y-VH/2));
  updateHUD();
}

/* ---------------- Render ---------------- */
function drawGround(){
  const a=areaDef();
  ctx.fillStyle=a.ground; ctx.fillRect(0,0,VW,VH);
  const ox=-runtime.camX%96, oy=-runtime.camY%96;
  ctx.fillStyle=a.ground2;
  for(let x=ox;x<VW;x+=96) for(let y=oy;y<VH;y+=96) ctx.fillRect(x+8,y+8,40,40);
  // flores decorativas
  ctx.fillStyle='#ff8ac6';
  for(let i=0;i<40;i++){
    const wx=((i*173)%a.w), wy=((i*311)%a.h);
    const sx=wx-runtime.camX, sy=wy-runtime.camY;
    if(sx>-10&&sx<VW+10&&sy>-10&&sy<VH+10) ctx.fillRect(sx,sy,4,4);
  }
}
function drawObstacle(o){
  const sx=o.x-runtime.camX, sy=o.y-runtime.camY;
  if(sx<-120||sy<-120||sx>VW+120||sy>VH+120) return;
  const a=areaDef();
  if(state.area==='temple'){
    ctx.fillStyle='#8a8f9c'; ctx.fillRect(sx,sy,o.w,o.h);
    ctx.fillStyle='#5b5f6b'; ctx.fillRect(sx,sy,o.w,10);
  } else if(o.w===180){ // lagoa
    ctx.fillStyle='#3a7bd5'; ctx.fillRect(sx,sy,o.w,o.h);
    ctx.fillStyle='#7ab8ff'; ctx.fillRect(sx+10,sy+10,o.w-20,12);
  } else if(o.w>200){ // casa
    ctx.fillStyle='#8a5a3a'; ctx.fillRect(sx,sy,o.w,o.h);
    ctx.fillStyle='#c96a4a'; ctx.fillRect(sx-8,sy-24,o.w+16,30);
    ctx.fillStyle='#ffd23a'; ctx.fillRect(sx+20,sy+30,34,34); ctx.fillRect(sx+o.w-54,sy+30,34,34);
  } else { // árvore
    ctx.fillStyle='#6b4a2a'; ctx.fillRect(sx+26,sy+40,18,30);
    ctx.fillStyle=state.area==='forest'?'#1e4d24':'#3a7a3a';
    ctx.beginPath(); ctx.arc(sx+35,sy+28,32,0,7); ctx.fill();
    ctx.fillStyle='#5da85d'; ctx.beginPath(); ctx.arc(sx+22,sy+18,16,0,7); ctx.fill();
  }
}
function drawSprite(img,x,y,w,h,flip){
  if(!img){ ctx.fillStyle='#ff5fb8'; ctx.fillRect(x-w/2,y-h,w,h); return; }
  ctx.save();
  if(flip){ ctx.translate(x,y); ctx.scale(-1,1); ctx.drawImage(img,-w/2,-h,w,h); }
  else ctx.drawImage(img,x-w/2,y-h,w,h);
  ctx.restore();
}
function render(){
  const a=areaDef();
  ctx.clearRect(0,0,VW,VH);
  drawGround();
  for(const o of a.obstacles) drawObstacle(o);
  // fogueira
  if(a.campfire){
    const sx=a.campfire.x-runtime.camX, sy=a.campfire.y-runtime.camY;
    ctx.fillStyle='#6b4a2a'; ctx.fillRect(sx-22,sy-6,44,12);
    ctx.fillStyle=['#ff9d00','#ffb52e','#ff6a00'][Math.floor(runtime.time*6)%3];
    ctx.beginPath(); ctx.arc(sx,sy-14,14+Math.sin(runtime.time*5)*2,0,7); ctx.fill();
    ctx.fillStyle='#ffd23a'; ctx.font='12px sans-serif'; ctx.textAlign='center';
    ctx.fillText('🔥 fogueira (E)',sx,sy+28);
  }
  // flores
  (a.flowers||[]).forEach((f,i)=>{
    if(flagList('flowers').includes(i)) return;
    const sx=f.x-runtime.camX, sy=f.y-runtime.camY;
    ctx.fillStyle='#ff5fb8'; ctx.beginPath(); ctx.arc(sx,sy-10,9,0,7); ctx.fill();
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(sx,sy-10,4,0,7); ctx.fill();
    ctx.fillStyle='#3a7a3a'; ctx.fillRect(sx-1,sy-10,2,16);
  });
  // tochas
  (a.torches||[]).forEach((t,i)=>{
    const sx=t.x-runtime.camX, sy=t.y-runtime.camY, lit=flagList('torches').includes(i);
    ctx.fillStyle='#6b4a2a'; ctx.fillRect(sx-3,sy-18,6,20);
    ctx.fillStyle=lit?'#ffb52e':'#555';
    ctx.beginPath(); ctx.arc(sx,sy-24,lit?10:6,0,7); ctx.fill();
    if(!lit){ ctx.fillStyle='#fff'; ctx.font='11px sans-serif'; ctx.textAlign='center'; ctx.fillText('tocha apagada (Q)',sx,sy+16); }
  });
  // baús
  (a.chests||[]).forEach((c,i)=>{
    if(flagList('chests').includes(i)) return;
    const sx=c.x-runtime.camX, sy=c.y-runtime.camY;
    ctx.fillStyle='#8a5a3a'; ctx.fillRect(sx-18,sy-18,36,24);
    ctx.fillStyle='#ffd23a'; ctx.fillRect(sx-3,sy-18,6,24);
  });
  // portal
  if(a.portal){
    const sx=a.portal.x-runtime.camX, sy=a.portal.y-runtime.camY;
    const open=(state.area==='village'&&state.quest!=='talk-luna'&&state.quest!=='flowers'&&state.quest!=='talk-ren')||(state.area==='forest'&&state.quest!=='torches');
    ctx.fillStyle=open?'#7CFC00':'#888';
    ctx.beginPath(); ctx.ellipse(sx,sy,26,40,0,0,7); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='11px sans-serif'; ctx.textAlign='center';
    ctx.fillText(open?'➜ '+a.portal.label:'🔒 '+a.portal.label,sx,sy+58);
  }
  // NPCs
  for(const n of (a.npcs||[])){
    const sx=n.x-runtime.camX, sy=n.y-runtime.camY;
    drawSprite(IMG[n.img],sx,sy,54,84);
    ctx.fillStyle='#fff'; ctx.font='bold 12px sans-serif'; ctx.textAlign='center';
    ctx.fillText(n.name,sx,sy-88);
    ctx.fillText('💬 E',sx,sy-74);
  }
  // inimigos
  for(const e of runtime.enemies){
    const sx=e.x-runtime.camX, sy=e.y-runtime.camY;
    ctx.save(); if(e.hitT>0) ctx.globalAlpha=0.5;
    ctx.fillStyle=e.color; ctx.beginPath(); ctx.arc(sx,sy,e.r,0,7); ctx.fill();
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(sx-7,sy-6,4,0,7); ctx.arc(sx+7,sy-6,4,0,7); ctx.fill();
    ctx.fillStyle='#000'; ctx.beginPath(); ctx.arc(sx-7,sy-6,2,0,7); ctx.arc(sx+7,sy-6,2,0,7); ctx.fill();
    if(e.type==='boss'){ ctx.fillStyle='#ff5fb8'; ctx.beginPath(); ctx.arc(sx,sy-14,8,0,7); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle='#111'; ctx.fillRect(sx-22,sy-e.r-16,44,6);
    ctx.fillStyle='#e5484d'; ctx.fillRect(sx-22,sy-e.r-16,44*Math.max(0,e.hp/e.maxHp),6);
    if(e.stun>0){ ctx.fillStyle='#ffd23a'; ctx.font='14px sans-serif'; ctx.fillText('💫',sx,sy-e.r-22); }
  }
  // projéteis
  ctx.fillStyle='#b388ff';
  for(const b of runtime.bullets){ const sx=b.x-runtime.camX, sy=b.y-runtime.camY; ctx.beginPath(); ctx.arc(sx,sy,7,0,7); ctx.fill(); }
  // coruja
  if(runtime.owl){
    const sx=runtime.owl.x-runtime.camX, sy=runtime.owl.y-runtime.camY;
    const img=runtime.owlT>0?IMG['owl-fly']:IMG['owl'];
    drawSprite(img,sx,sy,44,40);
    if(runtime.owlT>0){ ctx.strokeStyle='#ffd23a'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(sx,sy,60,0,7); ctx.stroke(); }
  }
  // jogadora Lia
  const px=state.x-runtime.camX, py=state.y-runtime.camY;
  const st=runtime.moving?(runtime.running?'run':'walk'):'idle';
  const img=frameFor(st,state.dir,animFrame);
  drawSprite(img,px,py,58,104);
  // ataque (espada)
  if(runtime.slashT>0){
    const arc={down:[0,1],up:[0,-1],left:[-1,0],right:[1,0]}[state.dir];
    ctx.strokeStyle='#fff'; ctx.lineWidth=5;
    ctx.beginPath(); ctx.arc(px+arc[0]*30,py-40+arc[1]*30,34,0,7); ctx.stroke();
    ctx.fillStyle='#ffd23a'; ctx.font='20px sans-serif'; ctx.fillText('⚔️',px+arc[0]*44,py-30+arc[1]*44);
  }
  // partículas
  for(const p of runtime.particles){
    ctx.fillStyle=p.color; ctx.globalAlpha=Math.max(0,p.life*2);
    ctx.fillRect(p.x-runtime.camX-3,p.y-runtime.camY-3,6,6);
  }
  ctx.globalAlpha=1;
  // indicador de interação
  const t=nearestInteractable();
  if(t&&!runtime.dialogue){
    ctx.fillStyle='#fff'; ctx.font='bold 13px sans-serif'; ctx.textAlign='center';
    ctx.fillText('E — interagir',px,py-112);
  }
  drawMinimap();
}
function drawMinimap(){
  const mm=$('minimap'), m=mm.getContext('2d'); const a=areaDef();
  const sx=mm.width/a.w, sy=mm.height/a.h;
  m.fillStyle='#0f2a1a'; m.fillRect(0,0,mm.width,mm.height);
  m.fillStyle='#ff5fb8'; m.beginPath(); m.arc(state.x*sx,state.y*sy,4,0,7); m.fill();
  m.fillStyle='#e5484d'; for(const e of runtime.enemies) m.fillRect(e.x*sx-2,e.y*sy-2,4,4);
  m.fillStyle='#ffd23a'; for(const n of (a.npcs||[])) m.fillRect(n.x*sx-2,n.y*sy-2,4,4);
  if(a.portal){ m.fillStyle='#7CFC00'; m.fillRect(a.portal.x*sx-3,a.portal.y*sy-3,6,6); }
  if(a.campfire){ m.fillStyle='#ff9d00'; m.fillRect(a.campfire.x*sx-2,a.campfire.y*sy-2,4,4); }
}

/* ---------------- HUD / inventário ---------------- */
function updateHUD(){
  $('hp-fill').style.width=(100*state.hp/state.maxHp)+'%';
  $('hp-text').textContent=`HP ${Math.ceil(state.hp)}/${state.maxHp}`;
  $('energy-fill').style.width=(100*state.energy/state.maxEnergy)+'%';
  $('energy-text').textContent=`Energia ${Math.ceil(state.energy)}`;
  $('xp-fill').style.width=(100*state.xp/(state.level*50))+'%';
  $('xp-text').textContent=`Nv ${state.level} • XP ${state.xp}/${state.level*50}`;
  $('hud-level').textContent='Nv '+state.level;
  $('coins').textContent=state.coins;
  $('flowers').textContent=state.flowers+'/3';
  $('fragments').textContent=state.fragments+'/3';
}
function renderInventory(){
  const el=$('inv-list'); el.innerHTML='';
  const rows=[['🌸 Flor de Elarien',state.inv['Flor de Elarien']],['💎 Fragmento de Elarien',state.inv['Fragmento de Elarien']],['🧪 Poção de cura',state.inv['Poção de cura']],['🪙 Moeda de Elarien',state.inv['Moeda de Elarien']]];
  for(const [name,n] of rows){
    const div=document.createElement('div');
    div.innerHTML=`<span>${name}</span><span>${n}</span>`;
    if(name.includes('Poção')&&n>0){
      const b=document.createElement('button'); b.className='btn'; b.textContent='Usar'; b.style.padding='2px 8px';
      b.onclick=()=>{usePotion();};
      div.appendChild(b);
    }
    el.appendChild(div);
  }
}
function toggleInventory(){
  const inv=$('inventory'); const show=inv.classList.contains('hidden');
  inv.classList.toggle('hidden');
  if(show) renderInventory();
}
function togglePause(){
  if(runtime.over) return;
  runtime.paused=!runtime.paused;
  $('pause-screen').classList.toggle('hidden',!runtime.paused);
}

/* ---------------- Loop principal ---------------- */
function loop(t){
  const dt=Math.min(0.05,(t-lastT)/1000||0.016); lastT=t;
  if(runtime.started&&!$('game-screen').classList.contains('hidden')){
    update(dt); render();
  }
  requestAnimationFrame(loop);
}

/* ---------------- Telas / botões ---------------- */
function showTitle(){
  runtime.started=false; runtime.over=false; stopMusic();
  $('game-screen').classList.add('hidden');
  $('title-screen').classList.remove('hidden');
  $('btn-continue').style.display=hasSave()?'':'none';
}
function startGame(fromSave){
  ensureAudio();
  runtime.started=true; runtime.over=false; runtime.paused=false;
  $('pause-screen').classList.add('hidden'); $('end-screen').classList.add('hidden');
  $('title-screen').classList.add('hidden');
  $('game-screen').classList.remove('hidden');
  if(fromSave){
    const s=loadSave();
    if(s&&s.state){
      state=Object.assign(freshState(),s.state);
      if(s.flags) runtime.flags=s.flags;
      enterArea(state.area,{x:state.x,y:state.y});
      toast('↻ Save carregado! Boa sorte, Lia!');
    } else startGame(false);
    return;
  }
  state=freshState();
  runtime.flags={village:{flowers:[],chests:[]},forest:{chests:[],torches:[]},temple:{chests:[]}};
  enterArea('village');
  openDialogue([
    {name:'Lia',img:'lia-expr-normal',text:'Cheguei na Vila do Pôr do Sol... mas cadê as flores? A coruja está inquieta.'},
    {name:'Coruja',img:'owl',text:'Huu-huu! (A coruja aponta para a Luna, perto da casa da esquerda.)'},
    {name:'Lia',img:'lia-expr-happy',text:'Vamos falar com ela. Use WASD para andar e E para conversar!'},
  ]);
}
$('btn-start').onclick=()=>startGame(false);
$('btn-continue').onclick=()=>startGame(true);
$('btn-how').onclick=()=>$('how-modal').classList.remove('hidden');
$('btn-how-close').onclick=()=>$('how-modal').classList.add('hidden');
$('btn-gallery').onclick=()=>$('gallery-modal').classList.remove('hidden');
$('btn-gallery-close').onclick=()=>$('gallery-modal').classList.add('hidden');
$('btn-mute').onclick=toggleMute;
$('btn-inventory').onclick=toggleInventory;
$('btn-inv-close').onclick=()=>$('inventory').classList.add('hidden');
$('btn-pause').onclick=togglePause;
$('btn-resume').onclick=togglePause;
$('btn-quit-title').onclick=()=>{ saveGame(); showTitle(); };
$('btn-end-restart').onclick=()=>{ $('end-screen').classList.add('hidden'); startGame(false); };
$('btn-end-title').onclick=()=>{ showTitle(); };

/* ---------------- Boot ---------------- */
loadAssets().then(()=>{
  if(failedAssets.length) console.warn('Assets que não carregaram (fallback em canvas):',failedAssets);
  $('btn-continue').style.display=hasSave()?'':'none';
  // pré-carrega título
  requestAnimationFrame(loop);
});
