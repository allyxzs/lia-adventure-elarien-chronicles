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
  function work(n) {
    return n.id==='ferreiroM'||n.service==='forge'?'forge':n.service==='potions'?'brew':
      n.service||n.id==='comercianteM'||n.id==='sylwen'?'notes':['lari','yume'].includes(n.id)?'garden':null;
  }
  function tracks(n){
    const job=work(n);
    return [
      ['idle',[980,170,980,170]],['walk',[160,145,160,145]],['greet',[115,110,160,165]],
      ['talk',[280,125,195,130]],...(!['tatsuya','kael','guarda'].includes(n.id)?[['rest',[790,430,850,510]]]:[]),
      ...(job?[[job,[340,140,140,260]]]:[])
    ].map(([id,frames],priority)=>({id,frames,priority,dirs:['walk','idle'].includes(id)?dirs:['down'],
      impact:id==='forge'?2:null,loop:true}));
  }
  const drawings={
    forge:['..oooooo.','..ollllo.','oooaaaooo','oaaaaaaao','ooooooooo','...obo...','...obo...','...obo...','...ooo...'],
    garden:['...r.r...','..rrgrr..','...rgr...','....v..v.', '.vv.vvv..','..vvv....','...ovoo..','...obbo..','...oooo..'],
    brew:['...ooo...','...obo...','...olo...','..ollvo..','.olvvvvo.','.ovvvvvo.','.ogggggo.','..ooooo..'],
    notes:['oooo.oooo','ollLolllo','olbbolblo','olllollLo','olblolblo','olllolllo','ooooloooo']
  };
  const colors={o:'#24192e',b:'#a55d38',a:'#8495b2',l:'#fff4d2',L:'#ecd9a9',v:'#7bba6a',r:'#ec5046',g:'#ffbd52'};
  function tool(c,action,i){
    if(action==='rest'){
      c.fillStyle='#fff2c9';c.font='bold 12px monospace';c.fillText('z',24,-72-i*3);return;
    }
    const art=drawings[action];if(!art)return;
    const forge=action==='forge';
    c.save();c.translate(26,-29-[0,7,0,2][i]);if(forge)c.rotate([.28,.86,-1,-.52][i]);
    art.forEach((row,j)=>[...row].forEach((p,k)=>{
      if(colors[p]){c.fillStyle=colors[p];c.fillRect(k*2-9,j*2-14,2,2)}
    }));
    c.restore();
    if(forge&&i===2||action==='brew'||action==='garden'&&i===3){
      c.fillStyle=forge?'#ffb744':'#fff0a9';
      for(let j=0;j<3;j++)c.fillRect(16+j*9,-41-((i*3+j*7)%13),3,3);
    }
  }
  function frame(n,id,dir,i){
    if(id==='greet')return 12+i;
    if(id==='talk')return [0,2,1,3][i];
    const base=dir==='up'?8:dir==='right'||dir==='left'?4:0;
    return base+(id==='idle'||id==='rest'?[0,2,0,2][i]:i);
  }
  function draw(c,n,id,dir,i,x,y,old=false){
    c.save();c.translate(Math.round(x),Math.round(y));c.imageSmoothingEnabled=false;
    if(old){
      const key=n.face==null?n.img+'-walk-'+dir+'-'+i:'folk'+n.face;
      const src=IMG[key]||IMG[n.img],h=n.id==='filhote'?52:92;
      if(src){const w=Math.round(h*src.width/src.height);c.drawImage(src,-Math.floor(w/2),-h,w,h)}
    }else{
      const row=index.get(n.id), col=frame(n,id,dir,i);
      const flip=dir==='left' && col<12;
      if(flip)c.scale(-1,1);
      if(n.id==='filhote')c.scale(.62,.62);
      c.drawImage(IMG['moradores'+Math.floor(row/18)],col*104,row%18*104,104,104,-52,-98,104,104);
      tool(c,id,i);
    }
    c.restore();
  }
  const book=new Map(roster.map(n=>[n.id,tracks(n)]));
  function pose(n,x,y,talking,near) {
    const now=runtime.time+index.get(n.id)*.113;
    const id=talking?'talk':near&&now%4<.55?'greet':n.walk&&!near?'walk':!near&&n.busy||'idle';
    const seq=book.get(n.id).find(t=>t.id===id)||book.get(n.id)[0];
    const time=id==='greet'?now%4*1000:(now*1000)%seq.frames.reduce((a,b)=>a+b,0);
    let elapsed=0;
    let i=seq.frames.findIndex(d=>(elapsed+=d)>time);
    if(i<0||!options.motion&&id!=='walk')i=0;
    const dir=id==='walk'||id==='idle'&&near?n.dir:'down';
    draw(ctx,n,seq.id,dir,i,x,y);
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
  return {load,roster,tracks,draw,pose,portrait};
})();
