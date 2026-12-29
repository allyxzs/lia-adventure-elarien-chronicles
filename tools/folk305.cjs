// Executar na raiz com @napi-rs/canvas 1.2.1 e ImageMagick. As fontes ficam intactas.
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('fs'),cp=require('child_process');
const people=JSON.parse(fs.readFileSync('docs/3.0.5/baseline/cenas.json')).flatMap(a=>a.npcs);
const modes={
  yume:'flor',tatsuya:'pena',lari:'trigo',sylwen:'estrela',kael:'crista',aelora:'sol',nerion:'pena',vaelthar:'lua',
  iara:'flor',dario:'trigo',ancia:'lua',cartografo:'estrela',ferreiroM:'lente',comercianteM:'pena',crianca:'fita',
  guardiaoVila:'crista',pescadora:'flor',sabioBosque:'lua',mineiro:'lente',bibliotecaria:'estrela',conselheiro:'crista',
  curadora:'pena',viajanteA:'sol',explorador:'trigo',viajante:'fita',filhote:'pluma'
};
'flor sino pena lua sol fita trigo crista lua pena estrela flor estrela trigo crista lente fita pena sol crista fita estrela lua sol pena fita trigo lua flor sol pena sino fita estrela'.split(' ').forEach((v,i)=>modes['job'+i]=v);
'sol flor crista pena estrela fita lente sol flor pena'.split(' ').forEach((v,i)=>modes['room'+i]=v);
const colors=['#a63447','#3c759f','#43765a','#835399','#965031','#2b8080','#493767','#ce553b'];
const hair=['814293','606580','43303c','543341','f2d59f','382442','6d4333','9b4840','a86248','573544','bfb3be','b37843','a6502e','342b47','e1a048','58343a','9a6236','b03244','533138','ba5630','a090ab','e1a34d','9c859e','e8b652','764147','e8a850','6d4679','623a36','d39d6c','565599','9a3d3e','623746','dcaf7b','543030','d2b4df','c0b4c5','563545','715344'];
const pen='#271a32',ivory='#fff6c4',gold='#edad4c',shade='#693346';
const ornaments={
  flor:['..rr.r.','.rRrrRr','rrRgR..','.rrgrrr','..rRrr.','gg.rg..','.gg..g.'],
  pena:['.....ww','...wwgw','..wwgw.','.wwggw.','.wggw..','..g....','.g.....'],
  fita:['rr...rr','rRr.rRr','.rrgrr.','..r.r..','..r..r.','.rr..rr','.r....r'],
  lente:['.ggg.ggg.','gwwrgwrrg','gwrrgrrrg','.ggg.ggg.'],
  sol:['...g...','.g.g.g.','..ggg..','gggwggg','..ggg..','.g.g.g.','...g...'],
  lua:['..ggg..','.gw...g','gw.....','gw....w','gg....g','.gg..g.','..ggg..'],
  estrela:['...w...','..gwg..','.gwgwg.','wwgRgww','.gwgwg.','..gwg..','...w...'],
  trigo:['....g..','.g.gw..','.wg.g..','..gg.wg','..gwg..','.gg....','.g.....'],
  crista:['..rrrr.','.rRRrrr','rRrr..r','rrg....','.ggg...','ggwgg..'],
  sino:['..gg..','.gwwg.','.gwgg.','.gggg.','ggwwgg','..gg..'],
  pluma:['....g','...gg','..gg.','.ww..']
};
function bounds(img){
 const c=createCanvas(img.width,img.height),d=c.getContext('2d');d.drawImage(img,0,0);
 let x0=c.width,y0=c.height,x1=0,y1=0;
 const px=d.getImageData(0,0,c.width,c.height).data;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(px[(y*c.width+x)*4+3]>100){
  x0=Math.min(x,x0);y0=Math.min(y,y0);x1=Math.max(x,x1);y1=Math.max(y,y1)
 }
 return [x0,y0,x1-x0+1,y1-y0+1]
}
function slice(page,i,b,n){
 const c=createCanvas(b,b);c.getContext('2d').drawImage(page,i%n*b,Math.floor(i/n)*b,b,b,0,0,b,b);return c;
}
async function main(){
 const [folk,greet,tide]=await Promise.all(['v2/folk','v3/greet','v3/mare'].map(f=>loadImage('assets/'+f+'.webp')));
 const path='assets/v3.0.5/npcs';fs.mkdirSync(path,{recursive:true});
 const meta=[],size=104,cols=16,rows=18;
 const sheet=createCanvas(size*cols,size*rows),batch=sheet.getContext('2d');
 const contact=createCanvas(10*size,7*size),proof=contact.getContext('2d');
 for(const [i,n] of people.entries()){
  const face=n.face,known=face==null&&n.id!=='filhote',owl=n.id==='filhote',salt=i%8;
  const motif=modes[n.id],tone=colors[salt];
  if(!motif)throw Error(n.id);
  meta.push([n.id, motif]);
  if(i%rows===0)batch.clearRect(0,0,sheet.width,sheet.height);
  for(let col=0;col<cols;col++){
   const dir=['down','right','up','left'][col>>2],phase=col%4,step=[0,1,0,-1][phase];
   const greeting=col>=12,back=dir==='up',side=dir==='right';
   const src=owl?await loadImage('assets/owl-fly2-'+(greeting?'down':dir)+'-'+phase+'.png'):
     known?await loadImage('assets/'+n.img+'-walk-'+(greeting?'down':dir)+'-'+phase+'.png'):
     face>=36?slice(tide,(face-36)*4+(greeting?3:[0,1,0,2][phase]),tide.width/4,4):
     greeting?slice(greet,face,128,6):slice(folk,face,88,6);
   if(face>=36){
    const c=src.getContext('2d');c.clearRect(0,0,6,192);c.clearRect(186,0,6,192);c.clearRect(0,185,192,7);
    if(face===36)c.clearRect(156,80,36,105);
   }
   const [ox,oy,ow,oh]=bounds(src);
   const tmp=createCanvas(size,size),m=tmp.getContext('2d');m.imageSmoothingEnabled=false;
   const rect=(x,y,w,h,color)=>{m.fillStyle=color;m.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
   const height=Math.min(84,Math.round(88*oh/ow)),width=Math.round(height*ow/oh);
   const top=98-height,dx=52-Math.round(width/2);
   if(known||owl){
    m.drawImage(src,ox,oy,ow,oh,dx,top,width,height);
   }else{
    const raw=createCanvas(size,size),r=raw.getContext('2d');r.imageSmoothingEnabled=false;
    r.drawImage(src,ox,oy,ow,oh,dx,top,width,height);
    // Desenhar pernas com dois apoios, braço em oposição e rosto em três quartos.
    for(let y=top;y<98;y++){
      if(y<80){
       let shift=side?Math.round(4*Math.sin((y-top)/height*Math.PI)):0;
       let lift=y<64&&phase%2?1:0;
       const arm=y>top+height*.48&&y<80;
       if(arm){
        for(const [x,w,o] of [[0,32,-1],[32,40,0],[72,32,1]])
         m.drawImage(raw,x,y,w,1,x+shift+o*step,y-(o?o*step:0),w,1);
       } else m.drawImage(raw,0,y,104,1,shift,y-lift,104,1);
      }else{
       const swing=Math.round((y-79)*step*(side?.31:.09));
       for(const o of [-1,1]){
        const x=o<0?0:52;
        m.drawImage(raw,x,y,52,1,x+o*swing,y-(step===o?Math.round((y-79)*.17):0),52,1);
       }
      }
    }
    if(back){
     // Nuca, mechas, capa bordada e fivela. A silhueta externa conserva chapéus e adereços.
     const bald=face===8||face===37, color=bald?'#bb7149':'#'+hair[face];
     m.save();
     m.globalCompositeOperation='source-atop';
     for(let y=0;y<37;y++){
      const half=19+Math.round(5*Math.sin(y/37*Math.PI))-Math.max(0,y-30);
      const topY=top+14+y;
      rect(52-half,topY,half*2,1,color);
      for(let x=1-half;x<half;x++){
        const d=(x+5)**2/510+(y-10)**2/610;
        const lock=((x+36+Math.floor(Math.cos(y*.16+x*.04)*2))%7);
        const light=d<.18?'#fff3c638':d>.92?'#21183188':d>.6?'#28193f59':'#ffd9b014';
        rect(52+x,topY,1,1,!bald&&y>12&&lock<2?'#240e2644':light);
      }
     }
     m.restore();
     if(!bald)for(let v=-14;v<=14;v+=7){
      const len=4+(Math.abs(v)+face)%7;
      for(let t=0;t<len;t++)rect(50+v+Math.floor(t/4),top+43+t,6-Math.floor(t/2),1,t===len-1?pen:color);
     }
     for(let y=0;y<29;y++){
      // O tecido alcança o extremo da oscilação quando os pés voltam à base.
      const wind=phase===2?Math.sin(y*.07)*y/8:0;
      const w=15+Math.floor(y*.32),x=52+Math.round(step*y/10+wind);
      rect(x-w,top+45+y,w*2,1,pen);rect(x-w+2,top+45+y,w*2-4,1,y<2||y===26?gold:tone);
      rect(x-w+4,top+45+y,3,1,'#ffe79360');rect(x+w-7,top+45+y,5,1,'#190e315c');
     }
    }
   }
   function stamp(name,x,y){
    const pix=ornaments[name];
    for(const outline of [true,false])pix.forEach((row,j)=>[...row].forEach((p,k)=>{
     if(p==='.')return;const b=outline?1:0;
     rect(x+2*k-b,y+2*j-b,2+2*b,2+2*b,outline?pen:({r:tone,R:'#ff7851',g:gold,w:ivory})[p]);
    }));
   }
   const turn=side?2:0;
   if(!owl){
    const tail=i%3,cy=top+Math.round(height*.49);
    // A pala acompanha os ombros. A barra abre no passo.
    if(!back&&n.id.startsWith('job')){
     const left=i%2===0?-1:1;
     for(let j=0;j<31;j++){
       const dist=15+Math.floor(j*.41)+Math.round(Math.sin(phase*Math.PI/2+j*.06)*3);
       const x=52+left*dist+turn, w=10+Math.floor(j/6);
       rect(x-6,cy+j,w,1,pen);rect(x-5,cy+j,w-2,1,j===1||j===27?gold:tone);
       rect(x-2,cy+j,2,1,'#fff8b951');rect(x+3,cy+j,2,1,'#28163470');
     }
    }
    if(!back){
     const u=52+(i%2===0?-1:1)*Math.round(width*.25)+turn;
     for(let l=0;l<16+tail*3;l+=2){
       const x=u+Math.round(Math.sin((l+phase*3)/6)*l/6);
       rect(x-3,cy+l,7,2,pen);rect(x-2,cy+l,5,2,l===12?gold:tone);
     }
     stamp(tail===0?'sino':'estrela',u-6,cy-4);
    }else if(!known)stamp(motif,45,top+52);
    let hx=52+(i%2?-1:1)*Math.min(23,Math.round(width*.23))+turn;
    if(['crista','lente'].includes(motif))hx=52;
    stamp(motif,hx-7,top+(motif==='crista'?-8:motif==='lente'?10:5)-(phase%2));
    if(greeting){
     const x=24+phase*2,y=top+18-[0,5,8,4][phase];
     if(known){rect(x+2,y+4,10,24,pen);rect(x+4,y+6,6,20,tone);rect(x+3,y-2,10,11,pen);rect(x+5,y,6,7,'#ffcd93')}
     rect(x-5,y-5,2,6,gold);rect(x-7,y-3,6,2,ivory);
    }
   }else stamp('pluma',52,top+4);
   m.clearRect(0,0,size,2);m.clearRect(0,100,size,4);
   m.clearRect(0,0,2,size);m.clearRect(102,0,2,size);
   if(col===0)proof.drawImage(tmp,i%10*size,Math.floor(i/10)*size);
   batch.drawImage(tmp,col*size,(i%rows)*size)
  }
  if((i+1)%rows===0||i===people.length-1){
   const part=Math.floor(i/rows),last=(i%rows+1)*size;
   cp.execFileSync('convert',['png:-','-crop',sheet.width+'x'+last+'+0+0','+repage','-define','webp:lossless=true',path+'/folk'+part+'.webp'],{input:sheet.toBuffer('image/png')})
  }
 }
 fs.writeFileSync('data/folk305.js',"'use strict';\nconst folkIndex305 = "+JSON.stringify(meta,null,0).replaceAll('],[','],\n  [')+';\n');
 fs.writeFileSync('docs/3.0.5/moradores.png',contact.toBuffer('image/png'));
}
main().catch(e=>{console.error(e);process.exitCode=1});
