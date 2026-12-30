'use strict';
// Durações em milissegundos no desenho, em segundos na simulação.
// Ícones e cenas de conversa são independentes das poses do corpo.
const actors305 = (() => {
  const tracks = {};
  const dirs=['down','up','left','right'];
  let count = [0,0];
  function put(hero,action,dir,ms,priority,loop=false,events={},sound={},environment={}) {
    const id = [hero,action,dir].join('-');
    const small = +(hero==='mel'||hero==='owl');
    const size = small?112:144;
    const sheet = 'assets/v3.0.5/'+(small?'companions/friends':'characters/actors')+'.webp';
    const frames = ms.map((dt,i)=>{
      const n = count[small]++;
      return {id:'canvas-'+id+'-'+i,duration:dt/1000,rect:[n%16*size,Math.floor(n/16)*size,size,size]};
    });
    tracks[id]={id,hero,action,dir,priority,loop,events,sound,environment,
      anchor:[size/2,size-12],sheet,frames,duration:ms.reduce((a,b)=>a+b,0)/1000,
      interrupt: priority>=100?'fim de cena':'estado prioritário ou fim da ação',
      next:loop?'ciclo ou mudança de estado':'postura atual'};
  }
  for(const hero of ['lia','lari']){
    const lia=hero==='lia';
    for(const d of dirs){
      put(hero,'idle',d,lia?[980,580,95,860]:[1080,650,110,1050],0,true);
      put(hero,'walk',d,lia?[80,80,80,80,80,80,80,80]:[160,160,160,160],1,true,{},lia?{1:'passo',5:'passo'}:{0:'passo',2:'passo'});
      put(hero,'run',d,[54.6,78,62.4,54.6,78,62.4],2,true,{}, {1:'passo',4:'passo'});
      put(hero,'dodge',d,[38,38,48,46],80,false,{3:'pouso'},{0:'dash'},{0:'poeira'});
      put(hero,lia?'attack':'cast',d,[50,50,50,54,54,54,54,54],90,false,
        {0:'preparo',3:lia?'impacto':'lançamento',4:'recuperação'},{3:lia?'hit':'torch'},{3:lia?'lâmina':'estrela'});
      put(hero,'finish',d,[190/3,190/3,190/3,46,46,46,46,46],90,false,
        {0:'preparo',3:lia?'impacto':'lançamento',4:'recuperação'},{3:lia?'hit':'torch'},{3:lia?'corte':'prisma'});
    }
    put(hero,'charge','down',[100,110,110,140],60,true);
    put(hero,'interact','down',[55,75,145,75],20);
    put(hero,'talk','down',[520,150,210,120],20,true);
    put(hero,'pick','down',[56,42,56,84,52.5,59.5],20,false,{3:'coleta'},{0:'flower'});
    put(hero,'open','down',[56,42,56,84,52.5,59.5],20,false,{3:'abertura'},{0:'coin'});
    put(hero,'victory','down',[110,240,260,190],30);
    put(hero,'bond','down',[260,170,190,270],10,true);
    put(hero,'rest','down',[900,580,680,710],10,true);
    put(hero,'hurt','down',[55,110,75],70);
    put(hero,'fall','down',[79.2,105.6,72.6,92.4,118.8,191.4],100,false,{5:'queda'});
  }
  for(const d of dirs){
    put('owl','fly',d,[125,125,125,125],5,true);
    put('owl','perch',d,[970,560,105,810],1,true);
    put('owl','takeoff',d,[50,60,50,60],15,false,{1:'decolagem'},{0:'torch'});
    put('owl','landing',d,[70,65,55,90],15,false,{3:'pouso'},{0:'torch'});
    put('owl','glide',d,[185,170,170,175],7,true);
    put('mel','run',d,[85,105,85,105],4,true,{1:'salto',3:'pouso'});
    put('mel','walk',d,[144,144,144,144],2,true);
    put('mel','idle',d,[840,500,100,760],0,true);
    put('mel','attack',d,[145,175,95,85],90,false,{2:'investida'},{0:'hit'},{2:'faíscas'});
  }
  put('mel','sniff','down',[150,130,200,230],6,true);
  put('mel','fear','down',[70,90,80],8);
  put('mel','joy','down',[80,85,85,90],8,false,{1:'salto',3:'pouso'});
  for(const d of ['left','right'])put('owl','dive',d,[120,120,104,104,102],90,false,{2:'mergulho'});
  return tracks;
})();
// Fim das trilhas
// POUSO
const contact305 = [[0,105],[0,106],[0,105],[0,105],[0,102],[0,102],[-1,103],[-1,102],[-1,102],[-1,103],[-1,103],[-1,103],[-1,103],[-1,102],[0,105],[1,102],[0,103],[0,105],[0,103],[1,105],[0,107],[0,103],[0,97],[2,97],[4,97],[1,89],[7,95],[7,95],[1,96],[1,96],[3,100],[2,97],[4,97],[1,89],[7,95],[7,95],[1,96],[1,96],[0,107],[0,108],[0,107],[0,107],[0,107],[0,105],[0,107],[0,107],[0,107],[0,107],[0,107],[0,106],[-1,96],[-1,97],[0,99],[0,96],[1,96],[-1,99],[0,97],[0,99],[1,100],[-1,97],[-1,95],[-1,95],[1,96],[3,95],[0,96],[0,96],[3,97],[3,97],[3,100],[-1,95],[1,96],[3,95],[0,96],[0,96],[3,97],[3,97],[-4,107],[-4,108],[-4,107],[-4,107],[-4,107],[-6,106],[-6,106],[-7,106],[-7,106],[-6,105],[-6,106],[-5,107],[-7,98],[-6,99],[-8,100],[-9,99],[3,97],[-10,99],[-8,98],[-15,85],[-15,86],[-10,97],[0,102],[-3,99],[-11,100],[-2,95],[-11,95],[-12,95],[-4,102],[0,102],[3,100],[3,99],[-5,100],[4,95],[12,85],[-5,95],[4,102],[8,102],[5,107],[5,108],[5,107],[5,107],[5,107],[6,105],[7,105],[7,105],[7,106],[6,106],[5,107],[4,107],[6,98],[5,99],[7,100],[8,99],[-3,97],[10,99],[7,98],[15,85],[15,86],[10,97],[2,101],[3,101],[11,101],[5,97],[8,96],[8,96],[1,102],[2,101],[3,100],[-5,101],[3,101],[-3,97],[-13,85],[1,96],[-7,102],[-6,101],[3,100],[3,101],[3,100],[3,100],[0,105],[0,106],[0,105],[0,105],[0,105],[0,106],[0,105],[0,105],[0,105],[1,102],[0,93],[-1,85],[3,98],[1,105],[0,105],[1,102],[0,93],[-1,85],[3,98],[1,105],[0,105],[0,100],[0,100],[1,105],[-9,85],[-9,86],[-9,85],[-9,85],[-9,85],[-9,86],[-9,85],[-9,85],[0,105],[2,98],[0,105],[0,105],[0,98],[0,95],[1,86],[1,78],[0,66]];
// FIM POUSO
async function loadActors305() {
  const all=Object.values(actors305);
  await Promise.all([...new Set(all.map(t=>t.sheet))].map(async path=>{
    const page=await loadImage(path);
    for(const t of all.filter(t=>t.sheet===path)){
      for(const f of t.frames){
        const [x,y,w,h]=f.rect;
        if(x+w>page.width||y+h>page.height)throw Error('Recorte inválido '+f.id);
        if(t.hero==='lia') f.perch=contact305[16*(y/h)+x/w];
        registerFrame(f.id,page,...f.rect);
      }
    }
  }));
}
function drawActor305(track,index,x,y,flip=false) {
  const f=track.frames[index];
  const [, ,w,h]=f.rect;
  drawSprite(dress310(IMG[f.id],track.hero),x,y+h-track.anchor[1],w,h,flip);
}
// As subações usam um único relógio físico. Velocidade, contato e troca
// de rumo alteram a leitura das folhas, sem relógios livres de combate.
function actorTrack305(hero,action,dir='down') {
  return actors305[hero+'-'+action+'-'+dir];
}
function actorPhase305(t,seconds) {
  return trackFrame(t,Math.max(0,seconds)/t.duration);
}
function actorHeart305(t,i,x,y,flip=false) {
  drawActor305(t,i,x,y,flip);
  if(t.hero!=='lia'||t.action==='rest'||t.action==='bond')return;
  const [dx,h]=t.frames[i].perch;
  perchedOnLia(x+(flip?-dx:dx),y,h,t.dir);
}
function speaker305(hero) {
  const line=runtime.dialogue?.[runtime.dlgIdx];
  return line && line.name===party[hero]?.[0];
}
// Círculo de pétalas na mão de Lari. Abertura maior no Prisma. Na
// barreira, as pontas ficam distribuídas em volta do corpo.
function bloom305(x,y,a,release) {
  if(!options.particles||runtime.economy||options.motion===false)return;
  const [dx,dy]=heading(a.dir);
  const k=Math.max(0,Math.min(1,release));
  const prism=!a.skill&&(a.charged||a.combo===3||knows('prisma'));
  const teeth=a.skill?10:prism?6:5, radius=(a.skill?32:7)+(a.skill?31:20)*k;
  const ox=x+(a.skill?0:dx*32),oy=y-57+(a.skill?0:dy*16);
  ctx.save();
  ctx.globalAlpha*=1-k*k;
  for(let i=0;i<teeth;i++){
    const w=2*Math.PI*i/teeth+k*.75;
    for(let j=0;j<8;j++){
      const r=radius+j, u=Math.round(ox+r*Math.cos(w)),v=Math.round(oy+r*Math.sin(w));
      const size=2+(j>1&&j<6?2:0);
      ctx.fillStyle=j<3?'#e98724':j<6?'#ffd560':'#fff9d2';
      ctx.fillRect(u-size/2,v-size/2,size,size);
    }
  }
  ctx.restore();
}
// Lascas de luz atrás da espada. O contato vem de combat.js.
function swordLeaves305(x,y,a,t) {
  if(!options.particles||runtime.economy||options.motion===false)return;
  const side=a.combo===2?-1:1, angle=heroAngles[a.dir];
  const joined=runtime.owlMode==='head'||knows('voo');
  ctx.save();
  ctx.globalAlpha*=1-t;
  const count=a.counter?7:a.charged?6:joined?5:3;
  for(let i=0;i<count;i++){
    const u=angle+side*(i-(count-1)/2)*.36;
    const r=(a.counter?97:63)+t*(22+4*i);
    const px=Math.round(x+Math.cos(u)*r),py=Math.round(y-42+Math.sin(u)*r*.67);
    ctx.fillStyle=joined||a.counter?'#6cd98f':'#4fbce7';
    ctx.fillRect(px-3,py,7,3);ctx.fillRect(px-1,py-2,6,2);
    ctx.fillStyle='#f7ffe5';ctx.fillRect(px,py,4,1);
  }
  ctx.restore();
}
function companionSign305(x,y,clue) {
  if(!options.particles||runtime.economy)return;
  x=Math.round(x);y=Math.round(y);
  ctx.fillStyle=clue?'#ffe98a':'#ff866f';
  ctx.fillRect(x-1,y-5,3,6);ctx.fillRect(x-1,y+3,3,2);
  ctx.fillStyle='#fff9c9';ctx.fillRect(x,y-4,1,3);
  if(clue) {ctx.fillRect(x-6,y-7,2,3);ctx.fillRect(x+5,y-7,2,3)}
}
