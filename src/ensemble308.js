'use strict';
// Retratos e poses de apresentação. A mesma função serve ao palco, ao grupo e ao ateliê.
const ensemble308=(()=>{
  const cache=new Map();
  const expressions={
    lia:['normal','happy','confused','surprised','normal','sad','confused','blush'],
    lari:['neutral','happy','sleepy','surprised','smug','sad','angry','smile']
  };
  const faces={luccas:[50,34,7,41,'#b46236'],dani:[48,31,7,39,'#ba633d'],
    alice:[53,35,7,43,'#ffbf9a'],julia:[48,33,7,41,'#a25232']};
  const moods=['neutral','happy','concern','surprise','resolve','sad','angry','focus'];
  function portrait(id,mood='neutral',skin=outfit310(id)){
    const fresh=id==='julia'&&skin!=='forest';
    const key=id+'/'+mood+'/'+skin;
    if(cache.has(key))return cache.get(key);
    const em=Math.max(0,moods.indexOf(mood));
    const c=document.createElement('canvas');c.width=c.height=64;
    const g=c.getContext('2d');g.imageSmoothingEnabled=false;
    if(expressions[id]){
      const img=IMG[id+'-expr-'+expressions[id][em]];
      const size=Math.min(img.width,img.height);
      g.drawImage(img,Math.floor((img.width-size)/2),0,size,size,0,0,64,64);
    }else{
      const [cx,y,gap,mouth,tone]=fresh?[48,32,7,40,'#ef9958']:faces[id],x=cx-16;
      g.drawImage(travelerStill(id,skin),16,0,64,64,0,0,64,64);
      // Preserve o sombreado original em torno dos olhos e da boca.
      const ink='#321d28';
      function dot(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
      for(const side of [-1,1]){
        const eye=x+side*gap;
        if(em===7||em===1){
          for(let j=-3;j<=3;j++){
            dot(eye+j,y-2,1,6,tone);
            dot(eye+j,y+(em===1?-1:1)*(Math.abs(j)<2?1:0),1,1,ink);
          }
        }else if(em===3){
          dot(eye-1,y-1,2,2,'#fff6ee');
        }else if(em){
          const f=em===2||em===5?-1:1;
          for(let j=-3;j<=2;j++)dot(eye+side*j,y-4-Math.floor(j*f/2),1,1,ink);
        }
      }
      if(em){
        dot(x-2,mouth-1,5,3,tone);
        if(em===3)dot(x-1,mouth-1,3,3,ink);
        else{
          dot(x-1,mouth,3,1,ink);
          for(const side of [-1,1])dot(x+side*2,mouth+([2,5,6].includes(em)?1:em===1?-1:0),1,1,ink);
        }
      }
    }
    if(fabrics310[id]?.[0]===skin){
      const [, ,shade,mid,light,gold]=fabrics310[id];
      g.fillStyle=shade;g.fillRect(6,10,13,7);g.fillRect(9,7,7,13);
      g.fillStyle=mid;g.fillRect(7,11,11,5);g.fillRect(10,8,5,11);
      g.fillStyle=gold;g.fillRect(9,12,7,2);g.fillRect(11,10,3,6);
      g.fillStyle=light;g.fillRect(11,11,2,2);
    }
    cache.set(key,c);return c;
  }
  function pose(g,id,action,dir,p,x,y,settings={}){
    p=Math.min(.99999,Math.max(0,p));
    g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(x),Math.round(y));
    if(travelers[id]){
      if(typeof travelers308!=='undefined')travelers308.draw(g,id,action,dir,p,0,0,settings);
      else g.drawImage(IMG[id+'0'],-48,-110);
    }else{
      if(action==='attack'&&id==='lari')action='cast';
      const tr=actorTrack305(id,action,dir)||actorTrack305(id,action)||actorTrack305(id,'idle');
      const frame=tr.frames[actorPhase305(tr,tr.duration*p)];
      const img=IMG[frame.id]||IMG[tr.frames[0].id];
      g.drawImage(dress310(img,id,settings.skin),-tr.anchor[0],-tr.anchor[1]);
    }
    g.restore();
  }
  const accents={lia:'#8de8ff',lari:'#ffd970'};
  const accent=id=>accents[id]||travelers[id][3];
  // Um relógio por painel. Invalidação ao trocar de aba ou fechar a janela.
  let batch=0;
  function cards(list){
    const run=++batch;
    const cards=[...list.querySelectorAll('canvas')];
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||!options.motion;
    let last=-100;
    function paint(ms){
      if(run!==batch||!list.isConnected||modal.classList.contains('hidden'))return;
      if(ms-last>=65){
        last=ms;
        cards.forEach((c,i)=>{
          if(ms&&c.getBoundingClientRect().bottom<0)return;
          const id=c.dataset.hero,g=c.getContext('2d'),tone=accent(id);
          const t=ms/1000+i*.31;
          g.imageSmoothingEnabled=false;
          g.fillStyle='#122938';g.fillRect(0,0,c.width,c.height);
          for(let j=0;j<10;j++){
            g.fillStyle=j%2?tone+'22':'#f4dfac16';
            g.fillRect(4+j*19,9+j%3*5,11,79);
          }
          g.fillStyle='#20454b';g.fillRect(0,89,c.width,35);
          g.fillStyle='#0c2230';g.fillRect(88,108,66,6);
          g.fillStyle=tone;g.fillRect(12,32,62,62);
          g.fillStyle='#183646';g.fillRect(14,34,58,58);
          g.drawImage(portrait(id,i%2?'happy':'resolve'),15,35,56,56);
          const demo=!reduced&&(c.closest('article').matches(':hover,:focus-within'));
          const p=t%2.8;
          const act=demo&&p<.65?'attack':'idle';
          pose(g,id,act,act==='idle'?'down':'right',act==='idle'?p/2.8:p/.65,119,112,{motion:!reduced});
          partnerArt310(g,id,167,108,reduced?0:t,false,act==='attack',true,1);
          g.fillStyle=tone;g.fillRect(0,120,c.width,3);
        });
      }
      if(!reduced)requestAnimationFrame(paint);
    }
    paint(0);
  }
  return {pose,portrait,cards,accent,moods};
})();
