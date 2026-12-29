// Reconstrói as folhas do jogo. Na raiz: node tools/actors305.cjs (sharp 0.35).
'use strict';
const sharp = require('sharp'), fs = require('node:fs'), vm = require('node:vm');
const src=process.env.TRACKS||'src/actors305.js';
const tracks=vm.runInNewContext(fs.readFileSync(src,'utf8').split('// Fim das trilhas')[0]+';actors305');
const out=process.env.OUT||'.';
const decoded = new Map();
async function read(pose) {
  const [,page,idx] = pose.match(/^(heroes|gestures|moves)(\d+)$/)||[];
  const path=page?'assets/'+(page==='moves'?'v2/':'v3/')+page+'.webp':'assets/'+pose+'.png';
  if (!decoded.has(path)) decoded.set(path,await sharp(path).ensureAlpha().raw().toBuffer({resolveWithObject:true}));
  const {data,info:{width,height}}=decoded.get(path);
  if (!page) return {data,width,height};
  const count=page==='moves'?4:6;
  return crop({data,width,height},idx%count*width/count,Math.floor(idx/count)*height/count,width/count,height/count);
}
function empty(width,height=width){
  return {width,height,data:Buffer.alloc(4*width*height)};
}
function crop(s,x,y,w,h) {
  const p = empty(w,h);
  for(let i=0;i<h;i++)s.data.copy(p.data,i*w*4,((i+y)*s.width+x)*4,((i+y)*s.width+x+w)*4);
  return p;
}
function box(s,filter=()=>true) {
  let x0=s.width,y0=s.height,x1=-1,y1=-1;
  for(let j=0,i=0;j<s.height;j++)for(let x=0;x<s.width;x++,i+=4){
    if(s.data[i+3]<128||!filter(s.data[i],s.data[i+1],s.data[i+2],x,j))continue;
    x0=Math.min(x0,x);y0=Math.min(y0,j);x1=Math.max(x1,x);y1=Math.max(y1,j);
  }
  if(x1<0)throw Error('Recorte sem pixels opacos');
  return {x0,x1,y0,y1,width:x1-x0+1,height:y1-y0+1,center:Math.round((x1+x0)/2)};
}
function stamp(dst,src,x,y,flip=false){
  for(let j=0;j<src.height;j++)for(let i=0;i<src.width;i++){
    const u=(flip?src.width-1-i:i)+x,v=j+y;
    if(u<0||u>=dst.width||v<0||v>=dst.height)continue;
    const q=(j*src.width+i)*4;
    if(src.data[q+3]<128)continue;
    const k=(v*dst.width+u)*4;
    src.data.copy(dst.data,k,q,q+3);dst.data[k+3]=255;
  }
}
async function scaled(img,height){
  const {data,info}=await sharp(img.data,{raw:{width:img.width,height:img.height,channels:4}})
    .resize({height,kernel:'lanczos3'}).raw().toBuffer({resolveWithObject:true});
  return {data,width:info.width,height:info.height};
}
function dot(p,x,y,c) {
  if(x<0||x>=p.width||y<0||y>=p.height)throw Error('Pixels fora da célula');
  const i=(y*p.width+x)*4;
  if(c===null)p.data.fill(0,i,i+4);
  else p.data.writeUInt32BE(c*256+255,i);
}
function motif(p,x,y,s,palette) {
  s.forEach((row,j)=>[...row].forEach((letter,i)=>{if(letter!=='.')dot(p,x+i,y+j,palette[letter])}));
}
const perchCrops={left:['walk-left',14,60,55],right:['walk-right',30,61,55],down:['idle-down',17,67,60],up:['idle-up',15,67,60]};
async function source(hero,action,d,i) {
  const l=hero==='lia',side=d==='left'||d==='right';
  const geste=(r,f,h=128)=>['gestures'+((r+(l?0:1))*6+f),h];
  const move=n=>['moves'+((l?0:8)+n),116];
  const run=n=>l?
    d==='up'?['heroes'+(12+n),128]:['gestures'+((side?0:6)+n),128,d==='left']:
    ['heroes'+((side?30:d==='down'?18:24)+n),128,d==='left'];
  const walk=n=>[(l?(side?'lia-walk2-':'lia-walk3-'):'lari-walk-')+d+'-'+n,108];
  if(action==='finish'){
    if(i===0)return move(4);
    if(side&&i===4)return ['moves'+(l?6:14),112,d==='left'];
    return source(hero,l?'attack':'cast',d,i);
  }
  if(hero==='mel'&&action==='run')return ['sheep-walk-'+d+'-'+[1,2,3,0][i],52];
  if(action==='takeoff'||action==='landing'){
    const j=action==='takeoff'?i:3-i;
    if(!j)return source(hero,'perch',d,1);
    return ['owl-fly2-'+d+'-'+[0,0,1,2][j],[0,40,46,50][j]];
  }
  if(action==='glide')return ['owl-fly2-'+d+'-'+(i%2?1:3),50];
  if(action==='sniff'||action==='joy'||action==='fear')
    return ['sheep-walk-down-'+(action==='joy'?[0,1,2,3][i]:0),52];
  switch(action){
    case 'talk':
    case 'interact':
    case 'idle':
      if(hero==='mel')return ['sheep-walk-'+d+'-0',52];
      if(d==='down')return geste(4,0);
      if(l)return walk(0);
      return walk(1);
    case 'walk': return hero==='mel'?['sheep-walk-'+d+'-'+i,52]:walk(i);
    case 'run':return run(i);
    case 'dodge':
      if(side&&(i===1||i===2))return ['moves'+(l?5:13),112,d==='right'];
      return run([2,3,4,5][i]);
    case 'attack':
      if(hero==='mel')return [await melPose(d,i),i===2?58:54];
      if(side)return ['lia-attack-'+d+'-'+[0,2,3,4,5,6,7,0][i],114];
      return ['heroes'+((d==='up'?6:0)+[0,1,2,3,4,4,5,5][i]),128];
    case 'cast':
      if(i===0||i===7)return d==='down'?geste(4,0):walk(1);
      return ['lari-attack-'+d+'-'+[0,0,1,2,2,3,3,3][i],108];
    case 'charge':return move(4);
    case 'open':
    case 'pick':return geste(4,i);
    case 'fall':return geste(2,i);
    case 'hurt':return i===1?move(0):geste(2,0);
    case 'victory':return i===0?geste(4,0):i===3?geste(4,5):move(2);
    case 'rest':
    case 'bond':return move(7);
    case 'fly': return ['owl-fly2-'+d+'-'+i,50];
    case 'perch': {
      const [pose,x,w,h]=perchCrops[d];
      return [crop(await read('lia-duo-'+pose+'-0'),x,0,w,h),34];
    }
    case 'dive':return ['owl-atk-'+d+'-'+i,58];
    default:throw Error(action);
  }
}
async function tile(t,i) {
  const {hero,dir:d,action:a,anchor:[x,y]}=t,side=d==='left'||d==='right';
  const [sourceKey,h,flip]=await source(hero,a,d,i);
  let frame=await scaled(typeof sourceKey==='string'?await read(sourceKey):sourceKey,h);
  const b = box(frame);
  let center = Math.round(frame.width/2), foot = b.y1+1;
  if(hero==='mel' || hero==='owl')center=b.center;
  if(hero==='mel'&&a==='attack'){
    const wool=box(frame,(r,g,b)=>r>210&&g>185&&b>145);
    center=wool.center;
  }
  if(a==='cast'||(a==='attack'&&hero==='lia'&&side)){
    const feet=box(frame,(_r,_g,_b,_x,v)=>v>=b.y1-5);
    center=feet.center;
    center=Math.max(b.x1-x+4,Math.min(b.x0+x-3,center));
  }
  if(hero==='mel'&&a==='run')foot+=[0,3,1,0][i];
  else if(a==='run'||a==='dodge')foot+=a==='run'?[0,0,2,0,0,2][i]:[0,3,4,0][i];
  if(a==='bond'||a==='rest'){
    if(hero==='lari')frame=crop(frame,9,0,frame.width-9,frame.height);
    center-=hero==='lia'?14:18;
  }
  const p=empty(x*2);
  stamp(p,frame,x-(flip?frame.width-center:center),y-foot,flip);
  decorate(p,t,i);
  const bounds=box(p);
  if(bounds.x0<2||bounds.y0<2||bounds.x1>=p.width-2||bounds.y1>=p.height-2)
    throw Error(t.id+' '+i+' margem insuficiente '+JSON.stringify(bounds));
  return p;
}
async function atlas(hero) {
  const selected=Object.values(tracks).filter(t=>t.hero===hero);
  const path=selected[0].sheet,size=selected[0].anchor[0]*2;
  const group=Object.values(tracks).filter(t=>t.sheet===path);
  const sheet=empty(16*size,Math.max(...group.flatMap(t=>t.frames.map(f=>f.rect[1])))+size);
  for(const t of group)for(const [i,f] of t.frames.entries()){
    const p=await tile(t,i);
    stamp(sheet,p,f.rect[0],f.rect[1]);
  }
  const {data,width,height}=sheet;
  fs.mkdirSync(out+'/'+path.split('/').slice(0,-1).join('/'),{recursive:true});
  await sharp(data,{raw:{width,height,channels:4}}).webp({lossless:true,effort:2}).toFile(out+'/'+path);
  console.log(path,width,height,group.length,'trilhas',group.reduce((n,t)=>n+t.frames.length,0),'células');
}
// Os recortes legados das investidas cortavam a face ou o dorso. Isolar
// cada desenho na folha de origem antes de considerar o centro da lã.
async function melPose(dir,i) {
  const row=['down','up','left','right'].indexOf(dir);
  const x = [[72,178,294,421,528],[72,178,294,421,528],[72,176,288,420,528],[72,178,296,420,536]][row];
  const a=Math.round(x[i]*2.56),b=Math.round(x[i+1]*2.56);
  if(!decoded.has('mel'))decoded.set('mel',await sharp('sprites/60-ovelhas-ataque.png').ensureAlpha().raw().toBuffer());
  const sheet={width:1536,height:1024,data:decoded.get('mel')};
  const p=crop(sheet,a,row*256,b-a,256);
  const r=box(p);
  return crop(p,r.x0,r.y0,r.width,r.height);
}
// Nova camada de pixel art. Cada personagem conserva o desenho de base.
// Cabelo, braços, olhar, pontas da lã e folhas usam articulações separadas.
const contacts=[];
const poppy=[
  '....aa.....',
  '...ahha..aa',
  '.aahppa.agl',
  'ahppssaagg.',
  'appskkppsa.',
  '.apkwwkspa.',
  'agpskkpsa..',
  'aggassaa...',
  'la..aa.....'
];
const red={a:0x47152a,h:0xffe0b0,p:0xff6953,s:0xc62d42,k:0xffb52e,w:0xfff8cf,g:0x48866a,l:0x91d285};
const gold={a:0x582336,h:0xfffee1,p:0xffcf47,s:0xe98238,k:0xe27230,w:0xfff3b7,g:0x40796a,l:0x83bd71};
const ink=0x411b27;
const arms={a:ink,s:0xb4695c,p:0xedab87,h:0xffd3ae,w:0xffebc7};
function alpha(p,x,y){return p.data[(y*p.width+x)*4+3]}
function color(p,x,y){return p.data.readUInt32BE((y*p.width+x)*4)>>>8}
function each(p,x0,y0,x1,y1,fn){
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)fn(x,y);
}
function erase(p,x0,y0,x1,y1){each(p,x0,y0,x1,y1,(x,y)=>dot(p,x,y,null))}
function blink(p,x,y,skin=0xffd0af,w=6){
  for(let j=-2;j<3;j++)for(let u=-w/2;u<w/2;u++){
    const edge=u===-w/2||u===w/2-1;
    dot(p,x+u,y+j,j===(edge?0:1)?ink:skin);
  }
}
function speak(p,x,y,open){
  motif(p,x-2,y,open?['.aaa.','apppa','.aha.']:['a...a','.aaa.'],{...arms,a:0x983d43,p:0xf9756c});
}
// O cumprimento articula o cotovelo, a palma e as pontas dos dedos.
function gesture(p,l,i){
  if(!i)return;
  const sleeve=l?0x311d2c:0xe5ab91;
  each(p,81,81,98,101,(x,y)=>{
    if(x<(l?81:82)+(y-81)*0.32||y<82||y>97+3*(x<94))return;
    const rgb=color(p,x,y);
    if((rgb>>>16)<130)return;
    const behind=x>89?(l?0x721028:0x532831):(l?0x483039:0x90433a);
    dot(p,x,y,behind);
  });
  const [dx,dy]=[[0,0],[1,3],[2,-4],[0,5]][i];
  const x=95+dx,y=72+dy;
  for(const [radius,color,shift] of [[4,ink,0],[3,0xe59e7c,0],[2,0xffcaa3,-1]]){
    for(let k=0;k<=20;k++){
      const [u,v]=k<=9?[84+Math.round(k*.7),81+Math.round(k*.63)]:
        [90+Math.round((x-90)*(k-9)/11),87+Math.round((y-87)*(k-9)/11)];
      for(let j=-radius;j<=radius;j++)for(let m=-radius;m<=radius;m++)
        if(j*j+m*m<=radius*radius)dot(p,u+m,v+j+shift,color);
    }
  }
  for(let j=-2;j<=2;j++)dot(p,83+j,80-j,sleeve);
  motif(p,x-5,y-7,['....a.a...','..aahahaa.','..ahhhhha.','..ahhhpha.','a.ahhhhha.','ahhhhhhpa.','.ahhhppsa.','..ahhhpa..','...pppp...'],arms);
}
function stampSpark(p,x,y,warm){
  motif(p,x-3,y-3,['...a...','...p...','..php..','aphwhpa','..php..','...p...','...a...'],
    warm?gold:{...red,a:0x245c83,p:0x6fd2ff,h:0xcdfdff});
}
function decorate(p,t,i){
  const {hero,dir:d,action:a}=t,l=hero==='lia';
  if(hero==='owl'||hero==='mel'){friendDetails(p,t,i);return}
  const side=d==='left'||d==='right';
  const seated=a==='bond'||a==='rest',casting=a==='charge'||a==='finish'&&i===0;
  if(a==='finish'&&i){
    const x=72+(d==='left'?-1:1)*[0,22,28,49,55,47,40,36][i];
    const y=[0,51,29,37,49,83,98,93][i];
    stampSpark(p,x,y,!l);
    stampSpark(p,x+(d==='left'?8:-8),y+10,!l);
    dot(p,x+(d==='left'?12:-12),y+12,0xfff3cc);
    if(side&&i===4){erase(p,0,0,21,143);erase(p,122,0,143,143)}
  }
  if(side&&a==='dodge'&&(i===1||i===2)){
    // A borda da célula vizinha em moves13.
    erase(p,0,0,16,140);erase(p,127,0,143,140);
  }
  if(casting&&l){
    for(const x of [63,86])each(p,x-5,110,x+5,119,(x,y)=>{
      if(!alpha(p,x,y)&&alpha(p,x-2,y)&&alpha(p,x+2,y))dot(p,x,y,0xfce0d0);
    });
  }
  if(seated){
    const ax=l?99:96,ay=l?73:77;
    erase(p,ax-6,ay-5,ax+6,ay+6);
    if(!l){
      // Completar as pontas encostadas na borda da folha antiga.
      for(let j=75;j<=122;j++){
        const first=Array.from({length:16},(_,i)=>26+i).find(x=>alpha(p,x,j));
        if(!first||first>33)continue;
        const dx=Math.round(3+2*Math.sin(j*.31));
        for(let k=1;k<=dx;k++)dot(p,first-k,j,k===dx?0x301a1b:color(p,first+2,j));
      }
    }
    if(!l){
      each(p,84,87,119,120,(x,y)=>{
        if(!alpha(p,x,y)&&((x-100)/19)**2+((y-105)/17)**2<1)dot(p,x,y,(y+2*x)%15<3?0xffefd5:0xfff9e7);
      });
    }else{
      for(const [u,v] of [[67,121],[77,119]])each(p,u-4,v-2,u+4,v+2,(x,y)=>{
        if(!alpha(p,x,y))dot(p,x,y,0xf4ddd4);
      });
      if(a==='rest'||i===2){
        blink(p,63,82);blink(p,76,81,0xffd0af,4);
      }
      if(a==='rest'||i===1){blink(p,92,105,0xfff3d4,4);blink(p,103,105,0xfff3d4,4)}
    }
    if(!l)each(p,86,89,106,102,(x,y)=>{if(!alpha(p,x,y))dot(p,x,y,0xfff5dd)});
    if(a==='bond'&&i){
      const reach=(l?[0,5,12,8]:[0,3,5,1])[i];
      const sx=l?73:92,sy=l?106:88;
      for(let u=0;u<reach;u++){
        const v=sy-Math.round(u*(l?.7:.15));
        for(let y=-3;y<=3;y++)dot(p,sx+u,v+y,Math.abs(y)===3?ink:y>0?arms.p:arms.h);
      }
      motif(p,sx+reach-1,sy-Math.round(reach*(l?.7:.15))-4,
        ['..aaaa..','.ahhhha.','phhhphha','phhhhhpa','pphhhpa.','.asssa..'],arms);
    }
  }
  if(a==='idle'||a==='talk'){
    if(i===2&&d==='down'){
      if(l){blink(p,65,60,0xffcfb2,8);blink(p,81,60,0xffcfb2,8)}
      else {blink(p,65,58,0xffd5b6,8);blink(p,80,58,0xffd5b6,8)}
    }
    if(a==='talk')speak(p,73,l?67:65,i===1||i===3);
  }
  if(a==='interact')gesture(p,l,i);
  if(a==='open'&&i>0){
    // O brilho de uma moeda substitui a flor nas mãos.
    const [x,y]=(l?[[0,0],[73,127],[74,127],[69,126],[81,84],[97,67]]:
      [[0,0],[74,127],[72,127],[65,126],[79,83],[97,65]])[i];
    motif(p,x-6,y-6,['....aaaa....','..aahhhhaa..','.ahhppppsha.','.ahpssspspa.','ahpspwhpsspa','ahpspwhpsspa','ahpspwhpsspa','ahpsshhssspa','.apsssssspa.','.aappppppaa.','..aassssaa..','....aaaa....'],gold);
  }
  if(casting){
    const u=l?75:75,v=l?90:84;
    for(let j=0;j<3;j++){
      const phase=i*Math.PI/2+j*Math.PI*2/3;
      if((j+i)%3!==0)stampSpark(p,u+Math.round(29*Math.cos(phase)),v+Math.round(17*Math.sin(phase)),!l);
    }
    if(l)stampSpark(p,u,v+23-i*7,false);
    else{
      const r=[5,7,9,7][i];
      each(p,u-r,v-r,u+r,v+r,(x,y)=>{
        const dist=Math.hypot(x-u,y-v);
        if(dist<r)dot(p,x,y,dist<r*.6?0xffffe4:0xffe167);
      });
      stampSpark(p,u,v,true);
    }
  }
  const calm=['idle','talk','interact','charge','bond','rest'].includes(a);
  if(calm){
    const drift=[0,2,1,-1][i],lift=[0,-1,0,0][i];
    // O movimento das pontas do cabelo acompanha o tronco com atraso.
    const copy=crop(p,0,0,p.width,p.height);
    for(let y=16;y<129;y++)for(let x=5;x<139;x++){
      const sy=y-(y<(seated?85:86)?lift:0);
      const u=seated?60:72;
      const moved=(seated&&x>79)?0:Math.round(drift*Math.max(0,Math.min(1,(Math.abs(x-u)-13)/13))*
        Math.max(0,1-Math.abs((seated?103:87)-y)/30));
      const q=(sy*p.width+x-moved)*4;
      copy.data.copy(p.data,(y*p.width+x)*4,q,q+4);
    }
  }
  if(a==='victory'&&i===2){stampSpark(p,105,66,!l);stampSpark(p,45,50,!l)}
  if(a==='dodge'){
    for(let j=0;j<3;j++){
      const y=109-j*9+i*3,offset=28+j*5+i*4;
      for(let k=0;k<7+j*4;k++){
        const y1=(d==='up'?113+i*3:d==='down'?51+i*6:y)+Math.floor(k/7);
        const x=72+(d==='left'?1:-1)*(offset-k);
        if(!alpha(p,x,y1))dot(p,x,y1,j===1?(l?0xbef4ff:0xffeda4):(l?0x75bfea:0xe9a248));
      }
    }
  }
  if((a==='attack'||a==='cast')&&i>=3&&i<=6){
    const x=72+(d==='left'?-1:1)*(32+i*4);
    stampSpark(p,x,68+(d==='down'?1:-1)*(i-4)*12,!l);
  }
  // A coroa da cabeça fixa a posição do broche e das garras em cada pose.
  const cap=box(p,(r,g,b,x,y)=>y<97&&x>17&&x<126&&
    (l?r>88&&r>g*2.2&&r>b*1.5:r>65&&r<177&&r>g*1.43&&g>b*1.08&&g<111));
  const top=box(p,(r,g,b,x,y)=>y<=cap.y0+5&&x>17&&x<126&&
    (l?r>88&&r>g*2.2&&r>b*1.5:r>65&&r<177&&r>g*1.43&&g>b*1.08&&g<111));
  const seat=top.center, base=cap.y0;
  if(l)contacts.push([seat-72,132-base]);
  const adorn=seat+(d==='left'||d==='up'?13:-13);
  if(alpha(p,adorn,base+16))motif(p,adorn-5,base+10,poppy,l?red:gold);
  if(a==='idle'&&d==='down'||a==='talk'||a==='interact'){
    motif(p,69,l?75:73,['...a...','..apa..','.aphpa.','aphwhpa','.aspsa.','..asa..','...a...'],l?{...gold,p:0x57d9ee,s:0x287694}:gold);
  }
}
function friendDetails(p,t,i){
  const {hero,action:a,dir:d}=t,side=d==='left'||d==='right';
  if(hero==='owl'){
    if(a==='perch'||a==='takeoff'&&i===0||a==='landing'&&i===3){
      each(p,32,94,79,99,(x,y)=>{
        const q=color(p,x,y),r=q>>>16,g=(q>>8)&255,b=q&255;
        if(y===99||r>g*1.8&&r>b*1.6&&g<70)dot(p,x,y,null);
      });
      const sprout=crop(p,47,64,20,11);
      erase(p,47,64,66,74);
      stamp(p,sprout,47+[0,1,0,-1][i],64+(i===2?1:0));
      if(i===2){
        const eyes={left:[48],right:[63],down:[50,59],up:[]}[d];
        eyes.forEach(x=>blink(p,x,86,0xffedcf,4));
      }
      // Remate inferior do peito e das penas entre as garras.
      for(let j=0;j<3;j++)for(let u=-9+j*3;u<=9-j*3;u++){
        const y=94+j,x=56+u;
        if(!alpha(p,x,y))dot(p,x,y,j===2?0x71372b:0xd78458);
      }
      for(const x of d==='up'?[]:d==='down'?[51,58]:d==='left'?[46,50]:[61,65])
        motif(p,x-1,96,['aaa','hpa','s.a'],gold);
    }else{
      if(a==='glide'){
        const frame=crop(p,0,0,p.width,p.height);
        // As pontas das asas sustentam o voo, com defasagem entre lados.
        each(p,10,44,102,104,(x,y)=>{
          const bend=Math.round(Math.max(0,Math.abs(x-56)-13)*[0,.13,.21,.06][i]);
          const k=((y-bend)*p.width+x)*4;
          frame.data.copy(p.data,(y*p.width+x)*4,k,k+4);
        });
      }
      if(a==='dive')stampSpark(p,d==='left'?21:90,65+i*4,false);
      const feather=side?(d==='left'?70:42):56;
      if(alpha(p,feather,88))motif(p,feather-3,86,['.aa..aa','aphappg','.appa..','..sa...'],
         {...gold,a:0x663c26,h:0xfff1bc,s:0xb76f3f});
    }
    return;
  }
  const face=d==='down',left=d==='left';
  if(['idle','sniff','fear','joy'].includes(a)){
    const delta=a==='fear'?[2,3,1][i]:a==='joy'?[0,-3,-2,1][i]:[0,-2,2,-1][i];
    const parts=face?[[35,63,11,11],[66,63,11,11]]:side?[[left?46:55,59,12,12]]:[[36,56,8,10],[68,56,8,10]];
    for(const [u,v,w,h] of parts){
      const ear=crop(p,u,v,w,h);
      each(p,u,v,u+w-1,v+h-1,(x,y)=>{
        if(alpha(p,x,y))dot(p,x,y,0xffe4c8);
      });
      stamp(p,ear,u,v+delta);
    }
    if(a==='sniff'||a==='fear'||a==='joy'){
      const nod=a==='sniff'?[0,2,5,2][i]:a==='fear'?[1,4,1][i]:[0,-2,-4,0][i];
      const temp=crop(p,44,66,25,18);
      each(p,44,67,68,83,(x,y)=>{if(alpha(p,x,y))dot(p,x,y,0xffedcf)});
      stamp(p,temp,44,66+nod);
      if(a==='sniff')motif(p,54,76+nod,['.aaa.','..p..','.a.a.'],arms);
      if(a==='joy'||a==='fear'){
        for(const x of [51,63])blink(p,x,72+nod,0xf4bc96,4);
        if(a==='joy')stampSpark(p,81,60-i*3,true);
      }
    }
    if(i===2&&a==='idle'){
      for(const x of face?[51,63]:side?[left?39:72]:[])blink(p,x,face?72:66,0xf4bc96,4);
    }
    if(a==='idle'&&(i===1||i===2)){
      const x=face?56:left?32:79,y=face?78:71;
      if(side||face)motif(p,x-2,y,['.aaa.','..p..','.a.a.'],arms);
    }
  }
  if(a!=='attack'){
    const x=side?(left?42:69):56;
    const y=side?78:face?(a==='sniff'?89:85):65;
    motif(p,x-4,y-1,['a......a','spaaaaps','.assssa.','..appa..','..ahpa..','...aa...'],{...gold,a:0x783630,s:0xc33341});
  }
}
(async()=>{
  await atlas('lia');await atlas('owl');
  if(out==='.') {
    const js=fs.readFileSync(src,'utf8');
    fs.writeFileSync(src,js.replace(/const contact305 = \[.*?\];/s,'const contact305 = '+JSON.stringify(contacts)+';'));
  }
})();
