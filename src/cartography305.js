'use strict';
// Carta do Cartógrafo. Coordenadas dos destinos preservadas para toque e viagem.
const cartography305=(()=>{
 const ink='#29243b',cream='#fff0be',honey='#ebb66d',sea='#16445a';
 const biome=['#95b862','#59a481','#8299b3','#e4b676','#a36b62','#9983b8'];
 const marks=['map-windmill','m2-barn','forest-pine','t4-arch','t4-temple','t5-ruin1',
   'forest-willow','m2-house-blue','m2-bridge','beasts24','land9','flantern-0','land15',
   't5-stairs-wide','t4-rock5','beasts14','land2','extra12','extra4','land1','land3',
   'land4','land5','land6','land7','land10','land11','land10','land11','land12',
   'land13','land14','flantern-0','tide8'];
 let cached;
 function background(m,points,region){
  if(cached){m.drawImage(cached,0,0);return}
  const c=cached=document.createElement('canvas');
  c.width=852;c.height=462;
  const p=c.getContext('2d');p.imageSmoothingEnabled=false;
  function dot(x,y,w,h,col){p.fillStyle=col;p.fillRect(2*Math.floor(x/2),2*Math.floor(y/2),w,h)}
  function channel(x,y,r,col){
   for(let a=-r;a<=r;a+=2){
    const h=Math.round(Math.sqrt(r*r-a*a));dot(x+a,y-h,2,h*2,col);
   }
  }
  // Leito marinho, plataforma continental e camada de relevo em malha de dois pixels.
  for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x+=2){
   const X=x+Math.sin(y*.067+x*.041)*9+Math.cos(y*.19-x*.27)*2;
   const Y=y+Math.sin(x*.057-y*.035)*11+Math.sin(y*.32+x*.31)*3;
   let depth=1e8,zone=0;
   for(let i=0;i<points.length;i++){
    const [u,v]=points[i],r=[10,32,33,31].includes(i)?28:54+Math.sin(i*2)*11;
    const d=((X-u)**2+(Y-v)**2*1.08)/(r*r);
    if(d<depth){depth=d;zone=region(i)}
   }
   const ripple=Math.sin(.061*x+.37*y)+Math.cos(y*.078-.126*x);
   let color=depth<.89?biome[zone]:depth<1.02?'#836344':depth<1.17?'#f3cd8e':depth<1.28?'#f8eaba':
    depth<1.47?'#62baa9':depth<1.91?'#377e87':depth<2.27?'#236077':ripple>1.85?'#376c7b':sea;
   dot(x,y,2,2,color);
   if(depth<.89){
    const level=Math.sin(X*.03+Y*.01)+Math.cos(Y*.05-X*.04);
    if(level<-.64||depth>.78)dot(x,y,2,2,'#13394435');
    if(level>1.1)dot(x,y,2,2,'#ffed9e42');
    if((x*7+y*17)%94===6)dot(x,y,2,2,'#fffacc41');
   }
  }
  function river(nodes){
   for(const [r,col] of [[6,'#475963'],[4,'#a9ece1'],[3,'#2e899b']])
    for(let i=1;i<nodes.length;i++){
     const [x,y]=nodes[i-1],[u,v]=nodes[i];
     for(let j=0;j<=60;j++)channel(x+(u-x)*j/60+Math.sin(j*.21)*1.5,y+(v-y)*j/60,r,col);
    }
  }
  river([[313,109],[311,160],[338,186],[327,237],[358,267],[367,315],[402,357],[465,374],[486,348]]);
  river([[532,93],[566,112],[548,144],[542,194],[578,221]]);
  river([[173,225],[162,265],[174,302],[151,363],[93,386],[106,445]]);
  for(const [r,color] of [[26,'#efe2a2'],[24,'#65ceb7'],[19,'#207386']])channel(497,344,r,color);
  function mountain(x,y,h){
   for(let k=0;k<h;k+=2){
    const a=2+Math.round(k*.75),snow=k<h*.34;
    dot(x-a-2,y+k,2*a+4,2,ink);
    dot(x-a+1,y+k,a+2,2,snow?cream:'#c3b298');
    dot(x+2,y+k,a-1,2,snow?'#9fc8d0':'#53536a');
    if(k>h*.25)dot(x-a/2,y+k,3,2,'#7a685e');
   }
   dot(x-h*.72,y+h,h*1.44,2,ink);
  }
  for(const [x,y,h] of [[218,126,28],[246,99,36],[272,118,26],[292,125,38],[350,54,28],[362,66,18],
   [355,177,28],[386,174,25],[434,172,20],[666,102,26],[681,116,22],[765,220,28],[603,345,21]])mountain(x,y,h);
  for(const [x,y,num] of [[94,313,6],[173,352,7],[177,263,5],[250,260,8],[317,350,5],[495,114,5],[387,281,5],
   [611,65,5],[616,187,3],[700,259,5],[691,335,4],[749,362,4],[36,365,3],[101,403,4],[446,388,4]]){
   for(let i=0;i<num;i++){
    const u=x+i%4*11,v=y+Math.floor(i/4)*14+(i%2)*6;
    dot(u-2,v,4,8,'#523441');
    for(let j=0;j<7;j++){
     const w=2+(j%4)*2;dot(u-w,v-12+j*2,w*2,3,'#163947');dot(u-w+1,v-12+j*2,w,2,'#56a573');
    }
   }
  }
  // Rosácea de oito pontas e gravura da costa.
  const cx=94,cy=115;
  for(const [r,color] of [[38,'#102635'],[36,honey],[34,sea],[29,'#205968']])channel(cx,cy,r,color);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   for(let j=0;j<(i%2?24:46);j+=2){
    const width=Math.floor((i%2?5:9)*(1-j/(i%2?24:46)));
    for(let k=-width;k<=width;k+=2)dot(cx+j*Math.sin(a)+k*Math.cos(a),cy-j*Math.cos(a)+k*Math.sin(a),3,3,k>0?'#bd594a':cream);
   }
  }
  p.drawImage(IMG.flora15,cx-14,cy-14,28,28);
  p.textAlign='center';p.font='bold 19px Georgia';p.fillStyle=cream;p.fillText('E L A R I E N',96,36);
  p.font='bold 11px Georgia';p.fillText('N',cx,63);
  for(const [name,x,y] of [[ptBR.cartography305_por_do_sol,89,190],[ptBR.cartography305_brumas,334,443],[ptBR.cartography305_ventos,209,76],
    [ptBR.cartography305_auralis,451,28],[ptBR.cartography305_lunamar,747,34],[ptBR.cartography305_aurora,700,438]]){
   dot(x-58,y-14,116,18,ink);dot(x-52,y-16,104,22,honey);dot(x-50,y-14,100,18,'#173345');
   dot(x-56,y-8,4,6,honey);dot(x+52,y-8,4,6,honey);
   p.font='bold 12px Georgia';p.fillStyle=cream;p.fillText(name,x,y);
  }
  p.strokeStyle=honey;p.lineWidth=2;p.strokeRect(4,4,844,454);
  m.drawImage(c,0,0);
 }
 function marker(m,i,x,y,cur,known,flag){
  m.save();m.setLineDash([]);m.translate(x,y);
  const box=(x,y,w,h,c)=>{m.fillStyle=c;m.fillRect(x,y,w,h)};
  const ring=(r,c)=>{for(let j=-r;j<=r;j+=2){
   const w=Math.round(Math.sqrt(Math.max(0,r*r-j*j)));box(-w,j,2*w,2,c);
  }};
  if(cur){ring(26,ink);ring(24,'#ffd058')}
  if(!known){
   ring(14,ink);ring(12,'#af8759');ring(10,'#2a3845');box(-4,-5,8,8,cream);box(-2,-3,4,6,ink);
   box(-6,0,12,8,honey);box(-1,2,2,4,ink);
  }else{
   ring(21,ink);ring(19,cur?'#ce5c3c':'#28545d');ring(17,cur?'#813743':'#193a49');
   const a=IMG[marks[i]],scale=32/Math.max(a.width,a.height),w=Math.round(a.width*scale),h=Math.round(a.height*scale);
   m.drawImage(a,-Math.round(w/2),-4-Math.round(h/2),w,h);
   box(-12,10,24,16,ink);m.fillStyle=cur?'#ffdb6c':cream;m.font='bold 14px sans-serif';m.textAlign='center';
   m.fillText(i+1,0,23);
   if(flag){
    const w=Math.ceil(m.measureText(flag).width)+8;box(-w/2,-33,w,15,ink);
    m.fillStyle='#fff189';m.fillText(flag,0,-21);
   }
  }
  m.restore();
 }
 return {background,marker};
})();
