'use strict';
// Os relógios de think / stepRush / damageEnemy continuam sendo a única fonte de tempo.
// Em particular, o disparo acontece na entrada de golpe, e o salto toca o piso aos 220 ms.
const creatures305 = (() => {
  const rows = new Map([...artOrder,'bordador'].map((k,i)=>[k,i]));
  const classic = {slime:56,slimeRoxo:62,boar:78,trunk:126,guardian:94,spirit:76,spider:54,bossanc:186};
  const native8 = new Set(['trunk','guardian','spider','spirit']);
  const jumping = new Set(['slime','slimeRoxo','mushjump','glassfrog']);
  const aerial = new Set(['moth','stonebat','lumespirit','spirit','stormcrow','heightserpent','mask','phoenix','griffinboss','spectre']);
  const swimming = new Set(['lumefish','misteel','ray','tideboss','leviathan','swan','clam']);
  const cardinal = ['down','left','up','right'];
  const bearing = {down:'s',left:'w',up:'n',right:'e'};
  const clock = new Map();
  const clamp = t=>Math.min(1,Math.max(0,t));
  function tracks(type) {
    if(clock.has(type)) return clock.get(type);
    const boss=!!patterns[type], jump=jumping.has(type), charge=type==='boar';
    const rate={stonebat:78,moth:85,griffinboss:88,stormcrow:82,raizlobo:93,mistwolf:90,
      spider:85,rootspider:91,quartzboss:196,bossanc:190,fraggolem:177,guardian:173,
      snail:202,tideboss:157,leviathan:145,clock:122,hound:86,elk:148,vael:142}[type]||118;
    const death=type==='bossanc'?2800:CREATURE_SETS[type]?1300:boss?1200:700;
    const prep=jump?440:type==='trunk'?1060:type==='bordador'?1250:ENEMY_DEFS[type].style==='caça'||ENEMY_DEFS[type].style==='alcateia'?380:830;
    const wait=boss?1060:charge?1450:660;
    const split=(duration,n)=>Array.from({length:n},(_,i)=>Math.round(duration*(i+1)/n)-Math.round(duration*i/n));
    const list=[];
    function add(id,frames,poses,loop,priority,next,events={},impact=null) {
      list.push({id,frames,poses,loop,priority,next,events,impact,anchor:[.5,1],
        dirs:native8.has(type)?cardinal.concat(['ne','nw','se','sw']):cardinal,
        duration:frames.reduce((a,b)=>a+b,0),interrupt:'simulação, dano, atordoamento ou derrota'});
    }
    const flutter=type==='moth'||type==='stonebat';
    add('idle',split(flutter?rate*5:rate*12,4),flutter?[0,2,1,3]:[0,1,0,1],true,0,['walk','alert','prepare']);
    add('walk',split(rate*4,4),[2,1,3,0],true,1,['idle','alert','prepare'],{0:'apoio',2:'apoio'});
    add('alert',split(boss?1250:340,4),[0,8,9,1],false,2,['idle','walk','prepare'],boss?{0:'sfx.boss'}:{});
    add('prepare',split(prep,4),[0,8,8,9],false,3,['strike'],boss?{0:'sfx.warning'}:{0:'aviso'});
    add('strike',[65,75,80,100],[10,10,11,13],false,4,['recover'],
      jump?{3:'aterrissagem'}:charge?{0:'início da varredura',3:'poeira'}:{0:'impacto ou disparo'},jump?3:0);
    add('recover',split(wait,4),[13,13,8,0],false,2,['idle','walk','prepare'],boss?{0:'guarda aberta'}:{});
    add('hurt',split(150,3),[12,12,13],false,6,['stun','simulação'],{0:'impacto'});
    add('stun',[112,136,112,136],[13,12,13,8],true,5,['simulação'],{0:'estrelas'});
    if(boss) add('phase',split(700,5),[0,8,9,8,1],false,7,['walk','prepare'],{0:'onda'});
    add('defeat',split(death,5),[12,13,14,14,15],false,8,[],{0:'queda',4:'dissipação'});
    clock.set(type,list);
    return list;
  }
  function frameAt(track,progress) {
    let t=clamp(progress)*track.duration;
    for(let i=0;i<track.frames.length;i++) {
      if(t<track.frames[i]) return i;
      t-=track.frames[i];
    }
    return track.frames.length-1;
  }
  function sample(e,t) {
    const id=e.dead?'defeat':e.hitT>0?'hurt':e.stun>0?'stun':e.phaseFlash>0?'phase':
      e.mode==='preparo'?'prepare':e.mode==='golpe'?'strike':e.mode==='alerta'?'alert':
      e.mode==='recuperação'&&e.wait>0?'recover':e.moving?'walk':'idle';
    const track=tracks(e.type).find(q=>q.id===id);
    let duration=track.duration/1000, left=e.wait;
    switch(id) {
      case 'prepare': duration=e.warningDuration||duration; break;
      case 'hurt': left=e.hitT; break;
      case 'phase': left=e.phaseFlash; break;
      case 'recover': if(e.longOpening) duration+=.46; break;
      case 'defeat': left=e.deadT; break;
    }
    const p=track.loop?(options.motion===false&&id==='idle'?0:(t+(e.phase||0))%duration/duration):
      clamp(1-(left??duration)/duration);
    return {track,p,frame:frameAt(track,p)};
  }

  // Células nativas de 64 px. Pés no pixel 59. Os olhos de âmbar, a cruz do templo
  // e o véu lilás vêm da direção de arte anterior. Não há filtro de interpolação.
  const handCache = new Map();
  function temple(type,dir,col) {
    const key=type+'/'+dir+'/'+col;
    if(handCache.has(key)) return handCache.get(key);
    const sheet=document.createElement('canvas');
    sheet.width=sheet.height=64;
    const g=sheet.getContext('2d'), ink='#20172d', light='#fff4ca', aqua='#75f6ed';
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
    function line(x,y,u,v,c,n=1) {
      const steps=Math.max(1,Math.abs(u-x),Math.abs(v-y));
      for(let i=0;i<=steps;i++) rect(x+(u-x)*i/steps,y+(v-y)*i/steps,n,n,c);
    }
    function orb(x,y,r,ry,c) {
      for(let i=-ry;i<=ry;i++) {
        const l=Math.round(r*Math.sqrt(1-i*i/(ry+.33)**2));
        rect(x-l,y+i,l*2+1,1,c);
      }
    }
    function block(x,y,w,h) {
      const half=Math.floor(w/2), l=x-half;
      rect(l+2,y,w-4,h,ink); rect(l,y+2,w,h-4,ink);
      rect(l+1,y+2,w-2,h-5,'#514454');
      rect(l+2,y+1,w-5,h-5,'#8f7872');
      rect(l+2,y+1,w-5,2,'#e5c79a');
      rect(l+1,y+3,2,h-7,'#bba086');
      rect(l+w-4,y+3,1,h-6,'#655762');
      rect(l+half-2,y+h-6,3,1,'#6d5a64');
    }
    const compass=bearing[dir]||dir;
    const dx=compass.includes('e')?1:compass.includes('w')?-1:0;
    const dy=compass.includes('n')?-1:compass.includes('s')?1:0;
    const back=dy<0, hit=col===12, prep=col===9, contact=col===10||col===11;
    const fall=col>=14, step=col===2?1:col===3?-1:0;
    const bob=col===1?-1:col===8?1:hit||col===13?3:0;
    const move=contact?4:prep?-2:hit?-2:0;
    const x=32+dx*move, y=30+bob+(fall?12:0);
    if(type==='guardian') {
      const chest=y+(contact?5:0);
      for(const sign of [-1,1]) {
        const leg=32+sign*(dx?6:8)+step*(dx?4:1)*sign;
        block(leg,41,10,13);
        block(leg+dx,49-Math.max(0,step*sign)*3,14,11);
      }
      block(x,chest-8,dx&&!dy?21:27,23);
      rect(x-10,chest-6,20,3,'#4f3746');
      rect(x-6,chest-3,12,11,'#64495a');
      rect(x-1,chest-3,3,10,'#d58935');
      rect(x-4,chest,9,3,'#ffd36a');
      if(back) {
        rect(x-4,chest-3,8,10,'#654c54');
        for(const s of [-1,1]) {
          line(x,chest-2,x+s*4,chest+2,'#fac168');
          line(x,chest+6,x+s*4,chest+2,'#fac168');
        }
      } else rect(x-1,chest-1,2,5,light);
      const headX=x+dx*3,headY=chest-22+(hit?2:0);
      block(headX,headY,19,17);
      if(!back) {
        rect(headX-7+dx*2,headY+6,14,6,ink);
        for(const s of [-1,1]) {
          const eye=headX+s*4+dx*3;
          rect(eye-1,headY+7,3,hit?1:3,prep||contact?'#ff5d4f':aqua);
          rect(eye-1,headY+7,2,1,light);
        }
      } else {
        line(headX-4,headY+6,headX,headY+9,'#524254');
        line(headX,headY+9,headX-2,headY+12,'#524254');
      }
      for(let i=-9;i<10;i++) {
        const moss=2+Math.round(1.5*Math.cos(i*1.5));
        rect(headX+i,headY-1,1,2+moss,'#38734b');
        rect(headX+i,headY-2,1,1+moss,'#91ba50');
      }
      line(headX-3,headY-1,headX-6,headY-5,'#7ec443',2);
      line(headX-3,headY-1,headX+1,headY-5,'#b7e964',2);
      for(const s of [-1,1]) {
        const arm=s===(dx||-1);
        const elbow=chest+(arm&&prep?-12:arm&&contact?3:2+step*s*2);
        const fist=fall?45:arm&&prep?6:arm&&contact?46:elbow+4;
        const ax=x+s*(arm&&contact?9:16);
        block(ax,elbow-8,12,15);
        block(ax,fist,15,14);
        for(let i=-4;i<5;i+=4) rect(ax+i,fist+7,1,4,'#594551');
        rect(ax-5,elbow-7,9,2,'#688e49');
        rect(ax-4,elbow-7,4,1,'#c4e377');
      }
    } else if(type==='spider') {
      const angle=Math.atan2(dy,dx),cx=32+dx*move,cy=33+dy*move+bob+(fall?5:0);
      const point=(a,b)=>[Math.round(cx+Math.cos(angle)*a-Math.sin(angle)*b),Math.round(cy+.76*(Math.sin(angle)*a+Math.cos(angle)*b))];
      for(const s of [-1,1]) for(let j=0;j<4;j++) {
        const a=5*j-8, stride=step*s*(j%2?1:-1);
        const joint=point(a*1.65,s*(17+stride*2)), tip=point(a*2.3+stride*3,s*(fall?12:22-Math.abs(j-1)*2));
        joint[1]-=fall?1:7+stride;
        for(const [c,n] of [[ink,4],['#694273',2],['#bd769e',1]]) {
          line(...point(a,4*s),...joint,c,n); line(...joint,...tip,c,n);
        }
        orb(...joint,2,2,'#78466b'); rect(joint[0],joint[1],2,1,'#ffbf71');
      }
      const [bx,by]=point(-5,0);
      orb(bx,by,13,11,ink); orb(bx-1,by-1,11,9,'#402747'); orb(bx-2,by-2,9,7,'#673d6d');
      orb(bx-5,by-5,4,2,'#ac6782');
      for(const s of [-1,1]) {
        line(bx,by-6,bx+s*5,by-2,'#ffd377',2); line(bx,by+2,bx+s*5,by-2,'#db6f53',2);
      }
      const [fx,fy]=point(8,0);
      orb(fx,fy,8,7,ink);orb(fx,fy-1,7,5,'#43263c');
      for(const s of [-1,1]) {
        const [ex,ey]=point(10,3*s);
        orb(ex,ey,2,2,hit?'#855975':'#ff4f46'); rect(ex-1,ey-1,1,2,light);
        line(...point(13,4*s),...point(contact?18:16,2*s),'#ffcb98',2);
      }
    } else {
      const cy=y-6+(col===1?-2:fall?-3:0), C=['#462b71','#8350c2','#b491fc','#eaddff'];
      for(let i=0;i<23;i++) {
        const w=Math.round(11-i*.43), u=x+Math.round(i*.23*Math.sin(i*.24+col*.81));
        rect(u-w,cy+7+i,w*2+1,1,C[0]);rect(u-w+1,cy+7+i,w*2-1,1,C[1]);
        if(w>4)rect(u-w+2,cy+7+i,w-2,1,C[2]);
      }
      for(let i=0;i<4;i++) orb(x-i,cy,16-i*2,15-i*2,C[i]);
      if(!back) {
        orb(x+dx*4,cy+2,11,8,'#45265f');
        for(const s of [-1,1]) {
          rect(x+dx*5+s*4-1,cy,3,hit?1:5,aqua);
          rect(x+dx*5+s*4-1,cy,2,1,light);
        }
      }
      for(const s of [-1,1]) {
        const handY=cy+(prep?1:contact?5:13+step*s*3);
        orb(x+s*16,handY,4,5,C[0]); orb(x+s*16-1,handY-1,3,4,C[2]);
        line(x,cy-16,x+s*4,cy-11,'#ffcb66',2);line(x+s*4,cy-11,x,cy-7,'#ffb775',2);
      }
      if(prep||contact) {
        const v=cy+dy*17;
        orb(x+dx*18,v,6,6,'#ce69e5');orb(x+dx*18,v,4,4,'#ffd7ed');orb(x+dx*18-1,v-1,2,2,light);
      }
    }
    handCache.set(key,sheet);
    return sheet;
  }

  // Matrizes de 9×9. O centro branco é uma incrustação. O segundo tom fica na
  // borda voltada ao poente. Cada chefe tem seu próprio selo de arena.
  const seals={
    bossanc:    ['#ace578','rama',    [1,1,85,85,57,17,17,43,69]],
    tideboss:   ['#69ebf1','espuma',  [0,12,18,17,2,36,89,2,0]],
    quartzboss: ['#eb9bff','quartzo', [8,28,54,99,107,107,62,28,8]],
    griffinboss:['#ffe29e','pena',    [3,5,13,19,22,28,24,48,64]],
    spectre:    ['#96f3ff','coroa',   [0,8,73,93,107,65,62,28,0]],
    leviathan:  ['#72d8ff','espiral', [12,30,35,45,42,38,17,14,0]],
    sentinel:   ['#ffc663','escudo',  [8,54,65,73,93,42,34,20,8]],
    empress:    ['#ffad7c','eclipse', [8,42,28,34,99,34,28,42,8]],
    vael:       ['#ffa099','aurora',  [8,8,42,42,107,42,28,8,8]],
    bordador:   ['#ffecb4','agulha',  [3,5,7,20,40,19,100,64,0]],
    bell:       ['#ffd47b','sino',    [8,28,34,34,34,34,65,127,8]],
    hound:      ['#e5a1ff','pata',    [0,34,42,93,8,28,54,34,0]],
    pitcher:    ['#fb8fd1','orquídea',[8,42,107,93,62,8,11,14,8]],
    swan:       ['#c6e9ff','neve',    [8,42,28,42,127,42,28,42,8]],
    clock:      ['#ffdc8b','relógio', [8,28,42,73,77,65,34,28,8]],
    clam:       ['#ffc2f2','pérola',  [0,8,20,8,65,107,42,28,0]],
    phoenix:    ['#ff9446','brasa',   [4,6,10,75,85,85,107,54,28]],
    elk:        ['#cce881','galhada', [65,85,85,107,54,8,8,28,8]],
  };
  const palette={
    slime:'#c4ff88',slimeRoxo:'#eaa9ff',boar:'#e5c572',trunk:'#a5e683',guardian:'#82fff1',
    spirit:'#cbb2ff',spider:'#ff997e',raizlobo:'#cde375',mistwolf:'#ddbcff',moth:'#ffce6d',
    mushjump:'#ffb47b',glassfrog:'#9dffc0',lumefish:'#99f6ff',misteel:'#dba6ff',
    lumespirit:'#fff27e',rootspider:'#e3da87',floralguardian:'#ffc2da',crystalbeetle:'#7bf6ff',
    stonebat:'#efa883',fraggolem:'#69eaff',cloudgoat:'#e7e3ff',stormcrow:'#c0b4ff',
    heightserpent:'#e2f2ff',crab:'#ff9f5c',snail:'#ffcb7f',fox:'#ff884f',pumpkin:'#ffae5f',
    pirate:'#ffe58a',witch:'#b1fa72',hedgehog:'#ff9abe',book:'#ffbd81',hermit:'#9dbaff',
    mask:'#eab4ff',scorpion:'#ff8a5d',ray:'#fff281',
  };
  const signs={
    folha:[1,7,15,31,42,60,112,64,0],centelha:[0,8,8,28,127,28,8,8,0],
    vidro:[8,28,54,99,99,54,28,8,0],nevoa:[0,0,6,57,8,18,100,0,0],
    agua:[8,8,20,20,34,34,18,12,0],raio:[2,4,12,24,62,12,8,16,32],
    rosa:[0,8,42,127,93,62,8,0,0],teia:[8,73,42,28,127,28,42,73,8],
  };
  function mark(g,x,y,pixels,c,k=1) {
    x=Math.round(x)-3*k; y=Math.round(y)-4*k;
    for(let j=0;j<pixels.length;j++) {
      let n=pixels[j];
      for(let i=0;i<7;i++,n>>=1) if(n&1) {
        g.fillStyle=i===3&&j===4?'#fff9e6':c;
        g.fillRect(x+(6-i)*k,y+j*k,k,k);
      }
    }
  }
  function glyph(type,kind,phaseNo) {
    const primary=seals[type];
    const element={raízes:'bossanc',espinheiro:'bossanc',ressaca:'tideboss',fratura:'quartzboss',tesoura:'griffinboss'};
    if(type==='vael') {
      const rune=seals[element[kind]||['bossanc','leviathan','empress','vael'][phaseNo-1]];
      return [rune[0],rune[2]];
    }
    if(primary) return [primary[0],primary[2]];
    const motif=swimming.has(type)?'agua':({
      slime:'folha',slimeRoxo:'vidro',trunk:'folha',guardian:'vidro',spirit:'nevoa',spider:'teia',
      raizlobo:'folha',mistwolf:'nevoa',glassfrog:'agua',rootspider:'teia',floralguardian:'rosa',
      crystalbeetle:'vidro',fraggolem:'vidro',cloudgoat:'nevoa',stormcrow:'raio',witch:'folha',
      hedgehog:'rosa',mask:'vidro',scorpion:'raio',
    })[type]||'centelha';
    return [palette[type],signs[type==='ray'?'raio':motif]];
  }

  function pose(type,dir,id,frame,col,kind,old) {
    const base=ENEMY_DEFS[type], row=rows.get(type);
    const right=dir==='right'||dir==='ne'||dir==='se';
    let flip=right;
    if(row!==undefined) {
      if(!old) {
        if(col===2||col===3) col+=dir==='up'?2:dir==='down'?4:0;
        // O desenho original de Madrepérola e o da Máscara disparam à direita.
        if(type==='clam'||type==='mask'||type==='bordador'&&[3,5,7].includes(col)) flip=!flip;
        return {img:IMG['poses305'+Math.floor(row/15)],flip,col,row:row%15};
      }
      const q=row-36;
      let src=base.art;
      if(id==='defeat') src=type==='bordador'?'tide'+(frame<3?14:15):q<0?'down'+row:'strike'+(12+q);
      else if(type==='bordador') src='tide'+({walk:12+frame%2,hurt:11,prepare:9,strike:10,stun:11}[id]||8);
      else if(id==='strike') src=q<0?'lunges'+row:q<6?'strike'+(2*q+1):src;
      else if(id==='prepare'&&q>=0&&q<6) src='strike'+2*q;
      return {img:IMG[src],flip};
    }
    if(type==='bossanc') {
      let i=0;
      if(id==='defeat') i=4+frame;
      else if(id==='hurt'&&frame<2||id==='stun'&&frame!==3||id==='recover'&&frame<2) i=4;
      else if(id==='strike') i=kind==='raízes'||kind==='espinheiro'?3:2;
      else if(id==='prepare'||!old&&(id==='phase'||id==='alert')&&frame>0&&frame<3)
        i=kind==='raízes'||kind==='espinheiro'?3:1;
      return {img:IMG['ancient'+i],flip:!old&&right};
    }
    if(type==='boar') {
      const action={walk:'walk',strike:'atk',prepare:'prep',hurt:'hit',stun:'hit',defeat:'dead'}[id]||'idle';
      const i=id==='stun'?[1,2,1,0][frame]:frame;
      if(!old){
        const cell=['idle','walk','prep','atk','hit','dead'].indexOf(action)*4+i;
        return {img:IMG.boar305,flip:right,col:cell%5,row:Math.floor(cell/5)};
      }
      return {img:IMG['boar-'+action+'-'+i],flip:BOAR_NATIVE_LEFT[action]?right:!right};
    }
    if(type==='slime'||type==='slimeRoxo') {
      const file=type==='slime'?'slimeg':'slimep', walk=id==='walk', jump=id==='strike';
      const step=walk||!old&&(id==='alert'||id==='idle'&&dir!=='down');
      const action=step?'walk':jump||!old&&['prepare','hurt','stun','defeat','recover'].includes(id)?'atk':null;
      const i=jump?[0,1,1,2][frame]:step?[0,1,2,1][frame]:({prepare:[2,2,0,0],hurt:[0,0,2],
        recover:[0,2,0,2],stun:[2,0,2,0],defeat:[2,0,0,1,0]})[id]?.[frame]??0;
      return {img:IMG[action?file+'-'+action+'-'+dir+'-'+i:file+'-idle']};
    }
    if(type==='trunk') {
      if(id==='hurt'||id==='defeat'||id==='stun')
        return {img:IMG['trunk-'+(id==='defeat'?'dead':'hit')+'-'+frame]};
    } else if(!old) return {img:temple(type,dir,col),temple:true};
    const seq=id==='walk'?[0,1,4,1]:id==='strike'?[2,3,3,4]:id==='prepare'?[0,1,2,2]:[0,4,0,4,0];
    return {img:IMG[type+'-dir-'+(bearing[dir]||dir)+'-'+seq[frame]]};
  }

  function drawPose(g,s,x,y,size,type,old) {
    const {img,flip,col,row}=s;
    if(!img) throw Error('Pose sem imagem: '+type);
    g.save();
    g.translate(Math.round(x),Math.round(y));
    if(flip) g.scale(-1,1);
    if(row!==undefined) {
      const side=Math.round(size*1.28);
      g.drawImage(img,col*128,row*128,128,128,-Math.floor(side/2),-Math.round(side*121/128),side,side);
    } else {
      // A altura variável das folhas de salto não deve duplicar a largura do corpo.
      const gelatin=type==='slime'||type==='slimeRoxo';
      const maxWidth=gelatin?1.33:type==='boar'?1.41:Infinity;
      const ref=s.temple?size*(type==='spider'?1.41:1.08):size;
      const h=Math.round(Math.min(ref,maxWidth*size*img.height/img.width));
      const w=Math.round(h*img.width/img.height);
      g.drawImage(img,-Math.floor(w/2),-Math.round(h*(s.temple?.94:1)),w,h);
    }
    g.restore();
  }

  function decorate(g,type,id,f,dir,h,phaseNo,kind,p,motion) {
    const [c,sign]=glyph(type,kind,phaseNo),boss=seals[type];
    const art=phaseNo>1||id==='phase';
    const d=dir==='right'||dir==='ne'||dir==='se'?1:dir==='up'||dir==='down'?0:-1;
    const charge=id==='prepare',attack=id==='strike',drop=id==='defeat';
    g.save();
    if(boss&&(id==='alert'||id==='phase'||charge||attack||art&&!drop)) {
      // Mandorla da arena. Os dois selos ficam fora da silhueta e acima do chão.
      const expanded=charge||id==='alert'||id==='phase';
      const count=type==='vael'?phaseNo+2:art?4:2;
      const radius=h*(expanded?.52+.12*p:.53);
      for(let j=0;j<count;j++) {
        const a=j*2*Math.PI/count+(motion?f*.09:0);
        const x=Math.cos(a)*radius,y=-h*.42+Math.sin(a)*h*.27;
        g.globalAlpha=expanded?.97:.62;
        mark(g,x+1,y+2,sign,'#412948',2);
        mark(g,x,y,sign,c,2);
      }
    }
    if(attack||charge) {
      const wind=charge?1-p:p;
      const sx=(d||1)*h*(.47+wind*.19);
      const sy=-h*(dir==='down'?.23:dir==='up'?.75:.45);
      g.globalAlpha=charge?.86:.9;
      mark(g,sx,sy,sign,c,charge&&p>.69?2:1);
      if(type==='scorpion'||type==='ray'||kind==='raio') {
        for(let j=0;j<4;j++) mark(g,sx*(.85+j*.12),sy-j*5+Math.sin(f+j)*3,signs.raio,c);
      }
    }
    if(swimming.has(type)&&!drop) {
      g.globalAlpha=.64;
      g.fillStyle=c;
      const l=Math.round(h*(.32+(motion?f*.042:0)));
      for(const s of [-1,1]) {
        for(let j=0;j<4;j++)
          g.fillRect(s*(l-j*j*2)-4,j*2,8+j*2,2);
      }
    }
    if(id==='walk'&&motion&&f%2===0&&!swimming.has(type)) {
      g.globalAlpha=.72;
      mark(g,-(d||1)*h*.44,aerial.has(type)?-h*.39:0,sign,c,1);
    }
    if(drop) {
      for(let j=0;j<(boss?9:4);j++) {
        const a=j*2.48;
        mark(g,Math.cos(a)*h*.58*p,-h*(.33+.4*p+.23*Math.sin(a)),sign,c);
      }
    }
    g.restore();
  }
  function paint(g,type,track,dir,f,p,x,y,h,old=false,phaseNo=1,kind='',hop=0,motion=true,fx=true) {
    const {id,poses}=track, col=poses[f];
    const s=pose(type,dir,id,f,col,kind,old);
    let dy=-hop;
    if(motion&&!old) {
      if(id==='walk'&&jumping.has(type)) dy-=[0,5,9,5][f];
      if(aerial.has(type)&&id!=='defeat') dy-=[4,7,9,7,4][f];
      if(id==='defeat') dy-=[0,5,2,0,0][f];
      if(id==='idle'&&(type==='slime'||type==='slimeRoxo'||type==='bossanc')) dy-=[0,1,2,1][f];
    }
    g.save();
    g.imageSmoothingEnabled=false;
    g.translate(Math.round(x),Math.round(y));
    if(!old&&fx) decorate(g,type,id,f,dir,h,phaseNo,kind,p,motion);
    if(id==='defeat'&&!old) g.globalAlpha*=Math.min(1,Math.max(.01,(1-p)*3.4));
    drawPose(g,s,0,dy,h,type,old);
    g.restore();
  }

  const viewDir={e:'right',s:'down',w:'left',n:'up'};
  function bodyHeight(type,r) {
    return classic[type]||(patterns[type]?(major.includes(type)?178:136):Math.max(68,r*3));
  }
  function draw(e,sx,sy) {
    if(!classic[e.type]&&!rows.has(e.type)) return null;
    const {track,p,frame}=sample(e,runtime.time);
    const dir=native8.has(e.type)&&e.dir8?(viewDir[e.dir8]||e.dir8):e.face||'down';
    const boss=patterns[e.type];
    const h=bodyHeight(e.type,e.r);
    const y=sy+e.r*.9;
    const motion=options.motion!==false;
    // A sombra do javali também é calculada no piso.
    groundShadow(sx,y-1,e.r*(aerial.has(e.type)?.88:1.08),boss?9:6,e.dead?.14:.28);
    paint(ctx,e.type,track,dir,frame,p,sx,y,h,false,e.phaseNo||1,e.kind,e.hopHeight||0,motion,
      options.particles!==false&&(!runtime.economy||boss));
    return y-h-11;
  }
  function preview(g,type,id,dir,f,x,y,height,old=false) {
    const track=tracks(type).find(q=>q.id===id);
    const p=track.frames.slice(0,f).reduce((a,b)=>a+b,0)/track.duration;
    const kind=patterns[type]?.[3]||'';
    const lift=id==='strike'&&jumping.has(type)?Math.sin(Math.PI*Math.min(1,.32*p/.22))*height*.27:0;
    paint(g,type,track,dir,f,p,x,y,height,old,id==='phase'?2:1,kind,lift);
  }

  // Um único relógio para todas as fichas abertas, independente da simulação pausada.
  const cards=new Map();
  let scheduled=false;
  function tickCards(now) {
    scheduled=false;
    for(const [canvas,info] of cards) {
      if(!canvas.isConnected||!canvas.closest('#panel')||canvas.getClientRects().length===0) {
        cards.delete(canvas); continue;
      }
      const cycle=(now+info.offset)%4800;
      const [id,start,duration]=cycle<1800?['idle',0,1800]:cycle<3400?['walk',1800,1600]:
        cycle<4080?['prepare',3400,680]:cycle<4400?['strike',4080,320]:['recover',4400,400];
      const track=tracks(info.type).find(q=>q.id===id);
      const f=frameAt(track,(cycle-start)/duration);
      const key=id+f;
      if(info.key===key) continue;
      const rect=canvas.getBoundingClientRect();
      if(rect.bottom<0||rect.top>innerHeight) continue;
      info.key=key;
      const g=canvas.getContext('2d');
      g.clearRect(0,0,160,160);
      preview(g,info.type,id,'left',f,80,143,104);
    }
    if(cards.size&&options.motion!==false) {
      scheduled=true;
      setTimeout(()=>requestAnimationFrame(tickCards),80);
    } else cards.clear();
  }
  function card(type) {
    const c=document.createElement('canvas');
    c.width=c.height=160;
    c.setAttribute('aria-label',ENEMY_DEFS[type].name);
    c.setAttribute('role','img');
    c.style.width=c.style.height='76px';
    preview(c.getContext('2d'),type,'idle','left',0,80,143,104);
    if(options.motion!==false) {
      cards.set(c,{type,offset:cards.size*127});
      if(!scheduled) {scheduled=true;requestAnimationFrame(tickCards);}
    }
    return c;
  }
  return {tracks,bodyHeight,draw,preview,card,sample,seals};
})();
