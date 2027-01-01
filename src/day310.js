'use strict';
// O dia dura 480 segundos de simulação. O marco zero é a hora de sair de casa.
function daylight310(s) {
  const h=s.hour, ease=skyEase;
  s.minute=(300+Math.floor(h*3))%1440;
  s.period=h<40?0:h<140?1:h<240?2:h<310?3:4;
  s.periodName=[ptBR.weather_aurora,ptBR.weather_dia,ptBR.sky_afternoon,ptBR.weather_entardecer,ptBR.weather_noite][s.period];
  s.dawn=1-ease(h/62)+ease((h-424)/56);
  s.evening=ease((h-204)/56)*(1-ease((h-265)/64));
  s.gold=s.dawn+s.evening;
  s.night=ease((h-270)/63)*(1-ease((h-433)/47));
  s.warm=ease((h-108)/65)*(1-ease((h-214)/61));
  s.twilight=1-ease(h/34)+ease((h-440)/40);
  s.lamps=Math.max(s.night,ease((h-256)/50)*(1-ease((h-440)/40)),s.twilight*.66);
}
function hour310(m){
  return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
}
// Miniatura circular em 60 px, inclusive no modo econômico. Uma atualização por minuto do jogo.
function dial310(s){
  const art=$('sun-dial'),stamp=s.minute+'-'+(s.rain>.2)+'-'+(options.motion!==false);
  if(art.dataset.stamp===stamp)return;
  art.dataset.stamp=stamp;
  const time=hour310(s.minute);
  $('sun-time').textContent=time;
  $('sun-period').textContent=s.periodName;
  $('day-panel').title=s.periodName+' · '+time;
  const g=art.getContext('2d');
  const palettes=[
    ['#564583','#c25680','#fc9060','#ffd375','#49334e','#774854'],
    ['#256bb2','#49a9e6','#80d3ef','#ffecac','#184b5c','#478a70'],
    ['#237ab8','#47ace2','#ffcd84','#ffe5a3','#39455c','#56896e'],
    ['#3e306d','#84467e','#eb6c57','#ffb742','#27213e','#61405b'],
    ['#100e38','#211957','#393078','#635baa','#141432','#312c61']
  ];
  const p=palettes[s.period],night=s.period===4,round=Math.round;
  function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),w,h)}
  function orb(cx,cy,r,color){
    for(let y=-r;y<=r;y++){const u=round(Math.sqrt(r*r-y*y));box(cx-u,cy+y,u*2+1,1,color)}
  }
  g.clearRect(0,0,60,60);
  for(const [r,c,y] of [[30,'#271427',30],[29,'#985932',30],[28,'#ffe2a2',29],[26,'#893c29',30],[25,'#352037',30]]) orb(30,y,r,c);
  g.save();g.beginPath();g.arc(30,30,24,0,2*Math.PI);g.clip();
  for(let i=0;i<4;i++)box(5,5+i*10,50,i===3?22:10,p[i]);
  if(night)for(let i=0;i<32;i++)box(4+i*13%51,6+i*23%33,1+(i%7===0),1,options.motion&&Math.sin(s.hour*2+i*4)<-.24?'#abaadc':'#fff6cc');
  const u=night?(s.hour-310)/170:s.hour/310;
  const x=round(16+28*u),y=round(32-15*Math.sin(Math.PI*u));
  orb(x,y,9,night?'#899bfb55':'#fff79460');orb(x,y,7,night?'#fffbe1':'#fff6bf');
  if(night)orb(x+3,y-3,6,p[1]);
  const offset=options.motion?Math.floor(s.clock/3):0;
  for(let i=0;i<5;i++){
    const cx=(i*19+offset*(1+i%2))%66-6,cy=20+i*4;
    const col=s.rain>.2?'#8196b7':night?'#7c81c1':s.gold>.28?'#ffd899':'#e6fbff';
    box(cx-6,cy,15,2,col);box(cx-3,cy-2,7,2,col);box(cx,cy-3,3,1,col);
  }
  for(let j=0;j<50;j++){
    const a=34+round(5*Math.sin(j*.21)+4*Math.sin(j*.4+2)),b=40+round(3*Math.sin(.35*j+1));
    box(j+5,a,1,24,p[5]);box(j+5,b,1,24,p[4]);
    if(night&&j%6===0)box(j+5,b+3,2,1,'#ffdc6b');
  }
  for(const [x,y] of [[34,34],[39,30],[44,35]]){
    box(x-2,y,5,11,p[4]);for(let i=0;i<4;i++)box(x-i,y-4+i,i*2+1,1,p[4]);
    box(x,y+2,1,3,s.lamps>.4?'#ffcf5f':p[5]);
  }
  g.restore();
}
// Pontos de luz no plano do mapa. A tinta não depende do tamanho CSS do canvas.
function lanterns310(a,s){
  if(s.inside||s.lamps<.01)return;
  ctx.save();
  const high=skyPower(),t=options.motion?runtime.time:0;
  function light(x,y,r,cold=false) {
    x=Math.round(x-runtime.camX);y=Math.round(y-runtime.camY);
    if(x<-r||y<-r||x>VW+r||y>VH+r)return;
    const halo=ctx.createRadialGradient(x,y,1,x,y,r);
    halo.addColorStop(0,cold?'#89e7ff7a':'#ffe070b5');
    halo.addColorStop(.35,cold?'#5285f536':'#ff99244a');
    halo.addColorStop(1,'#ff8f3400');
    ctx.fillStyle=halo;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  ctx.globalAlpha=s.lamps;
  for(const p of a.props){
    if(p.img==='map2-lamp'||p.img==='forest-lanternpost'){
      const x=p.x+p.w*.5,y=p.y+p.h*.18;
      light(x,y,high?75+Math.sin(t*3+x)*3:42);
      ctx.fillStyle='#fff5b7';ctx.fillRect(Math.round(x-runtime.camX)-3,Math.round(y-runtime.camY)-3,6,7);
    }
  }
  const places=state.area==='village'?[
    [172,230,6],[276,230,6],[544,219,6],[630,215,2],[1344,232,11],
    [560,897,9],[1094,904,7],[1195,905,7],[1465,818,12],[1728,818,12],
    [799,710,5],[896,710,5]
  ]:[];
  for(const [x,y,w] of places){
    ctx.globalAlpha=s.lamps*(options.motion&&high?.92+.08*Math.sin(state.playSeconds*2+x):1);
    light(x,y,8*w);
    ctx.fillStyle='#ffdc72';
    for(const a of [-1,1])for(const b of [-1,1])ctx.fillRect(Math.round(x-runtime.camX+a*w-w*.67),Math.round(y-runtime.camY+b*w-w*.67),Math.round(w*1.28),Math.round(w*1.28));
  }
  if(high){
    ctx.globalAlpha=.62*s.lamps;
    light(state.x,state.y-40,134,true);
    if(a.campfire)light(a.campfire.x,a.campfire.y-26,155);
  }
  ctx.restore();
}
