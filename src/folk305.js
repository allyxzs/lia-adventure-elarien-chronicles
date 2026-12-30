'use strict';
// As linhas seguem os identificadores, nunca a ordem de visita aos mapas.
const folk305 = (() => {
  const index = new Map( folkIndex305.map(([k],i)=>[k,i]) );
  const roster = Object.values(AREAS).flatMap(a=>a.npcs||[]);
  const byName = new Map(roster.map(n=>[n.name,n]));
  const dirs = ['down','right','up','left'];
  async function load() {
    if(roster.some(n=>!index.has(n.id)))throw Error(ptBR.folk305_morador_sem_linha_no_atlas);
    await Promise.all([0,1,2,3].map(async i=>{
      const img=await loadImage('assets/v3.0.5/npcs/folk'+i+'.webp');
      if(img.width!==1664||img.height!==104*Math.min(18,index.size-18*i))throw Error(ptBR.folk305_folha_de_moradores+i);
      IMG['moradores'+i]=img;
    }));
  }
  // Ofícios visuais. Só entram em cena quando a rotina permite parar.
  // A lista também cobre os pedidos opcionais e os encontros do pós-jogo.
  const roles = {
    watch:'tatsuya kael guardiaoVila job2 job22 job23 job27',
    stock:'comercianteM room3 room7',
    tea:'viajante viajanteA ancia room0 room5 room9 job7 job12',
    book:'sylwen bibliotecaria conselheiro curadora room8 job15 job18 job20 job30 job33',
    chart:'cartografo explorador nerion iara job8 job17',
    mail:'job5 job16 job25 job19',
    spell:'sabioBosque aelora vaelthar room4 job3 job4 job6 job11 job26 job28 job29',
    stone:'mineiro job13 job14 job21 job31',
    flower:'job0 job24 job32 job1 crianca',
    music:'job10',
    fishing:'pescadora job9',
    wing:'filhote',
    forge:'room2 room6 ferreiroM',
    garden:'yume lari',
    brew:'room1',
    thread:'dario'
  };
  const role = new Map(Object.entries(roles).flatMap(([key,names])=>names.split(' ').map(id=>[id,key])));
  const watches = new Set(['tatsuya','kael','guarda']);
  function work(n) {
    return n.id==='ferreiroM'||n.service==='forge'?'forge':n.service==='potions'?'brew':
      n.service||n.id==='comercianteM'||n.id==='sylwen'?'notes':['lari','yume'].includes(n.id)?'garden':null;
  }
  function tracks(n){
    const job=work(n), guard=watches.has(n.id), offset=index.get(n.id)%5;
    return [
      ['idle',[900+offset*72,220,700+offset*60,275]],
      ['walk',guard?[132,112,132,112]:[202,166,202,166]],
      ['greet',[115,110,160,165]],['talk',[210+offset*16,125,175,105]],
      ...(!guard?[['rest',[790,430,850,510]]]:[]),
      ...(job?[[job,job==='notes'?[600,270,275,500]:[340,140,140,260]]]:[])
    ].map(([id,frames],priority)=>({id,frames,priority,dirs:['walk','idle'].includes(id)?dirs:['down'],
      impact:id==='forge'?2:null,loop:id!=='greet'}));
  }
  const drawings={
    forge:['ooooooooooooooo','oaaaaaaaaaaaaao','.oaiiiiiiiiiio.','..oooaiiiaooo..','.....oiaio.....','....oiaaaio....','...oaaiiiaao...','...ooooooooo...'],
    garden:['...r.r...','..rrgrr..','..ggrrr..','...v.v...', '.vv.vvv..','..vvv....','...ovoo..','...obbo..','...oooo..'],
    brew:['...ooo...','...obo...','...olo...','..ollvo..','.olvvvvo.','.ovvvvvo.','.ogggggo.','..ooooo..'],
    book:['.ooooo.ooooo.','obllllollllib','oblgllolgglib','oblalbolablib','obllllollllib','oblaalolbalib','obllllollllib','obooooboooobb','.bbbbbbbbbbb.'],
    chart:['oo.......oo','ogliooooogo','oblclllclgo','oblvlvcvlgo','oblvlrcllgo','obllcclvlgo','oogggggggoo','.oo.....oo.'],
    mail:['oooooooooo','olwllllwlo','odbwllwbdo','odlbrrbldo','odllrrlldo','oddddddddo','oooooooooo'],
    stock:['.oooooooo.', 'obbgllgbbo','obgbgrbgbo','obgrrrrgbo','obbgrrgbbo','obbggggbbo','.oooooooo.'],
    tea:['oooooooo.','olgllgooo','oggddgo.o','obbbbbobo','obrrrbooo','.obgbo...','..ooo....'],
    stone:['...oo....','..occoo..','.ocwllco.', 'ocwlcccio','ocllcccio','.occicio.','..oiiio..','...ooo...'],
    music:['...oo....','...ooooo.','...oggooo','...oo..oo','...oo....','.oooo....','oowgo....','oggoo....','.ooo.....'],
    spell:['....l....','...cwc...','..ccwcc..','.cc.l.cc.','wwgwlwgww','.cc.l.cc.','..ccwcc..','...cwc...','....l....'],
    thread:['ooooooo','olglglo','.orbro.','.orrro.','.obrro.','ogllggo','ooooooo'],
    moon:['..ggl..','.gl....', 'lg.....','lg.....','lg....l','.ggllg.','..ggg..']
  };
  const colors={o:'#24192e',a:'#8495b2',b:'#935332',g:'#fbb351',d:'#e2b379',l:'#fff4d2',
    v:'#78bf63',r:'#df4851',w:'#fffeef',c:'#68e4cb',i:'#46628e'};
  function pixel(c,x,y,w,h,paint){
    c.fillStyle=colors[paint]||paint;c.fillRect(x,y,w,h);
  }
  function art(c,name,x,y){
    const mask=drawings[name];
    for(let j=0;j<mask.length;j++)for(let k=0;k<mask[j].length;k++){
      const p=mask[j][k];
      if(p!=='.')pixel(c,x+k*2-mask[j].length,y+j*2-mask.length,2,2,p);
    }
  }
  function gleam(c,x,y){
    pixel(c,x-3,y,8,2,'g');pixel(c,x,y-3,2,8,'l');pixel(c,x,y,2,2,'w');
  }
  function tool(c,task,i){
    const rise=[0,2,4,2][i];
    if(task==='rest'){
      art(c,'moon',27,-63-i*3);
      if(i===2)gleam(c,38,-70);
    }else if(task==='stock'){
      // O pacote passa de mão em mão até voltar à pilha.
      const x=[-15,-9,8,15][i],y=[-29,-38,-38,-29][i];
      art(c,'stock',x,y);
      pixel(c,x-4,y+5,8,2,'l');
    }else if(task==='book'||task==='chart'){
      art(c,task,0,-30-rise);
      if(task==='book'&&(i===1||i===2)){
        const x=i===1?1:-6;
        pixel(c,x,-42,6,13,'d');pixel(c,x,-43,5,12,'w');
      }
      if(task==='chart'&&i===2)gleam(c,0,-34);
    }else if(task==='tea'){
      const x=17-rise,y=-31-rise*3;
      art(c,'tea',x,y);
      for(let j=0;j<3;j++)pixel(c,x-3+((j+i)%3)*2,y-10-j*3,2,3,'#fff1d5bf');
    }else if(task==='spell'){
      art(c,'spell',-27,-41-rise*2);
      if(i===1||i===2)gleam(c,-38,-50-rise*2);
    }else if(task==='fishing'){
      const high=17+rise;
      for(let j=0;j<high;j++){
        pixel(c,19+j,-35-j,3,3,'o');pixel(c,19+j,-35-j,2,1,'d');
      }
      pixel(c,20+high,-35-high,1,36+rise,'l');
      pixel(c,18+high,1-high+rise,5,5,'o');pixel(c,19+high,1-high+rise,3,3,'r');
    }else if(task==='music'){
      art(c,'music',20+3*i,-41-8*i);
    }else if(task==='thread'){
      art(c,'thread',15,-35-rise);
      for(let j=0;j<10;j++)pixel(c,22+j,-34-rise+Math.floor(j/3),2,1,'l');
    }else if(task==='stone'||task==='mail'){
      art(c,task,16-rise,-31-rise*2);
      if(task==='stone'&&i===2)gleam(c,20,-47);
    }else if(task==='forge'){
      // Bram, Ciro e Damião já carregam ferramentas na folha.
      const red=i===2;
      art(c,'forge',3,-20);
      pixel(c,-6,-33,red?20:16,6,'o');
      pixel(c,-4,-32,red?16:12,4,red?'g':'r');
      pixel(c,-4,-32,red?14:8,2,red?'w':'g');
      if(red){gleam(c,15,-38);pixel(c,20,-43,3,2,'g')}
      if(i===3){pixel(c,23,-47,2,3,'g');pixel(c,18,-51,2,2,'r')}
    }else if(task==='garden'||task==='flower'||task==='brew'){
      art(c,task==='brew'?'brew':'garden',14-rise,-34-rise);
      if(task==='brew'){
        for(let j=0;j<2;j++)pixel(c,11+j*5,-44-(i*4+j*8)%13,2,2,'c');
      }else if(i===2)gleam(c,16,-48);
    }
  }
  // O ponto do queixo é aferido na própria linha, em pixels da célula de 104.
  const lips={yume:[51,44],tatsuya:[52,46],lari:[51,42],job0:[55,48]};
  function face(c,n,i,lean,nod){
    const spot=lips[n.id];
    if(!spot||i===0)return;
    const x=spot[0]-52+lean,y=spot[1]-98+nod;
    if(i===2)pixel(c,x-1,y,3,1,'#8d4542');
    else{
      pixel(c,x-1,y,3,i===1?3:2,'#732c42');
      pixel(c,x,y+1,1,1,'#ff9882');
    }
  }
  function frame(n,id,dir,i){
    if(id==='greet'&&n.face!=null)return 12+i;
    const base=dir==='up'?8:dir==='right'||dir==='left'?4:0;
    if(id==='walk'||n.id==='filhote')return base+i;
    if(id==='talk'&&n.face!=null&&!lips[n.id])return [0,2,1,3][i];
    return base+[0,2,0,2][i];
  }
  function draw(c,n,id,dir,i,x,y,old=false,ambient=true){
    c.save();c.translate(Math.round(x),Math.round(y));c.imageSmoothingEnabled=false;
    if(old){
      const key=n.face==null?n.img+'-walk-'+dir+'-'+i:'folk'+n.face;
      const src=IMG[key]||IMG[n.img],h=n.id==='filhote'?52:92;
      if(src){const w=Math.round(h*src.width/src.height);c.drawImage(src,-Math.floor(w/2),-h,w,h)}
    }else{
      const row=index.get(n.id), col=frame(n,id,dir,i);
      const sheet=IMG['moradores'+Math.floor(row/18)],top=row%18*104,dx=col*104;
      if(dir==='left' && col<12)c.scale(-1,1);
      if(n.id==='filhote')c.scale(.62,.62);
      const task=role.get(n.id);
      const working=id!=='idle'&&id!=='walk'&&id!=='greet'&&id!=='talk'&&id!=='rest';
      const prop=working?task:id==='rest'?'rest':ambient&&id==='idle'&&dir==='down'?task:null;
      if(id==='walk'||n.id==='filhote'){
        c.drawImage(sheet,dx,top,104,104,-52,-98,104,104);
      }else{
        // Os pés mantêm a pose neutra. A cabeça segue o olhar e
        // os ombros acompanham o movimento das mãos.
        const nod=id==='rest'?[1,2,3,2][i]:id==='talk'?[0,-1,1,0][i]:
          id==='greet'?[0,-2,-3,-1][i]:working?[0,-2,1,0][i]:[0,-1,-2,-1][i];
        const look=id==='talk'||task==='watch'&&dir==='down';
        const lean=look?[0,1,1,-1][i]:prop==='stock'?[-1,-1,1,1][i]:0;
        const feet=dir==='up'?8:dir==='down'?0:4;
        c.drawImage(sheet,feet*104,top+77,104,27,-52,-21,104,27);
        c.drawImage(sheet,dx,top+48,104,32,-52,-50+Math.trunc(nod/2),104,32);
        c.drawImage(sheet,dx,top,104,51,-52+lean,-98+nod,104,51);
        if(id==='talk'||id==='greet'&&n.face==null)face(c,n,i,lean,nod);
        if(id==='greet'&&n.face==null)gleam(c,-22-i,-52-[2,8,13,8][i]);
      }
      if(prop)tool(c,prop,i);
    }
    c.restore();
  }
  const book=new Map(roster.map(n=>[n.id,tracks(n)]));
  // Cumprimentar apenas uma vez por aproximação, sem interromper o diálogo.
  let visits=new WeakMap(), visitFlags;
  function pose(n,x,y,talking,near) {
    const t=runtime.time, now=t+index.get(n.id)*.613;
    if(runtime.flags!==visitFlags){visits=new WeakMap();visitFlags=runtime.flags}
    const prev=visits.get(n);
    if(!near)visits.delete(n);
    else if(prev==null||prev>t)visits.set(n,t);
    const age=near?t-visits.get(n):Infinity;
    const greet=age<.55&&options.motion!==false;
    const id=talking?'talk':greet?'greet':n.walk&&!near?'walk':!near&&n.busy||'idle';
    const seq=book.get(n.id).find(a=>a.id===id)||book.get(n.id)[0];
    const time=id==='greet'?age*1000:(now*1000)%seq.frames.reduce((a,b)=>a+b,0);
    let elapsed=0;
    let i=seq.frames.findIndex(d=>(elapsed+=d)>time);
    if(i<0||!options.motion&&id!=='walk')i=0;
    let dir=id==='walk'||id==='idle'&&near?n.dir:'down';
    if(id==='idle'&&!near&&role.get(n.id)==='watch'&&options.motion!==false)
      dir=['down','right','down','left'][Math.floor(now/1.7)%4];
    draw(ctx,n,seq.id,dir,i,x,y,false,!near&&options.motion!==false&&(now%8<3.4));
  }
  const portraits = new Map();
  function portrait(line) {
    const n=byName.get(line.name);
    // Preservar as expressões ilustradas do núcleo do elenco.
    if(n?.face==null||n.face<6)return;
    const joyful=/!|obrigad|alegr|feliz/i.test(line.text)&&!/perigo|medo|cuidado|socorro/i.test(line.text);
    const key=n.id+(joyful?'+':'-');
    if(!portraits.has(key)){
      const c=document.createElement('canvas');c.width=c.height=74;
      const m=c.getContext('2d');
      draw(m,n,joyful?'greet':'idle','down',0,37,96);
      portraits.set(key,c);
    }
    return portraits.get(key);
  }
  return {load,roster,tracks,draw,pose,portrait,duty:n=>role.get(n.id)};
})();
