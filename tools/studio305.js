'use strict';
const studio305=(()=>{
 const actors={lia:'Lia',lari:'Lari',owl:'Coruja',mel:'Mel'};
 const actions={skill:'Técnica',defend:'Defesa',takeoff:'Decolagem',landing:'Pouso',glide:'Planagem',sniff:'Faro',fear:'Susto',joy:'Alegria',finish:'Finalizador',idle:'Repouso',walk:'Caminhada',run:'Corrida',attack:'Ataque',cast:'Conjuração',fall:'Queda',pick:'Coleta',
  open:'Abrir baú',talk:'Conversa',interact:'Interação',dodge:'Esquiva',hurt:'Dano',charge:'Carga',bond:'Carinho',rest:'Descanso',
  victory:'Vitória',dive:'Mergulho',fly:'Voo',perch:'Pouso',alert:'Alerta',prepare:'Preparo',strike:'Golpe',recover:'Recuperação',
  defeat:'Derrota',phase:'Mudança de fase',stun:'Atordoamento',greet:'Cumprimento',forge:'Forja',garden:'Jardinagem',brew:'Poções',notes:'Anotações',cycle:'Ciclo'};
 const dirs={up:'Norte',down:'Sul',left:'Oeste',right:'Leste',ne:'Nordeste',nw:'Noroeste',se:'Sudeste',sw:'Sudoeste',fixed:'Fixa'};
 const tracks=[];
 let current,frame=0,age=0,last=0,paused=false;
 const impact=t=>Object.entries(t.events||{}).find(([i,s])=>/impacto|lançamento|investida|mergulho|coleta|abertura/.test(s))?.[0];
 function add(group,key,name,action,dir,frames,draw,meta={},box=null,old=true){
  const id=[group,key,action,dir].join('/');
  tracks.push({id,group,key,name,action,dir,frames,draw,old,box,ms:frames.reduce((a,b)=>a+b,0),
    impact:meta.impact??(impact(meta)!=null?Number(impact(meta)):null),meta});
 }
 function place(c,img,x,y,h,flip=false){
  if(!img)return;
  const w=Math.round(h*img.width/img.height);
  c.save();c.translate(x,y);if(flip)c.scale(-1,1);
  c.drawImage(img,-Math.round(w/2),-h,w,h);c.restore();
 }
 function original(t,i){
  const {hero:h,action:a,dir:d}=t,prev=heroTracks[t.id]||heroTracks[h+'-'+(a==='finish'?'attack':a==='open'?'pick':a)+'-'+d];
  if(prev)return IMG[prev.frames[Math.floor(i*prev.frames.length/t.frames.length)].id];
  if(['takeoff','landing','glide','sniff','fear','joy'].includes(a))return;
  if(h==='mel')return IMG['sheep-'+(a==='attack'?'atk':'walk')+'-'+d+'-'+(a==='idle'?0:i)];
  if(h==='owl'&&a==='perch')return;
  if(h==='owl')return IMG['owl-'+(a==='dive'?'atk':'fly2')+'-'+d+'-'+i];
  if(a==='cast'||a==='attack'||a==='finish')return IMG[h+'-attack-'+d+'-'+(h==='lari'?Math.floor(i/2):i)];
  if(['walk','idle'].includes(a))return IMG[h+'-walk-'+d+'-'+i%4];
 }
 function build(){
  for(const t of Object.values(actors305)){
   const {hero,action,dir,anchor}=t;
   const human=hero==='lia'||hero==='lari';
   add(human?'Protagonistas':'Companheiros',hero,actors[hero],action,dir,t.frames.map(f=>f.duration*1000),
    (g,i,x,y,old)=>{
     if(old)return place(g,original(t,i),x,y,human?104:65,heroTracks[t.id]?.flip);
     g.drawImage(IMG[t.frames[i].id],x-anchor[0],y-anchor[1]);
    },t,human?PLAYER_BOX:null,t.frames.every((_,i)=>!!original(t,i)));
  }
  // Um ciclo de referência. Na campanha, os passos dependem do deslocamento.
  for(const [id,rig] of Object.entries(travelers308.rigs)){
   const spans={idle:rig.period*1000,walk:660,run:390,attack:420,skill:420,dodge:170,charge:580,
    hurt:240,fall:660,talk:980,interact:350,victory:800,defend:rig.period*1000,rest:2800};
   for(const [action,weights] of Object.entries(travelers308.timings)){
    const hit=['attack','skill'].includes(action), offsets=[];
    let elapsed=0;
    const times=weights.map(w=>{
     offsets.push((elapsed+w/2)/100);
     const ms=hit?(elapsed<40?150/40:270/60):spans[action]/100;
     elapsed+=w;
     return w*ms;
    });
    for(const dir of ['down','right','up','left']){
     const meta={anchor:[48,110],loop:['idle','walk','run','charge','talk','rest','defend'].includes(action)};
     if(hit)meta.events={4:'impacto'};
     add('Viajantes',id,travelers[id][0],action,dir,times,(g,i,x,y,old)=>{
      g.save();g.translate(x,y);g.scale(.75,.75);
      if(old){
       const pose=dir==='up'?2:dir==='down'?0:action==='dodge'||hit&&i===4?3:1;
       if(dir==='left')g.scale(-1,1);
       g.drawImage(IMG[id+pose],-48,-110);
      }else travelers308.draw(g,id,action,dir,offsets[i],0,0);
      g.restore();
     },meta,Object.fromEntries(Object.entries(PLAYER_BOX).map(([k,v])=>[k,v*.75])));
    }
   }
  }
  for(const n of folk305.roster)for(const t of folk305.tracks(n))for(const dir of t.dirs)
   add('Moradores',n.id,n.name,t.id,dir,t.frames,(g,i,x,y,old)=>folk305.draw(g,n,t.id,dir,i,x,y,old),t,PLAYER_BOX);
  for(const [type,e] of Object.entries(ENEMY_DEFS)){
   const boss=!!patterns[type];
   for(const t of creatures305.tracks(type))for(const dir of t.dirs){
    const h=boss?124:92, ratio=h/creatures305.bodyHeight(type,e.r);
    const box=Object.fromEntries(Object.entries(enemyBox(e)).map(([k,v])=>[k,v*ratio]));
    add(boss?'Guardiões':'Criaturas',type,e.name,t.id,dir,t.frames,
     (g,i,x,y,old)=>creatures305.preview(g,type,t.id,dir,i,x,y,h,old),t,{...box,cy:-.9*e.r*ratio});
   }
  }
  const objects=new Map();
  for(const a of Object.values(AREAS))for(const p of a.props)if(p.anim?.length&&!objects.has(p.img))objects.set(p.img,p);
  for(const col of ['blue','purple','orange','green'])objects.set('portal-'+col,{anim:Array.from({length:8},(_,j)=>'portal-'+col+'-'+j),fps:5});
  objects.set('fogueira',{anim:Array.from({length:6},(_,j)=>'campfire-'+j),fps:7});
  for(const [name,p] of objects)add('Objetos',name,name,'cycle','fixed',p.anim.map(()=>1000/(p.fps||4)),
   (g,i,x,y)=>{const img=IMG[p.anim[i]];place(g,img,x,y,Math.round(Math.min(146,228*img.height/img.width)))},{loop:true,sources:p.anim});
  if(typeof Landscape305!=='undefined')for(const [name,o] of Object.entries(Landscape305.studio)){
   add('Cenário',name,name,'cycle','fixed',Array(o.frames).fill(1000/o.fps),
    (g,i,x,y)=>{const z=Math.min(1,222/o.width,144/o.height);g.save();g.translate(x,y);g.scale(z,z);o.draw(g,0,0,i);g.restore()},{loop:true},null,false);
  }
 }
 function select(id,items,value){
  const e=$(id);e.replaceChildren();
  for(const [k,n] of new Map(items))e.add(new Option(n,k));
  if([...e.options].some(o=>o.value===value))e.value=value;
  return e.value;
 }
 function choose(target={}){
  const group=select('group',tracks.map(t=>[t.group,t.group]),target.group||$('group').value);
  let pool=tracks.filter(t=>t.group===group);
  const subject=select('subject',pool.map(t=>[t.key,t.name]),target.key||$('subject').value);
  pool=pool.filter(t=>t.key===subject);
  const action=select('action',pool.map(t=>[t.action,actions[t.action]||t.action]),target.action||$('action').value);
  pool=pool.filter(t=>t.action===action);
  const dir=select('direction',pool.map(t=>[t.dir,dirs[t.dir]||t.dir]),target.dir||$('direction').value);
  current=pool.find(t=>t.dir===dir);
  frame=age=0;$('scrub').max=current.frames.length-1;
  $('previous').querySelector('figcaption').textContent=group==='Viajantes'?'Célula original 3.0.7':'Referência 3.0.4';
  $('compare').disabled=!current.old;
  $('box').disabled=!current.box;
  $('caption').textContent=current.name+' · '+(actions[current.action]||current.action);
  const strip=$('strip');strip.width=144*current.frames.length;strip.height=132;
  const g=strip.getContext('2d');g.imageSmoothingEnabled=false;
  current.frames.forEach((d,i)=>{
   g.save();g.translate(i*144,0);g.beginPath();g.rect(0,0,144,132);g.clip();
   g.scale(.68,.68);current.draw(g,i,106,151,false);g.restore();
   g.fillStyle=i===current.impact?'#ffb55f':'#19353c';g.fillRect(i*144,109,143,23);
   g.fillStyle=i===current.impact?'#2a2024':'#f9e9bb';g.font='bold 14px system-ui';g.textAlign='center';
   g.fillText((i+1)+' · '+Math.round(d*10)/10+' ms',i*144+72,125);
  });
  $('note').textContent=(current.old?'A comparação usa a folha original em fase equivalente. ':'Sem pose equivalente no acervo anterior. ')+
   (current.box?'A caixa indica o volume lógico de movimento.':'Sem caixa de deslocamento própria.')+' Ocre indica contato.';
  if(location.protocol!=='file:')history.replaceState(null,'','#'+encodeURIComponent(current.id));
  paint();
 }
 function paint(){
  const compare=$('compare').checked&&current.old;
  $('previous').hidden=!compare;
  for(const id of compare?['old','stage']:['stage']){
   const el=$(id),g=el.getContext('2d');
   el.style.width=(el.width*Number($('zoom').value))+'px';el.style.background=$('bg').value;
   g.clearRect(0,0,el.width,el.height);g.imageSmoothingEnabled=false;
   const x=128,y=158;
   current.draw(g,frame,x,y,id==='old');
   if($('box').checked&&current.box){
    const b=current.box;g.strokeStyle='#ff8371';g.strokeRect(x-b.l,y-b.t+(b.cy||0),b.l+b.r,b.t+b.bo);
   }
   if($('anchor').checked){
    g.fillStyle='#77e8cd';g.fillRect(x-15,y,31,1);g.fillRect(x,y-8,1,17);
   }
  }
  $('scrub').value=frame;
  $('info').textContent='Quadro '+(frame+1)+' de '+current.frames.length+' · '+Math.round(current.ms)+' ms por ciclo'+
    (frame===current.impact?' · Contato':'')+' · '+(current.meta.events?.[frame]||'');
 }
 function pause(v){paused=v;$('toggle').textContent=v?'Reproduzir':'Pausar'}
 function step(n){pause(true);age=0;frame=(n+current.frames.length)%current.frames.length;paint()}
 function tick(t){
  if(!paused){
   age+=Math.min(100,t-last)*Number($('speed').value);
   const old=frame;
   while(age>=current.frames[frame]){
    age-=current.frames[frame];
    if(frame+1===current.frames.length&&!$('loop').checked){pause(true);age=0;break}
    frame=(frame+1)%current.frames.length;
   }
   if(old!==frame)paint();
  }
  last=t;requestAnimationFrame(tick);
 }
 loadAssets().then(()=>{
  build();
  choose(tracks.find(t=>t.id===decodeURIComponent(location.hash.slice(1)))||tracks.find(t=>t.key==='lia'&&t.action==='attack'&&t.dir==='right'));
  for(const k of ['group','subject','action','direction'])$(k).onchange=()=>choose();
  for(const k of ['box','anchor','compare','zoom','bg'])$(k).onchange=paint;
  $('toggle').onclick=()=>{if(paused&&!$('loop').checked&&frame===current.frames.length-1)frame=0;pause(!paused);paint()};
  $('prev').onclick=()=>step(frame-1);$('next').onclick=()=>step(frame+1);
  $('scrub').oninput=()=>step(+$('scrub').value);
  $('strip').onclick=e=>step(Math.floor(e.offsetX/currentWidth()*current.frames.length));
  function currentWidth(){return $('strip').getBoundingClientRect().width}
  for(const [id,t] of Object.entries(heroTracks))$('clip').add(new Option(actors[t.hero]+' · '+actions[t.action]+' · '+dirs[t.dir],id));
  $('clip').onchange=()=>{const t=heroTracks[$('clip').value];$('compare').checked=true;choose({group:'Protagonistas',key:t.hero,action:t.action,dir:t.dir})};
  requestAnimationFrame(tick);
 }).catch(e=>{$('info').textContent=e.message;console.error(e)});
 return {tracks,choose,get current(){return current}};
})();
