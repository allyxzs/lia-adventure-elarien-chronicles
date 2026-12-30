'use strict';
// Os tecidos são tingidos uma única vez por célula. A máscara de opacidade,
// o centro dos pés e os olhos vêm da folha aprovada.
const fabrics310={
  lia:   ['lunar','Cavaleira da Lua','#19335b','#247dbe','#8beafa','#fff1ae'],
  lari:  ['iris','Íris do Vale','#422559','#8b51ae','#deb5ff','#ffe9a8'],
  luccas:['tide','Lança das Marés','#093c52','#128591','#76e1cb','#ffd684'],
  dani:  ['star','Noite Estrelada','#282466','#5050bc','#a2a3ff','#ffda84'],
  alice: ['grove','Flecha de Jade','#0c4843','#219066','#95e487','#fff0a8'],
  julia: ['solar','Chama Solar','#672233','#c74429','#ff9b27','#ffea93']
};
function outfit310(id,player=state){
  const key=player?.skins?.[id];
  return id==='julia'&&key==='forest'?'forest':key&&key===fabrics310[id]?.[0]?key:'normal';
}
function outfits310(player){
  return Object.fromEntries(Object.keys(fabrics310).map(id=>[id,outfit310(id,player)]));
}
const dyes310=new WeakMap(),dyed310=new WeakSet();
function dress310(img,id,key=outfit310(id)){
  const set=fabrics310[id];
  if(!img||!set||set[0]!==key)return img;
  if(dyes310.has(img))return dyes310.get(img);
  const w=img.width,h=img.height,c=crop(img,0,0,w,h),g=c.getContext('2d');
  const bitmap=g.getImageData(0,0,w,h),d=bitmap.data;
  const colors=set.slice(2).map(str=>str.slice(1).match(/../g).map(x=>parseInt(x,16)));
  const big=w===144, start=big?65:44, end=big?111:id==='dani'?102:86;
  for(let y=start;y<end;y++)for(let x=0;x<w;x++){
    const idx=4*(y*w+x),r=d[idx],v=d[idx+1],b=d[idx+2];
    if(d[idx+3]<32||r+v+b<76)continue;
    const center=Math.abs(x-w/2);
    let ink=-1;
    switch(id){
      case 'lia':
        if(r-b<45&&r-v<45&&v<=r+12&&b<=r+25&&r<174)ink=(r-24)/43;
        break;
      case 'lari':
        if(r>160&&v>105&&b>78&&r-v<70&&v-b<60&&center<24&&y<90)ink=(v-107)/72;
        else if(y>=88&&center<20&&r>65&&r<185&&v<105&&b<94&&r>v*1.25)ink=(r-54)/65;
        break;
      case 'luccas':
        if(b>=r-18&&v>86&&Math.abs(r-v)<28&&y<66)ink=(r-90)/106;
        if(y>=65&&r<110&&b>v&&b>r-12)ink=(r-35)/65;
        break;
      case 'dani':
        if(r>v*1.6&&r>b*1.15&&b>v&&r>47&&r<169)ink=(r-40)/58;
        break;
      case 'alice':
        if(r>v*1.65&&r>b*1.32&&b>=v*.93&&r>53&&y<79)ink=(r-56)/88;
        break;
      case 'julia':
        if(v>=r*.76&&v>b*1.45&&y>58)ink=(v-30)/69;
        else if(y<62&&r>135&&b>87&&Math.abs(v-b)<47&&r-v<49)ink=(v-80)/118;
        break;
    }
    if(ink<0)continue;
    // Bordado descontínuo na barra. O detalhe acompanha as dobras de cada pose.
    const edge=big?104:id==='dani'?94:id==='luccas'?61:76;
    if(y===edge||y===edge-2&&x%6<2)ink=3;
    const z=Math.min(2,Math.floor(ink)),f=Math.min(1,ink-z);
    for(let j=0;j<3;j++)d[idx+j]=Math.round(colors[z][j]*(1-f)+colors[z+1][j]*f);
  }
  g.putImageData(bitmap,0,0);
  dyes310.set(img,c);dyed310.add(c);return c;
}
function skinLabel310(id){return id==='julia'?ptBR.looks_button:ptBR.looks_prefix+party[id][0]}
