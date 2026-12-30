'use strict';
const partners310={
  lia:{name:'Corujinha',kind:'Coruja'},
  lari:{name:'Mel',kind:'Ovelha'},
  luccas:{name:'Bruma',tip:'Siga as marcas até o baú fechado.',none:'Bruma não sentiu cheiro de tesouro por aqui.',kind:'Raposa polar',bond:'Bruma enrolou a cauda no seu tornozelo.',fur:'#9ed9f4',shade:'#4774aa',light:'#ebfbff'},
  dani:{name:'Amora',tip:'Siga as marcas até a flor de Elarien.',none:'Amora não encontrou flores de Elarien nesta área.',kind:'Coelha',bond:'Amora pediu carinho atrás das orelhas.',fur:'#ffaab8',shade:'#b15979',light:'#ffe9cb'},
  alice:{name:'Flecha',tip:'Siga as marcas até a saída livre mais próxima.',none:'Flecha não avistou uma saída livre.',kind:'Andorinha',bond:'Flecha pousou no seu pulso e cantou.',fur:'#468cd1',shade:'#263674',light:'#fff7cb',flies:true},
  julia:{name:'Fagulha',tip:'Siga as marcas até a fogueira.',none:'Fagulha não encontrou uma fogueira nesta área.',kind:'Dragão de brasa',bond:'Fagulha aqueceu as suas mãos.',fur:'#ff7632',shade:'#b93132',light:'#ffd75d',flies:true}
};
// Silhuetas em coordenadas inteiras. A ponta da cauda, as orelhas, a asa
// e o apoio das patas têm cadências independentes do movimento da câmera.
function partnerArt310(g,id,x,y,t,walking,attack,left,scale=2){
  const pet=partners310[id];if(!pet)return;
  g.save();g.translate(Math.round(x),Math.round(y));g.imageSmoothingEnabled=false;
  if(!travelers[id]){
    g.scale(scale*.47,scale*.47);
    const owl=id==='lia';
    ensemble308.pose(g,owl?'owl':'mel',owl?'fly':walking?'run':'idle',owl?(left?'left':'right'):'down',t*1.65%1,0,0);
    g.restore();return;
  }
  const {round,sin}=Math;
  const fox=id==='luccas',rabbit=id==='dani',bird=id==='alice',dragon=id==='julia';
  const {fur,shade,light}=pet,ink='#25182f';
  g.scale(left?-scale:scale,scale);
  const step=round(2*sin(t*16)),flap=round(4*sin(t*13)),twitch=round(2*sin(t*3));
  const jump=walking?round(Math.abs(sin(t*8))*(rabbit?5:2)):0;
  const lift=pet.flies?round(2*sin(t*5)):jump;
  g.translate(0,-lift-(attack?3:0));
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  function oval(x,y,w,h,c){
    for(let i=-h;i<=h;i++){
      const r=round(w*Math.sqrt(1-i*i/(h*h+.5)));
      rect(x-r,y+i,2*r+1,1,c);
    }
  }
  if(fox||dragon){
    for(let i=0;i<11;i++){
      const v=-6-round(i*i*.076)+round(twitch*i*.13);
      const r=dragon?1:1+Math.min(3,round(Math.sin(i*.31)*3));
      oval(-5-i,v,r+1,r+1,ink);oval(-5-i,v,r,r,i>=8?light:i<4?shade:fur);
    }
    if(dragon)flame309(g,-15,-12,t,.65);
  }else if(rabbit){oval(-10,-8,4,4,ink);oval(-10,-8,3,3,light)}
  else for(let i=0;i<11;i++){
    rect(-6-i,-7-round(i*.62),2,3,ink);rect(-6-i,-7+round(i*.38),2,3,shade);
  }
  if(!pet.flies)for(const k of [-1,1]){
    const dx=walking?k*step:0;
    rect(k*5-3+dx,-6,6,7,ink);rect(k*5-2+dx,-6,4,6,shade);rect(k*5-2+dx,-2,4,2,light);
  }
  oval(-2,-8,9,6,ink);oval(-2,-8,8,5,shade);oval(-2,-9,7,4,fur);oval(1,-6,5,3,light);
  if(pet.flies){
    for(let i=0;i<10;i++){
      const yy=-11+round((flap-4)*i*.24),len=10-i+(dragon?i%3:0);
      rect(-3-i,yy-1,2,len+1,ink);rect(-3-i,yy,1,len-1,dragon?light:shade);
      if(i<8)rect(-3-i,yy,1,2,fur);
    }
  }
  const bob=round(.65*sin(4*t))-(attack?1:0);
  g.translate(0,bob);
  if(!bird)for(const k of [-1,1]){
    const h=rabbit?11:fox?6:4;
    for(let i=0;i<h;i++){
      const u=5+4*k+round((rabbit?twitch*.19:k*.35)*i),w=i>=h-2?1:2;
      rect(u-w,-15-i,2*w+1,1,ink);
      if(i<h-1)rect(u-w+1,-15-i,2*w-1,1,dragon?light:i>1?'#ff9d9e':fur);
    }
  }
  oval(5,-12,7,6,ink);oval(5,-12,6,5,fur);oval(7,-10,5,3,light);
  rect(7,-14,3,4,ink);rect(8,-14,1,2,'#fff');
  if(t%3.2>3.04)rect(7,-14,3,3,fur);
  rect(4,-10,2,1,'#f18174');
  if(bird){rect(11,-12,4,2,'#ffc04d');rect(11,-10,2,1,shade);rect(5,-8,5,2,'#e65041')}
  else rect(11,-11,2,2,ink);
  if(rabbit){oval(0,-16,2,2,'#d83c7a');rect(-1,-17,2,2,'#ffe88f')}
  if(dragon){rect(-1,-17,3,3,shade);rect(-3,-19,3,3,light)}
  if(fox){rect(-2,-9,4,2,'#22468e');rect(0,-7,3,3,'#ffbe43')}
  if(attack){
    for(let i=0;i<3;i++){
      const x=14+i*4,y=-10+round(sin(i+t*17)*5);
      rect(x-1,y,3,1,light);rect(x,y-1,1,3,light);
    }
  }
  g.restore();
}
function littleFriend310(){
  const id=state.activeChar;
  if(!travelers[id])return null;
  let f=runtime.friend310;
  if(f?.id!==id||f.area!==state.area)
    f=runtime.friend310={id,area:state.area,x:state.x,y:state.y,beat:0,dir:state.dir};
  return f;
}
function follow310(dt){
  const f=littleFriend310();
  if(!f)return;
  f.beat=Math.max(0,f.beat-dt);
  const close=runtime.affection>0;
  const [hx,hy]=heading(),side=hx||-1;
  const dx=close?side*36:f.beat>0?hx*64:side*64;
  const dy=close?4:f.beat>0?hy*48+10:hy*12+12;
  const x=state.x+dx,y=state.y+dy;
  if(partners310[f.id].flies){
    f.moving=Math.hypot(x-f.x,y-f.y)>7;
    const gain=1-Math.exp(-dt*(f.beat>0?17:7));
    f.x+=(x-f.x)*gain;f.y+=(y-f.y)*gain;
  }else followTrail(f,x,y,dt,f.beat>0?340:207);
}
function queueFriend310(queue){
  const f=littleFriend310();if(!f)return;
  const air=partners310[f.id].flies,close=runtime.affection>0;
  const x=Math.round(f.x-runtime.camX),y=Math.round(f.y-runtime.camY);
  const flying=air?(close?45:76):0;
  groundShadow(x,y,air?12:19,5,.19);
  queue.push({k:f.y+flying,f:()=>{
    const t=options.motion?runtime.time:0;
    const left=close||(!runtime.moving&&!f.beat)?state.x<f.x:state.dir==='left';
    partnerArt310(ctx,f.id,x,y-flying,t,f.moving,f.beat>0,left);
    if(close&&!runtime.resting)bondHeart(x,y-flying-56);
  }});
}

// Uma pista aponta o rumo sem mover o herói, abrir o baú ou liberar uma passagem.
function scent310(id){
  const a=areaDef();
  const points=id==='luccas'?(a.chests||[]).filter((_,i)=>!flagList('chests').includes(i)):
    id==='dani'?(a.flowers||[]).filter((_,i)=>!flagList('flowers').includes(i)):
    id==='alice'?(a.exits||[]).filter(ex=>!exitLockReason(ex)):
    id==='julia'&&a.campfire?[a.campfire]:[];
  return points.reduce((best,p)=>!best||distance(state,p)<distance(state,best)?p:best,null);
}
function guide310(){
  const f=littleFriend310();
  if(!f||runtime.arena)return;
  closePanel();
  const pt=scent310(f.id),p=partners310[f.id];
  f.until=pt?state.playSeconds+9:0;
  toast(pt?p.name+' · '+p.tip:p.none,2400);
  if(pt)sfx.torch();
}
function drawGuide310(){
  const f=runtime.friend310;
  if(!f||f.id!==state.activeChar||f.area!==state.area||!(f.until>state.playSeconds)||runtime.cleanPhoto)return;
  const point=scent310(f.id);
  if(!point)return;
  const dx=point.x-state.x,dy=point.y-state.y;
  const distanceTo=Math.hypot(dx,dy);
  if(distanceTo<48){f.until=0;return}
  const nx=dx/distanceTo,ny=dy/distanceTo,phase=options.motion?runtime.time*2%1:.5;
  const tone=ensemble308.accent(f.id);
  ctx.save();
  for(let j=0;j<4;j++){
    const u=26+(j+phase)*21;
    if(u>distanceTo)break;
    const x=Math.round(state.x-runtime.camX+nx*u),y=Math.round(state.y-runtime.camY+ny*u);
    ctx.fillStyle='#17213b';ctx.fillRect(x-4,y-4,9,9);
    ctx.fillStyle=tone;ctx.fillRect(x-3,y-1,7,3);ctx.fillRect(x-1,y-3,3,7);
  }
  const x=Math.round(point.x-runtime.camX),y=Math.round(point.y-runtime.camY)-66;
  if(x>=12&&x<=VW-12&&y>=12&&y<VH)label('◆',x,y,tone);
  ctx.restore();
}
