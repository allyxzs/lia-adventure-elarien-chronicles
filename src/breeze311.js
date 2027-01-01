'use strict';
// O relógio da partida para no diálogo, na pausa e na troca de área.
// Os carimbos, as sementes e os índices de emissor são preparados fora do desenho.
const breeze311=(()=>{
  const {round,sin,cos,abs,max,min,floor}=Math;
  const windows=[59,356,605,899],trees=[],sources=[];
  const pool=new Float32Array(112*4);
  for(let i=0;i<pool.length;i++)pool[i]=((i+23)*.618033989+sin(i*1.319)*.38+2)%1;
  function stamp(type){
    const c=document.createElement('canvas');c.width=192;c.height=128;
    const g=c.getContext('2d');
    if(type==='beam'){
      const ramp=g.createLinearGradient(0,0,0,128);
      ramp.addColorStop(0,'#ffec9eaf');ramp.addColorStop(1,'#ffde8300');
      g.fillStyle=ramp;
      for(let i=0;i<128;i++){
        const x=round(i*.66);
        g.fillRect(x,i,36+round(i*.25),1);g.fillRect(x+48+round(i*.25),i,8,1);
      }
    }else{
      const tone=type==='cloud'?'#102843':type==='moon'?'#b3eaff':'#ffb43c';
      const ramp=g.createRadialGradient(96,64,0,96,64,63);
      ramp.addColorStop(0,tone);ramp.addColorStop(1,tone+'00');
      g.fillStyle=ramp;g.fillRect(0,0,192,128);
      if(type==='cloud'){
        g.globalAlpha=.72;g.drawImage(c,8,20,87,83);g.drawImage(c,90,28,105,85);
      }
    }
    return c;
  }
  const beam=stamp('beam'),shadow=stamp('cloud'),warm=stamp('warm'),moon=stamp('moon');
  let time=0,power=0,air=0,activity=1,count=0,forest=false,cold=false;
  const house=/house|shop|guild|forge|blacksmith|barn/;
  function prepare(a){
    forest=state.area==='forest'||state.area==='bosque';
    cold=state.area==='montanhas'||state.area==='ponte';
    trees.length=sources.length=0;
    for(const p of a.props){
      if(/cherry|pinkbush|willow/.test(p.img)||forest&&/tree|pine|twisted/.test(p.img))trees.push(p);
      if(/forge|blacksmith|brazier|falls/.test(p.img))sources.push(p);
    }
  }
  function begin(){
    power=options.motion?skyPower():0;
    time=power?state.playSeconds:0;
    let near=runtime.boss?.seen&&!runtime.boss.dead||runtime.arena;
    for(let i=0;!near&&i<runtime.enemies.length;i++){
      const e=runtime.enemies[i];
      if(!e.dead&&abs(e.x-state.x)<305&&abs(e.y-state.y)<260)near=true;
    }
    activity=near?.28:1;
    const s=skyState();
    air=power&&!s.inside?activity*(.8+s.wind*2.7+max(0,sin(time*.61-1.4))**8*1.9):0;
    count=options.particles&&power?floor((power===2?112:40)*activity):0;
  }
  function gust(x,y){
    const phase=x*.016+y*.009;
    return air*(sin(time*1.76+phase)+.38*sin(time*3.45+phase*.35));
  }
  function tree(p,img,w,h){
    const d=gust(p.x,p.y)*min(1.6,w/148);
    if(abs(d)<.51){ctx.drawImage(img,0,0,w,h);return}
    // Faixas com limites comuns em coordenadas de pixel. Os pés não se movem.
    const steps=power===2?9:6;
    for(let i=0;i<steps;i++){
      const y=round(i*h/steps),sy=round(i*img.height/steps);
      const dx=round(d*max(0,1-i/(steps*.71))**1.35);
      ctx.drawImage(img,0,sy,img.width,round((i+1)*img.height/steps)-sy,dx,y,w,round((i+1)*h/steps)-y);
    }
  }
  function awning(p,img,x,y){
    if(!air||!p.img.startsWith('m2-stall'))return false;
    const w=round(p.w),h=round(p.h),top=round(img.height*.43),edge=round(h*.43);
    ctx.drawImage(img,0,top,img.width,img.height-top,x,y+edge,w,h-edge);
    for(let n=0;n<9;n++){
      const u=round(n*img.width/9),a=round(n*w/9);
      const dy=round(abs(gust(p.x+n*21,p.y))*.72);
      ctx.drawImage(img,u,0,round((n+1)*img.width/9)-u,top,x+a,y+dy,round((n+1)*w/9)-a,edge);
    }
    return true;
  }
  function halo(x,y,r,alpha,coldLight){
    if(x< -r||x>VW+r||y< -r||y>VH+r)return;
    ctx.globalAlpha=alpha*(.89+.075*sin(time*3+x*.002+runtime.camX*.002)+.035*sin(time*6.8+y*.02));
    ctx.drawImage(coldLight?moon:warm,round(x-1.5*r),round(y-r),r*3,2*r);
  }
  function water(w,x,y,s){
    if(!power||w.w<100||w.h<90)return;
    const cx=round(x+w.w*.5+sin(time*.72)*13);
    const cy=round(y+min(122,w.h*.24));
    if(cx< -68||cx>VW+68||cy< -135||cy>VH+66)return;
    ctx.save();
    if(s.period===4)halo(cx,cy,65,.42*activity,true);
    ctx.fillStyle=s.period===4?'#b4dfff':s.gold>.45?'#ffcc7c':'#aff5f9';
    for(let i=0;i<19;i++){
      const u=sin(i*.66+time*1.95),dx=round(7*u+4*sin(i*2.3-time));
      const half=round((19-i*.7)*(1+.29*sin(time*1.37+i)));
      ctx.globalAlpha=(.24+.12*u)*activity;
      ctx.fillRect(cx+dx-half,cy+i*3,half*2,2);
    }
    ctx.restore();
  }
  function sky(s){
    const cx=runtime.camX,cy=runtime.camY;
    // Num mapa visto de cima, as nuvens projetam sua silhueta no chão.
    for(let k=0;k<2;k++){
      const span=790-k*245;
      ctx.globalAlpha=activity*(.14-.035*s.night);
      for(let j=0;j<4;j++){
        const x=(time*(9+8*k)-cx*(.24+k*.31)+j*621+12480)%(VW+span)-span;
        const y=(j*379+82+k*181-cy*(.3+k*.33)+10600)%(VH+284)-270;
        ctx.drawImage(shadow,round(x),round(y),span,round(span*.54));
      }
    }
    if(s.rain>.36||activity<1)return;
    const dusk=s.period===3,night=s.period===4;
    const x=round((time*(dusk?46:34)+VW*.26-cx*.26+7000)%(VW+540))-150;
    for(let i=0;i<(night?1:3);i++){
      const u=x-(i===1?31:i*22);
      const v=round(65+21*sin(time*.75+i*.9)-cy*.08%44+i*12);
      const wing=round((dusk?5:3)*sin(time*(dusk?10:5)+i));
      ctx.globalAlpha=.64;
      ctx.fillStyle=night?'#d3c3e7':'#23334d';
      ctx.fillRect(u,v,5,3);
      for(let j=1;j<=4;j++){
        const dy=round(wing*j*.25);
        ctx.fillRect(u-2*j,v+dy,2,3);ctx.fillRect(u+3+j*2,v+dy,2,3);
      }
      if(dusk){ctx.fillRect(u-5,v+wing,2,4);ctx.fillRect(u+8,v+wing,2,4)}
    }
  }
  function dust(a,s){
    const cx=runtime.camX,cy=runtime.camY,night=s.period===4,dusk=s.period===3;
    for(let i=0;i<count;i++){
      const n=i*4,seed=pool[n],rate=pool[n+1],u=pool[n+2],v=pool[n+3];
      const f=(time*(.12+rate*.12)+seed)%1;
      let x=(u*VW+time*(5+rate*10)-cx*.79+12600)%(VW+30)-12;
      let y=(v*VH+sin(time+seed*6)*6-cy*.83+9800)%(VH+24)-12;
      let color='#ffdb78',w=3,h=2;
      if(a.room){
        if(i%2===0)continue;
        x=windows[(i>>1)%4]+f*88+33*(u-.5)-cx;
        y=76+f*163-cy;
        color='#ffe9ac';
      }else if(i%7===0&&(a.campfire||sources.length)){
        const p=sources.length?sources[i%sources.length]:null;
        const spray=p?.img==='anim-falls-0';
        x=(p?p.x+p.w*.5:a.campfire.x)+(u-.5)*(spray?98:43)+sin(8*f)*5-cx;
        y=(p?p.y+p.h*(spray?.77:.64):a.campfire.y)-cy-(spray?sin(f*3.14)*17:f*69);
        color=spray?'#8ee8f8':'#ff9042';
      }else if(s.inside)continue;
      else if(s.rain>.12&&rate<s.rain){
        const r=(f*5)%1;
        if(r>.46)continue;
        color='#8ad5eb';w=round(2+17*r);y-=sin(6*r)*4;
      }else if(i%3===0&&trees.length){
        const p=trees[i%trees.length];
        x=p.x+p.w*u+13*sin(f*7+seed)+f*38-cx;
        y=p.y+p.h*(.17+.87*f)-cy;
        color=forest?'#c4dd74':'#ffa0ad';w=round(4+2*sin(f*12));h=3;
      }else if(cold&&options.weather){y=(y+time*(13+11*u))%VH;color='#c1e7f6'}
      else if(night&&a.waters?.length&&i%2===0){
        const q=a.waters[i%a.waters.length];
        x=q.x+q.w*u-cx;y=q.y+q.h*v-cy-f*16;color='#a3ddff';
      }else if(dusk||night){y-=f*42;color=i%2?'#d9fc63':dusk?'#ff9039':'#7ff7c3';w=h=3}
      else if(forest){color='#acf6bf';y-=f*29}
      else if(s.period===2)color='#ffedaf';
      if(x<0||y<0||x>VW||y>VH)continue;
      x=round(x);y=round(y);
      ctx.fillStyle=color;ctx.globalAlpha=sin(f*Math.PI)*.87*activity;
      ctx.fillRect(x,y,w,h);
      ctx.globalAlpha*=.21;ctx.fillRect(x-2,y-2,w+4,h+4);
    }
  }
  function ground(a){
    if(!power)return;
    const s=skyState(),cx=runtime.camX,cy=runtime.camY;
    ctx.save();
    if(!s.inside)sky(s);
    if(a.room){
      for(let i=0;i<4;i++){
        const x=windows[i]-cx,y=76-cy;
        halo(x,y,92,.28,true);
        ctx.globalAlpha=.55*(1-.59*s.night)*(.9+.1*cos(time+i));
        ctx.drawImage(beam,x-20,y,198,202);
      }
      halo(72-cx,279-cy,155,.39,false);halo(887-cx,279-cy,155,.39,false);
    }
    if(forest&&s.period<2){
      ctx.globalAlpha=activity*(.23+.045*sin(time));
      for(let i=0;i<3;i++)ctx.drawImage(beam,round(i*477-cx*.38%477+13*sin(time*.62+i)),-8,325,418);
    }
    if(a.campfire)halo(a.campfire.x-cx,a.campfire.y-cy-18,101,.31*activity,false);
    dust(a,s);
    ctx.restore();
  }
  // Folhas na margem superior. Desenhadas antes das entidades e dos avisos.
  function fringe(){
    if(!power||!forest||activity<1)return;
    ctx.save();
    ctx.globalAlpha=.54;
    for(let i=0;i<14;i++){
      const x=round(i*113-(runtime.camX*1.13)%113+gust(i*100,0));
      const y=round(-24+sin(i*3.1-runtime.camY*.006)*12);
      if(x>100&&x<VW-90)continue;
      ctx.drawImage(IMG['forest-fern'],x,y,56,54);
    }
    ctx.restore();
  }
  return {prepare,begin,ground,water,tree,awning,gust,fringe,house,get count(){return count},get activity(){return activity}};
})();
