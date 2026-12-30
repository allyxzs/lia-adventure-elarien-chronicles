'use strict';
// Camadas de movimento derivadas da folha aprovada de 96 × 112. As coordenadas
// das juntas estão no espaço da célula. A simulação fornece o tempo e o alvo.
const travelers308 = (() => {
  const { round, floor, sin, cos, PI } = Math;
  const tau = PI * 2;
  const ink = '#1d121e', warm = '#ffdfa2', white = '#fffbe2';
  // ponto de apoio, corte do casaco, articulação do braço, bota, dobra, olhos.
  // A paleta adicional cobre o tecido no verso dos membros durante a passada.
  const rigs = {
    luccas: { hip:49, hem:72, arm:43, foot:[39,97,19], cloth:['#231b27','#39313c','#514753'],
      sleeve:['#bebac7','#fffafa','#9a4529'], eye:[40,54,31], blink:'#9a4c2e', accent:'#85e0fb',
      stride:112, bounce:3, drift:1, tail:36, period:2.4 },
    dani: { hip:54, hem:81, arm:52, foot:[49,99,17], cloth:['#201522','#392738','#554052'],
      sleeve:['#5b142d','#8e2447','#392738'], eye:[39,53,29], blink:'#b06643', accent:'#ef88d8',
      stride:100, bounce:2, drift:3, tail:37, period:3.1 },
    alice: { hip:50, hem:78, arm:51, foot:[44,94,21], cloth:['#142134','#253759','#43527a'],
      sleeve:['#e2b9a7','#fff3df','#e8a27d'], eye:[45,58,31], blink:'#f5b994', accent:'#ff9473',
      stride:98, bounce:4, drift:4, tail:40, period:2.1 },
    julia: { hip:49, hem:77, arm:48, foot:[40,96,21], cloth:['#2b261f','#464838','#68624a'],
      sleeve:['#b99e81','#fff0dc','#a24d30'], eye:[38,53,31], blink:'#9c492b', accent:'#99efac',
      stride:104, bounce:3, drift:5, tail:36, period:2.7 }
  };
  // Máscara das mãos em repouso e forro da manga de perfil. O recorte de
  // braços elevados não deve deixar uma segunda mão na cintura.
  const sleeves = {
    luccas:[39,58,77,40,49,63,'#f2eae8','#372836'],
    dani:[39,56,80,50,60,66,'#64152d','#69182c'],
    alice:[42,60,77,46,56,64,'#91182b','#b22b36'],
    julia:[40,56,80,42,51,65,'#47311d','#543627']
  };
  function raisedSleeves(g,id,im,x,y,end,side,both,leftArm) {
    const [l,r,hem,s,e,belt,base,lining]=sleeves[id];
    const dyed=dyed310.has(im),colors=fabrics310[id];
    const shirt=dyed?colors[3]:base,pants=dyed?colors[2]:lining;
    if(side){
      g.drawImage(im,0,43,96,end-43,x,43+y,96,end-43);
      rect(g,x+s,54+y,e-s,hem-54,ink);
      rect(g,x+s+2,54+y,e-s-2,belt-54,shirt);
      rect(g,x+s+2,belt+y,e-s-2,hem-belt,pants);
      if(id==='alice')rect(g,x+s+2,y+76,e-s-2,2,'#fce0bb');
      if(id==='luccas')line(g,x+s+2,y+66,x+e,y+58,3,'#483a40');
      return;
    }
    const a=both||leftArm?l:0,b=both||!leftArm?r:96;
    g.drawImage(im,0,43,96,13,x,43+y,96,13);
    g.drawImage(im,a,56,b-a,hem-56,x+a,56+y,b-a,hem-56);
    if(end>hem)g.drawImage(im,0,hem,96,end-hem,x,y+hem,96,end-hem);
    // Preserva a silhueta das costas à esquerda da mão levantada.
    if(a&&id!=='luccas'){
      const w=id==='alice'?33:id==='julia'?29:30;
      g.drawImage(im,0,56,w,hem-56,x,56+y,w,hem-56);
    }
    if(id==='alice'||id==='julia'){
      const color=dyed?shirt:id==='alice'?'#922338':'#573721';
      for(let j=0;j<9;j++){
        if(a)rect(g,x+a-1-j/2,y+hem-9+j,2+floor(j/2),1,color);
        if(b<96)rect(g,x+b-1,y+hem-9+j,2+floor(j/2),1,color);
      }
    }
    if(a)rect(g,x+a,y+56,2,hem-56,ink);
    if(b<96)rect(g,x+b-1,y+56,2,hem-56,ink);
  }
  // Pesos em centésimos. O contato ocupa a entrada do quinto desenho.
  const timings = {
    idle:[27,20,9,4,12,17,11], walk:[13,11,13,13,13,11,13,13],
    run:[10,8,11,10,11,10,8,11,10,11], dodge:[10,13,17,22,16,12,10],
    attack:[12,11,9,8,7,11,13,12,10,7], skill:[10,11,11,8,8,7,7,8,9,8,7,6],
    charge:[16,15,19,16,15,19], hurt:[15,24,22,18,12,9], fall:[8,11,10,8,8,8,11,13,23],
    talk:[28,9,11,14,21,9,8], interact:[18,20,13,22,16,11], victory:[13,19,12,21,17,18],
    defend:[15,20,15,15,20,15], rest:[22,28,22,28]
  };
  function sample(action,phase) {
    const weights=timings[action]||timings.idle;
    const t=Math.max(0,Math.min(1,phase))*100;
    let start=0,i=0;
    while(i<weights.length-1 && t+1e-8>=start+weights[i])start+=weights[i++];
    return {i,p:start/100};
  }
  function rect(g,x,y,w,h,col){
    g.fillStyle=col;g.fillRect(round(x),round(y),w,h);
  }
  // Trama em degraus. Sem antialias nas diagonais de membros e armas.
  function line(g,x,y,u,v,w,col) {
    const steps=Math.ceil(Math.max(Math.abs(u-x), Math.abs(v-y))/2)||1;
    g.fillStyle=col;
    for(let i=0;i<=steps;i++)g.fillRect(round(x+(u-x)*i/steps)-floor(w/2),round(y+(v-y)*i/steps)-floor(w/2),w,w);
  }
  function joint(g,x,y,u,v,w,palette,near) {
    line(g,x,y,u,v,w+3,ink);
    line(g,x,y,u,v,w,palette[near?1:0]);
    if(near)line(g,x+2,y,u+2,v,2,palette[2]);
  }
  // O calçado vem do perfil, inclusive no contrapé. A sola fica presa ao chão no apoio.
  function leg(g,r,im,turn,run,bob,near) {
    const a=sin(turn), b=cos(turn), length=run?23:14;
    const x=r.hip+round(a*length);
    const rise=round(Math.max(0,b)*(run?14:8));
    const base=110-rise-(run?round(Math.max(0,Math.abs(a)-.68)*8):0);
    const knee=r.hip+round(a*length*.58+Math.max(0,b)*(run?10:6));
    const mid=round((r.hem+bob+base-6)/2)-round(Math.max(0,b)*5);
    const [fx,fy,w]=r.foot;
    joint(g,r.hip,r.hem+bob-3,knee,mid,9,r.cloth,near);
    joint(g,knee,mid,x,base-10,8,r.cloth,near);
    g.drawImage(im,fx,fy,w,110-fy,x-7,base+fy-110,w,110-fy);
  }
  // Cada braço contém manga, dobra e mão. A posição da mão alimenta o desenho do equipamento.
  function arm(g,r,x,y,swing,lift,near) {
    const [shade,lit,skin]=r.sleeve;
    const elbowX=round(x+swing*.62-3), elbowY=round(y+12-lift*.48);
    const hand=[round(x+swing),round(y+23-lift)];
    joint(g,x,y,elbowX,elbowY,8,[shade,lit,white],near);
    joint(g,elbowX,elbowY,hand[0],hand[1],6,[shade,skin,skin],near);
    const [hx,hy]=hand;
    rect(g,hx-3,hy-4,7,9,ink);rect(g,hx-4,hy-2,9,5,ink);
    rect(g,hx-2,hy-3,5,7,near?skin:shade);
    rect(g,hx-3,hy-2,7,5,near?skin:shade);
    if(near){
      rect(g,hx-2,hy-2,2,3,r.blink);
      rect(g,hx-3,hy+1,2,2,skin);
      rect(g,elbowX-3,elbowY-2,7,2,lit);
    }
    return hand;
  }
  function cloth(g,id,im,trail,bob){
    if(id==='dani'){
      // A cauda do vestido cobre a coxa que recua, sem arrastar a bota.
      for(let j=0;j<6;j++){
        const y=75+5*j,x=round(trail*j/5);
        g.drawImage(im,26,y,22,6,26+x,y+bob,22,6);
      }
    }
  }
  function sideWalk(g,id,r,p,run,bob,trail,skin){
    const im=dress310(IMG[id+1] || IMG[id+0],id,skin);
    const turn=p*tau, reach=sin(turn)*(run?19:14);
    const push=round((run?3:1)*Math.abs(sin(turn)));
    leg(g,r,im,turn+PI,run,bob,false);
    arm(g,r,r.arm+4+push,52+bob,reach,run?14+reach*.42:6+reach*.28,false);
    leg(g,r,im,turn,run,bob,true);
    cloth(g,id,im,trail,bob);
    // O perfil de corrida contribui com a cabeleira solta. As mechas das costas
    // e a capa reagem um pouco depois de cada impulso.
    const fast=run && IMG[id+3];
    const first=fast?dress310(IMG[id+3],id,skin):im;
    const top=fast?47:46;
    raisedSleeves(g,id,im,push,bob,r.hem+3,true);
    g.drawImage(first,0,0,96,top,fast?push-6:push,bob,96,top);
    if(id!=='luccas'){
      const end=id==='julia'?79:id==='alice'?64:63;
      const hair=id==='julia'&&!fast?im:first;
      for(let y=top;y<end;y+=4){
        const w=fast?r.tail+4:r.tail;
        const dx=(fast?-6:0)+push+round(trail*(y-top)/(end-top));
        g.drawImage(hair,0,y,w,5,dx,y+bob,w,5);
      }
    }
    arm(g,r,r.arm+push,52+bob,-reach,run?14-reach*.42:6-reach*.28,true);
  }
  function face(g,r,blink,speak,dx,dy) {
    const [left,right,top]=r.eye;
    if(blink){
      for(const x of [left,right]){
        rect(g,x-1+dx,top+dy,6,6,r.blink);
        rect(g,x-1+dx,top+3+dy,6,2,ink);
        rect(g,x+dx,top+4+dy,4,2,ink);
      }
    }
    if(speak){
      const x=round((left+right)/2)+dx, y=top+10+dy;
      rect(g,x-2,y,5,3,'#652b32');rect(g,x-1,y+2,3,1,'#de7a74');
    }
  }
  function pose(g,id,r,action,dir,p,i,bob,trail,thrust,opts){
    const side=dir==='right'||dir==='left',back=dir==='up';
    const motion=opts.motion!==false;
    const item=action==='interact', jump=action==='victory';
    const strike=action==='attack'||action==='skill'||action==='charge';
    const walk=action==='walk'||action==='run';
    const dash=action==='dodge';
    const force=motion?thrust:0;
    const advance=side?round(force*(id==='luccas'?8:4)):0;
    const bend=item?round(7*sin(PI*p)):action==='rest'?4:0;
    const head=jump?-round(6*sin(PI*p)):action==='hurt'?round(5*sin(PI*p)):bend;
    const im=dress310(IMG[id+(side?1:back?2:0)]||IMG[id+0],id,opts.skin);
    if(!im)return null;
    if(walk && side) {
      sideWalk(g,id,r,p,action==='run',bob,trail,opts.skin);
      return null;
    }
    if(side&&dash&&IMG[id+3]){
      g.drawImage(dress310(IMG[id+3],id,opts.skin),0,bob);
      return null;
    }
    const pivot=id==='dani'?91:80;
    const split=id==='alice'?(back?45:52):48;
    const stride=walk?sin(tau*p):0;
    const weight=round(stride*(action==='run'?2:1));
    const sway=motion&&action==='idle'?[0,0,1,1,1,0,-1][i]:0;
    const lean=advance+weight+sway,dy=bob+head;
    // Torso e sola usam destinos separados. A faixa de sobreposição permanece
    // por baixo da roupa, mesmo em uma aterrissagem com a perna recolhida.
    const legs=walk&&(id!=='dani'||!back);
    for(const left of [true,false]){
      const start=left?0:split,width=left?split:96-split;
      const f=left?-stride:stride, d=legs?round(Math.max(0,f)*(action==='run'?8:5)):0;
      const y=pivot;
      g.drawImage(im,start,y,width,112-y,start+(side?0:round(f*1.6)),y-d,width,112-y);
    }
    const upper=46, end=pivot+Math.max(0,-dy)+1;
    const gesture=strike||jump||action==='defend'||item||action==='talk';
    const lifted=walk&&Math.abs(stride)>.25;
    if(!back&&(gesture||lifted))raisedSleeves(g,id,im,lean,dy,end,side,jump||id==='dani'&&strike,lifted&&stride<0);
    else g.drawImage(im,0,upper-3,96,end-upper+3,lean,upper-3+dy,96,end-upper+3);
    const nod=!motion?0:action==='idle'&&i===3?1:action==='talk'||item?round(sin(tau*p)):0;
    const hx=lean+(side?nod:0),hy=dy+nod;
    g.drawImage(im,0,0,96,upper,hx,hy,96,upper);
    if(!side&&!back)face(g,r,(action==='idle'&&i===3)||action==='hurt'&&i<3||action==='rest',
      action==='talk'&&[1,3,5].includes(i),hx,hy);
    if(motion&&id!=='luccas'&&trail){
      // Ondulação do contorno exterior, com o centro da cabeça preservado.
      const left=side?r.tail:id==='alice'?31:32;
      const bottom=id==='julia'?46:60;
      for(let y=26;y<bottom;y+=5){
        const slide=round(trail*(y-26)/(bottom-26));
        if(slide<0)g.drawImage(im,0,y,left,5,hx+slide,y+hy,left,5);
        if(slide>0&&!side)g.drawImage(im,65,y,31,5,hx+65+slide,y+hy,31,5);
      }
    }
    if(walk&&!side&&!back){
      for(const k of [-1,1]){
        const f=Math.max(0,k*stride);
        if(f>.25)arm(g,r,48+k*12+lean,54+dy,k*(3+3*f),f*8,true);
      }
    }
    let hand=null;
    if(gesture&&!back){
      const up=jump?28+7*sin(PI*p):strike?14+force*6:action==='defend'?17:item?3:7+sin(tau*p)*2;
      const forward=side?strike?12+force*10:jump?18:9:jump?13:strike?8+force*3:5;
      const x=(side?r.arm:60)+lean;
      hand=arm(g,r,x,53+dy,forward,up,true);
      if((jump||id==='dani'&&strike)&&!side)arm(g,r,36+lean,53+dy,-forward,up,true);
    }
    return hand;
  }
  function spark(g,x,y,c,s=2) {
    rect(g,x-1,y-s,2,2*s+1,c);rect(g,x-s,y-1,2*s+1,2,c);rect(g,x-1,y-1,2,2,white);
  }
  function armament(g,id,r,action,dir,p,thrust,hand,opts){
    const cast=action==='skill',hold=action==='charge',late=p>.82;
    const side=dir==='left'||dir==='right',up=dir==='up',back=up?-1:1;
    // De costas, a empunhadura fica na mão visível junto ao quadril.
    const x=hand?.[0]??(id==='luccas'?62:id==='alice'?61:70);
    const y=hand?.[1]??(id==='luccas'||id==='alice'?72:59);
    const color=r.accent;
    const angle=side?0:up?-PI/2:PI/2;
    const f=hold ? .24+sin(p*tau)*.12 : thrust;
    const fx=opts.particles!==false;
    const active=p>=.4&&p<.7&&!hold;
    const big=cast||opts.charged;
    if(late&&!hold)g.globalAlpha*=.58;
    if(id==='luccas'){
      const theta=angle+(side?(.23*f-.23):up ? .34 : .17);
      const dx=cos(theta),dy=sin(theta)*(side?1:.65);
      const len=round((big?74:57)+f*17);
      const tx=x+dx*len,ty=y+dy*len;
      line(g,x-36*dx,y-36*dy,tx,ty,6,ink);
      line(g,x-35*dx,y-35*dy,tx,ty,3,'#ac6840');
      for(let i=0;i<14;i++){
        line(g,tx-dx*i-dy*(i*.38),ty-dy*i+dx*(i*.38),
          tx-dx*i+dy*(i*.38),ty-dy*i-dx*(i*.38),3,i<12?color:warm);
      }
      line(g,tx,ty,tx-dx*10,ty-dy*10,2,white);
      for(let i=0;i<4;i++)line(g,x+dx*(6+i*3)-dy*3,y+dy*(6+i*3)+dx*3,
        x+dx*(6+i*3)+dy*3,y+dy*(6+i*3)-dx*3,2,warm);
      if(active&&fx)for(const s of [-1,1])line(g,x+dx*(len-42)+dy*9*s,y+dy*(len-42)-dx*9*s,
        tx-dx*5+dy*8*s,ty-dy*5-dx*8*s,2,color);
    } else if(id==='alice'){
      // A corda recua enquanto prepara. As flechas reais nascem no resolveSwing.
      g.save();g.translate(x,y);g.rotate(angle);
      const draw=active?0:round(7+15*(hold?1:Math.max(0,1-p/.4)));
      for(const k of [-1,1]){
        line(g,-10,k*25,-draw,0,1,white);
        for(let i=0;i<=12;i++){
          const ex=round(-i*i*.09);
          rect(g,ex-2,k*i*2-2,6,5,ink);rect(g,ex-1,k*i*2-1,4,4,i>9?warm:'#ae5029');
        }
      }
      if(p<.4||hold)for(const k of cast?[-1,-.5,0,.5,1]:[0]){
        line(g,-draw,0,23,k*10,2,white);
        line(g,22,k*10,17,k*9-3,2,color);line(g,22,k*10,17,k*9+3,2,color);
      }
      if(fx&&active)spark(g,4,0,color,6);
      g.restore();
    } else {
      const radius=27+round(f*(big?38:19));
      const n=big?10:6;
      for(let i=0;i<n;i++){
        const a=tau*(i/n+p*.14),u=48+cos(a)*radius,v=78+sin(a)*radius*.46;
        if(fx||i%2===0)spark(g,u,v,color,active?5:3);
        if(active&&fx){
          rect(g,u-5,v-4,4,4,'#af4494');
          rect(g,u+2,v-4,4,4,'#ffb4e8');
        }
      }
      for(const k of side?[1]:[-1,1]){
        const u=48+k*(x-48);
        for(let i=0;i<5;i++){
          const a=tau*(p+i/5);rect(g,u+cos(a)*6-2,y+sin(a)*6-2,5,5,color);
        }
        spark(g,u,y,warm,4);
      }
    }
  }
  function draw(g,id,action,dir,phase,x,y,options={}){
    let r=rigs[id];if(!r||!IMG[id+0])return false;
    const set=fabrics310[id];
    if((options.skin||outfit310(id))===set[0])
      r={...r,sleeve:[set[2],set[3],r.sleeve[2]],cloth:[set[2],set[2],set[3]]};
    const motion=options.motion!==false;
    const {p,i}=sample(action,motion?phase:['idle','talk','rest'].includes(action)?0:phase);
    const walk=action==='walk'||action==='run', dash=action==='dodge';
    const striking=['attack','skill','charge'].includes(action);
    const thrust=p<.4?[-.05,-.22,-.32,.3][i]||0:Math.max(0,1-(p-.4)*1.9);
    const bob=!motion?0:action==='idle'?[0,-1,-2,-2,-1,0,1][i]:walk?-round(Math.abs(sin(p*tau))*(action==='run'?r.bounce+2:r.bounce)):
      dash?-round(sin(PI*p)*9):striking?round(-thrust*3):round(sin(p*tau));
    const trail=motion?round(sin(p*tau-.6)*r.drift):0;
    g.save();
    g.imageSmoothingEnabled=false;
    g.translate(round(x),round(y));
    if(dir==='left')g.scale(-1,1);
    if(action==='fall'){
      const t=motion?Math.min(1,p/.73):1;
      g.translate(round(t*41),round(-t*18));
      g.rotate(-PI*.5*t);
    }
    if(action==='hurt'&&motion){
      const recoil=round(sin(PI*p)*6);
      if(dir==='left'||dir==='right')g.translate(-recoil,0);
      else g.translate(0,dir==='down'?-recoil:recoil);
    }
    g.translate(-48,-110);
    if(dash&&motion&&options.particles!==false){
      for(let j=0;j<3;j++)line(g,11,62+j*12,round(15-25*sin(PI*p)),62+j*12,2,r.accent);
    }
    if(id==='julia'){
      if((options.skin||skin309())==='forest')
        pose(g,id,r,action,dir,p,i,bob,trail,thrust,options);
      else body309(g,action,dir,p,i,bob,motion,options.skin);
      fireDance309(g,action,dir,p,bob,options);
      g.restore();
      return true;
    }
    const hand=pose(g,id,r,action,dir,p,i,bob,trail,thrust,options);
    if(striking)armament(g,id,r,action,dir,p,thrust,hand,options);
    if(action==='defend'&&options.particles!==false)for(let i=0;i<3;i++){
      const a=tau*(p*.25+i/3);
      spark(g,48+cos(a)*34,75+sin(a)*18,r.accent,3);
    }
    g.restore();
    return true;
  }
  return {draw,sample,timings,rigs};
})();
