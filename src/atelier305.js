'use strict';
// O desenho não emite dano, som nem partículas persistentes.
const atelier305=(()=>{
 const ink='#261c33',cream='#fff6ca',gold='#efac44';
 const seals=[
  ['....a','...ab','..ab.','awab.','.aw..','a..a.'],
  ['....w..','...awa.','..awwa.','.a.ab..','a.a....','aa.....'],
  ['.a...a.','..awa..','abwawba','..awa..','.a...a.'],
  ['..a.a..','..awa..','aawwbaa','..awa..','..a.a..'],
  ['.....aa','...aawa','..aawab','.aawabb','.aaabb.','aa.....','a......'],
  ['....aa.','..aabb.','aaawaa.','.baaa..','..baaa.','...bba.'],
  ['...w...','..waw..','.waaaw.','waabaaw','awbbbaa'],
  ['.aa..a.','a.wa..a','a.awa.a','a..aw.a','.a..aa.'],
  ['aaawaaa','awwwwba','aaawbba','.aabwa.','..aaa..','...a...'],
  ['.a...a.','awa.awa','.a.a.a.','..awa..','...a...'],
  ['.a..a..','aw.awa.','...aa.a','..aawa.','.aawwa.','.aaaaa.'],
  ['.....aw','...aaw.','.aaaw..','..aaaw.','....awb']
 ];
 function rune(g,mask,x,y,n,a,b){
  const startX=x-Math.floor(mask[0].length*n/2),startY=y-Math.floor(mask.length*n/2);
  for(const border of [1,0])mask.forEach((row,j)=>[...row].forEach((ch,i)=>{
    if(ch==='.')return;
    g.fillStyle=border?ink:ch==='w'?cream:ch==='b'?b:a;
    g.fillRect(startX+i*n-border,startY+j*n-border,n+2*border,n+2*border);
  }));
 }
 function icon(name,d,skill){
  const c=document.createElement('canvas');c.width=c.height=48;
  const m=c.getContext('2d');m.imageSmoothingEnabled=false;
  const t=d?.tier??skill??d.icon;
  const hue=skill!=null?(skill<6?'#5dccf7':'#ffcf5f'):['#e59e69','#8cb7fa','#ffdc6c','#89dddf','#a5d57f','#ef7852','#cea6ff','#fff097'][t%8];
  for(const [r,color] of [[23,ink],[21,hue],[19,'#1e3844']]){
   m.fillStyle=color;m.fillRect(24-r,29-r,r*2,r*2-10);m.fillRect(29-r,24-r,r*2-10,r*2);
   m.fillRect(26-r,26-r,r*2-4,r*2-4);
  }
  if(skill!=null)rune(m,seals[skill],24,24,4,hue,skill<6?'#3786c3':'#b85434');
  else{
   const image=IMG['icons'+d.icon];
   m.drawImage(image,6,6,36,36);
   const motif=/Flor|Semente/.test(name)?2:/Mapa|Carta/.test(name)?4:/Pérola|Cristal|Coração/.test(name)?6:8;
   if(d.category==='Jornada')rune(m,seals[motif],37,37,2,hue,'#9c563d');
   else if(d.tier!=null)for(let i=0;i<=d.tier;i++){m.fillStyle=cream;m.fillRect(9+i*4,41,3,2)}
  }
  c.setAttribute('aria-hidden','true');return c;
 }
 // Uma única máscara de 160 × 70 para sombras sobre o piso, sob os atores.
 let cloud;
 function cloudShade(sky){
  if(sky.inside||sky.night>.8||sky.rain>.65||options.weather===false)return;
  if(!cloud){
   cloud=document.createElement('canvas');cloud.width=160;cloud.height=70;
   const g=cloud.getContext('2d');
   for(const [x,y,r] of [[24,41,20],[46,32,29],[70,44,21],[94,31,30],[119,43,23],[137,39,19]]){
    const layer=g.createRadialGradient(x,y,1,x,y,r);
    layer.addColorStop(0,'#13234c');layer.addColorStop(.58,'#14274be8');layer.addColorStop(1,'#13234c00');
    g.fillStyle=layer;g.fillRect(x-r,y-r,r*2,r*2);
   }
  }
  ctx.save();ctx.globalAlpha=.16*(1-sky.night)*(1-sky.rain);
  const drift=options.motion===false?0:runtime.time*8+sky.windTime*18;
  for(let i=0;i<3;i++){
   const x=(i*631+drift-runtime.camX+5100)%Math.max(1900,VW+640)-640;
   const y=(i*359-runtime.camY+3200)%Math.max(960,VH+280)-280;
   if(x<VW&&y<VH)ctx.drawImage(cloud,Math.round(x),Math.round(y),640,280);
  }
  ctx.restore();
 }
 function light(a){
  if(!skyPower())return;
  const sky=skyState(),wood=['forest','bosque','templepath','jardins','vale'].includes(state.area);
  cloudShade(sky);
  if(!wood&&!a.room&&!skyVaults.has(state.area))return;
  const shade=Math.max(0,1-sky.night*.92-sky.rain);
  if(!a.room&&shade<.08)return;
  const t=options.motion===false?0:runtime.time;
  ctx.save();ctx.translate(-Math.round(runtime.camX),-Math.round(runtime.camY));
  if(wood){
   ctx.fillStyle='#09283728';ctx.fillRect(runtime.camX,runtime.camY,VW,VH);
   for(const p of a.props){
    if(!/tree|willow|pine/.test(p.img)||p.base<runtime.camY-100||p.base>runtime.camY+VH+160||
     p.x<runtime.camX-p.w-220||p.x>runtime.camX+VW)continue;
    const x=p.x+p.w*.63,y=p.base;
    ctx.fillStyle='#102a3430';
    for(let i=0;i<6;i++){
     ctx.beginPath();
     ctx.ellipse(x+i*12,y+4+Math.sin(i*2+t*.7)*16,p.w*(.17+i*.012),17,0,0,Math.PI*2);ctx.fill();
    }
   }
  }
  const height=a.room?260:wood?430:620;
  const v=a.room?[59,356,605,899]:Array.from({length:7},(_,i)=>i*342+56);
  for(const u of v){
   if(u>runtime.camX+VW||u<runtime.camX-400)continue;
   const x=u+(wood?Math.sin(t*.36+u)*20:0),y=a.room?68:Math.floor(runtime.camY/height)*height;
   for(let j=0;j<(a.room?1:3);j++){
    const o=y+j*height;
    if(a.room&&shade>.05){
     // A projeção acompanha o feixe e a cor do vidro da oficina ou da corte.
     ctx.save();ctx.translate(x+58,193);ctx.transform(1,0,.45,.75,0,0);
     ctx.globalAlpha=.15*shade;
     ctx.fillStyle=state.area==='room2'?'#ff994c':/^room[348]$/.test(state.area)?'#8de4ff':'#ffe1a6';
     for(let i=-1;i<=1;i++){
      ctx.fillRect(i*17-7,0,14,18);ctx.fillRect(i*17-7,22,14,24);
      ctx.fillRect(i*17-7,-10,14,7);ctx.fillRect(i*17-4,-15,8,5);
     }
     ctx.restore();
    }
    const color=wood?'255,253,171':a.room?'255,195,106':'161,208,255';
    const g=ctx.createLinearGradient(0,o,0,o+height);
    g.addColorStop(0,'rgba('+color+',0)');
    g.addColorStop(.38,'rgba('+color+','+(a.room?.16:.115*shade)+')');g.addColorStop(1,'rgba('+color+',0)');
    ctx.fillStyle=g;
    for(let i=0;i<3;i++){
     const b=x+[-24,13,28][i],w=[27,8,4][i];
     ctx.beginPath();ctx.moveTo(b,o);ctx.lineTo(b+w,o);ctx.lineTo(b+w*2+height*.45,o+height);ctx.lineTo(b+height*.45,o+height);ctx.fill();
    }
   }
  }
  ctx.restore();
 }
 function projectiles(){
  ctx.save();
  for(const b of runtime.bullets){
   const x=Math.round(b.x-runtime.camX),y=Math.round(b.y-runtime.camY-28);
   if(x< -35||y< -35||x>VW+35||y>VH+35)continue;
   const ally=!!b.ally;
   if(b.hero==='alice'){
     ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(b.vy,b.vx));ctx.fillStyle='#a52942';ctx.fillRect(-17,-3,10,6);
     ctx.fillStyle='#fff3be';ctx.fillRect(-15,-1,25,2);for(let i=0;i<5;i++)ctx.fillRect(7+2*i,-5+i,2,10-2*i);
     ctx.restore();continue;
   }
   if(!runtime.economy&&options.particles){
    const angle=Math.atan2(b.vy,b.vx);
    for(let i=1;i<=4;i++){
     const r=5-i,drift=options.motion?Math.sin(i*1.2+runtime.time*18)*4:0;
     ctx.fillStyle=ally?'#ffc142a0':'#fa6077a0';
     ctx.fillRect(x-Math.round(i*6*Math.cos(angle)+drift*Math.sin(angle))-r,
      y-Math.round(i*6*Math.sin(angle)-drift*Math.cos(angle))-r,2*r,2*r);
    }
   }
   rune(ctx,ally?seals[3]:seals[7],x,y,2,ally?gold:'#ff585b',ally?'#c45e34':'#9f387a');
   ctx.fillStyle=cream;ctx.fillRect(x-2,y-2,4,4);
  }
  ctx.restore();
 }
 return {icon,light,projectiles};
})();
