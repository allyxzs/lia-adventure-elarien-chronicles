'use strict';
// 3.0.5 · Jardins gravados. A camada estática é composta só na entrada da área.
// Unidades de mundo, pixel lógico de 2; o cache mantém somente o mapa corrente.
const Landscape305 = (() => {
  const TAU = Math.PI * 2, { sin, cos, round, floor, abs } = Math;
  const ink = '#35253f', bronze = '#9c603b', gold = '#eab761', light = '#fff3ba';
  const palette = {
    mel: ['#794638','#bd704a','#d5985c','#dfaa70','#efc580','#fff0ad'],
    cedro: ['#472335','#763940','#95503e','#ad6540','#bd7746','#efab62'],
    jade: ['#183337','#296463','#468c79','#58a486','#83bf97','#cae9ae'],
    pedra: ['#25213f','#3a3955','#505370','#616887','#7c8caa','#b2cdd3'],
    marfim: ['#644458','#9f6962','#bd9678','#d6a988','#e5c89c','#fff0c3'],
    noite: ['#181530','#272347','#37355d','#3e4770','#59618c','#818fc0'],
    gelo: ['#2d3953','#436084','#5e83a1','#7599ae','#92b4c5','#e4f9fa'],
    rosado: ['#432443','#603150','#874264','#a35476','#b66c85','#efa698'],
  };
  // Cada trecho percorre o centro da faixa. Divisões seguem as bifurcações do mapa.
  // [material, largura, coordenadas da trilha / caminhos paralelos]
  const routes = {
    cripta:['pedra',68,[[110,1080,540,814,967,810,1140,513,1810,140],[960,70,1030,412,967,810]]],
    vale:['mel',72,[[70,820,425,780,914,756,1280,795,1560,675,2040,730,2500,820],[1280,70,1350,420,1280,795,1280,1090,890,1190,790,1140]]],
    miralume:['jade',146,[[70,620,730,632,974,620,1860,620],[340,920,515,670,580,410,580,290],[1480,940,1380,695,1428,330]]],
    rota:['marfim',70,[[70,620,535,616,1000,390,1390,390,1740,626,2240,620],[1770,620,1680,320,1750,70],[535,616,941,846,1450,846,1740,626]]],
    lago:['jade',70,[[70,780,290,780,395,475,401,291,1240,244,1916,308,2240,200],[290,780,384,1080,375,1320,715,1244,1150,1302,1150,580]]],
    ilha:['rosado',122,[[640,880,640,450,640,162],[206,450,1080,450]]],
    bosque:['cedro',68,[[960,1140,1020,948,886,773,870,515,1030,358,960,130]]],
    mina:['noite',88,[[80,1120,460,1180,990,1170,1200,840,1150,240],[1200,840,1800,730,2240,700]]],
    galerias:['pedra',78,[[70,620,1860,620],[960,70,960,620]]],
    montanhas:['gelo',92,[[80,1320,535,1250,962,1270,2115,1120,2120,845,255,832,237,520,2240,300]]],
    observatorio:['noite',186,[[80,920,1860,920],[1520,920,1520,325]]],
    auralis:['marfim',204,[[60,780,930,758,1440,744,2200,730],[1150,260,1150,1280],[430,1150,1150,1280,1790,1120]]],
    caverna:['jade',60,[[640,880,580,675,640,500,640,112]]],
    biblioteca:['rosado',156,[[72,720,1810,720],[965,720,965,240]]],
    fortaleza:['noite',112,[[70,720,500,720,561,555,1330,555,1520,720,1840,720]]],
    palacio:['rosado',198,[[70,720,1840,720],[970,258,970,975,1380,1040]]],
    porto:['cedro',146,[[70,720,1840,720],[300,430,380,720,400,1245],[900,440,880,1245],[1500,430,1350,720,1360,1245]]],
    coracao:['noite',252,[[80,720,1390,720],[1190,270,1190,1125]]],
  };
  const finishes = {
    jardins:'marfim', subsolo:'pedra', noctel:'noite', cinzas:'rosado', pantano:'cedro',
    costa:'mel', santuario:'gelo', eclipse:'noite', varzea:'jade', avesso:'marfim',
  };
  let cache, c;
  const cloth = new Map();
  const seed = (x,y) => {
    const n = Math.imul(x|0,9154881) ^ Math.imul(y|0,711469) ^ 931361;
    return ((Math.imul(n ^ (n >>> 15), 411197) >>> 6) & 1023) / 1024;
  };
  const box = (x,y,w,h,f) => {
    c.fillStyle = f;
    c.fillRect(round(x),round(y),round(w),round(h));
  };
  function path(vertices) {
    c.beginPath();
    c.moveTo(vertices[0],vertices[1]);
    for (let i=2;i<vertices.length;i+=2) c.lineTo(vertices[i],vertices[i+1]);
  }
  function shape(f,...vertices) {
    path(vertices); c.closePath(); c.fillStyle = f; c.fill();
  }
  function stroke(f,width,vertices) {
    path(vertices); c.strokeStyle = f; c.lineWidth = width; c.stroke();
  }
  function oval(x,y,w,h,f,b=0) {
    c.beginPath(); c.ellipse(x,y,w,h,0,0,TAU);
    if(b) { c.strokeStyle=f; c.lineWidth=b; c.stroke(); }
    else { c.fillStyle=f; c.fill(); }
  }
  function glint(x,y,r,f) {
    box(x-r,y-1,2*r,2,f); box(x-1,y-r,2,2*r,f);
    if (r>5) box(x-3,y-3,6,6,f);
  }
  function stamp(key,x,y,w,h) {
    const im=IMG[key];
    if(!im)return;
    h ??= round(w*im.height/im.width);
    c.drawImage(im,round(x-w/2),round(y-h),round(w),round(h));
  }
  function tile(x,y,w,h,p,u) {
    const d=2+2*floor(2*u);
    box(x+d,y,w-d*2,h,p[0]); box(x,y+2,w,h-5,p[0]);
    box(x+d,y,w-d*2,h-4,p[5]); box(x+2,y+2,w-4,h-6,p[2+floor(u*3)]);
    box(x+d+2,y+1,w*(.19+u*.31),2,'#fff5c14a');
    box(x+4,y+h-5,w-9,2,'#3a20473d');
    box(x+w-8,y+round(.36*h),3,3,p[1]+'75');
    if(u>.6)box(x+w-13,y+round(.36*h)-2,4,2,p[5]);
  }
  // Oito padrões ladrilháveis, 192 × 192 no mundo, seis módulos de 32 em cada eixo.
  function swatch(id) {
    if(cloth.has(id))return cloth.get(id);
    const p=palette[id], old=c, sheet=document.createElement('canvas');
    sheet.width=sheet.height=96; c=sheet.getContext('2d');
    c.scale(.5,.5); box(0,0,192,192,p[1]);
    const wood=id==='cedro', width=wood?96:48;
    for(let row=0;row<6;row++){
      for(let i=-1;i<192/width;i++){
        const x=(row%2)*width/2+i*width, y=row*32;
        const u=seed((i+192/width)%(192/width),row);
        tile(x,y,width-1,32,p,u);
        if(wood){
          box(x+10,y+6,4,4,p[0]);box(x+10,y+6,2,2,p[5]);
          box(x+17,y+14,30+u*42,2,p[1]); box(x+36,y+18,14+u*32,2,p[5]+'68');
        }else if(id==='noite' || id==='marfim'){
          if(row%3===0 && !(i%2))glint(x+24,y+15,7,p[5]);
        }else if(u>.66){
          stroke(p[1],2,[x+30,y+28,x+27,y+18,x+33,y+14,x+31,y+11]);
        }
      }
    }
    c=old; cloth.set(id,sheet); return sheet;
  }
  function pattern(id) {
    const tile=c.createPattern(swatch(id),'repeat');
    tile.setTransform(new DOMMatrix().scale(2));
    return tile;
  }
  function road(id,width,lines) {
    const p=palette[id], surface=pattern(id), rural=width<100;
    c.lineJoin='round'; c.lineCap='round';
    const layers=rural
      ? [['#34243b4a',width+12],[p[1]+'bd',width+6],[surface,width-4]]
      : [['#34243b70',width+12],[p[1],width+6],[p[5],width+2],[surface,width-6]];
    if(width>=140)layers.push(['#42233869',width-26],[surface,width-38]);
    for (const [fill,sw] of layers) for(const line of lines)stroke(fill,sw,line);
    // Lascas na orla dos caminhos campestres.
    if(rural)for(const line of lines)for(let i=2;i<line.length;i+=2){
      const x=line[i-2],y=line[i-1],dx=line[i]-x,dy=line[i+1]-y,d=Math.hypot(dx,dy);
      for(let j=8;j<d;j+=9){
        const u=seed(x+y,j), s=(width/2-3+u*12)*(seed(j,y)>.49?1:-1);
        if(u>.91)continue;
        const xx=x+dx*j/d-dy*s/d,yy=y+dy*j/d+dx*s/d;
        c.globalAlpha=.72;
        if(u>.64)tile(xx-7,yy-4,16+u*7,11+u*4,p,u);
        else {
          oval(xx,yy,4+u*10,3+u*5,p[1]); oval(xx-1,yy-1,3+u*9,2+u*5,p[3]);box(xx-3,yy-3,5,2,p[5]);
        }
        c.globalAlpha=1;
      }
    }
  }
  function rosette(x,y,r,id,n=8,open=false) {
    const p=palette[id], sy=.69;
    c.save(); c.translate(x,y); c.scale(1,sy);
    if(!open)oval(0,0,r,r,pattern(id));
    for(const [s,w,f] of [[1,10,p[0]],[1,5,p[5]],[.92,8,p[1]],[.9,3,p[5]],[.68,5,p[1]],[.63,3,p[5]]])
      oval(0,0,s*r,s*r,f,w);
    for(let i=0;i<n;i++) {
      c.rotate(TAU/n);
      const w=r*.94*sin(Math.PI/n);
      shape(p[0],0,-.89*r,w,-.52*r,0,-.16*r,-w,-.52*r);
      shape(p[3],0,-.85*r,w*.86,-.52*r,0,-.22*r,-.86*w,-.52*r);
      shape(p[5],0,-.85*r,w*.86,-.52*r,0,-.22*r,w*.46,-.52*r);
      shape(p[1],0,-.74*r,w*.46,-.52*r,0,-.32*r,-w*.46,-.52*r);
      glint(0,-.53*r,r*.066,gold);
      c.save(); c.rotate(Math.PI/n); glint(0,-.81*r,r*.055,p[5]); c.restore();
    }
    oval(0,0,r*.25,r*.25,p[1]);oval(0,0,r*.22,r*.22,p[5],4);
    c.restore();
  }
  // Objetos desenhados em poses discretas. O estúdio e o jogo consultam a mesma folha em memória.
  const studio = {};
  function object(name,width,height,frames,fps,paint) {
    let sheet;
    studio[name]={width,height,frames,fps,draw(context,x,y,i){
      if(!sheet) {
        sheet=document.createElement('canvas');
        const w=width/2,h=height/2,old=c;
        sheet.width=w*frames; sheet.height=h;
        c=sheet.getContext('2d'); c.imageSmoothingEnabled=false;
        for(let j=0;j<frames;j++) {
          c.save(); c.translate(j*w+w/2,h); c.scale(.5,.5);
          c.beginPath(); c.rect(-w,-height,width,height); c.clip();
          paint(TAU*j/frames,j); c.restore();
        }
        c=old;
      }
      context.drawImage(sheet,(i%frames)*width/2,0,width/2,height/2,round(x-width/2),round(y-height),width,height);
    }};
  }
  const objects={
    robin:ptBR.landscape308_robin, hare:ptBR.landscape308_hare, koi:ptBR.landscape308_koi, wax:ptBR.landscape308_wax,
    opal:ptBR.landscape308_opal, bells:ptBR.landscape308_bells,
    sail:ptBR.landscape305_vela_da_enseada, cress:ptBR.landscape305_taboa, ore:ptBR.landscape305_quartzo_do_eco, torch:ptBR.landscape305_candeia_do_bosque,
    rose:ptBR.landscape305_heraldica_de_auralis, grain:ptBR.landscape305_espigas, moon:ptBR.landscape305_astrolabio, pennant:ptBR.landscape305_flamula_coral,
    falls:ptBR.landscape305_cascata, flag:ptBR.landscape305_estandarte_da_guarda, fountain:ptBR.landscape305_chafariz_da_rainha,
    roots:ptBR.landscape305_raizes_antigas, star:ptBR.landscape305_brasa_da_fenda, moth:ptBR.landscape305_mariposa_de_vidro,
  };
  // 3.0.8 · Miniaturas em grade de 2 px. Cada parte tem seu próprio pivô.
  function pixels(rows,colors,left,base){
    for(let i=0;i<rows.length;i++)for(let j=0;j<rows[i].length;j++){
      const f=colors[rows[i][j]];
      if(f)box(left+j*2,base-(rows.length-i)*2,2,2,f);
    }
  }
  const plumage={k:'#211d37',d:'#363767',b:'#456794',a:'#88c8e8',w:'#fff8ce',o:'#df6942',g:'#ffb34c'};
  object(objects.robin,64,44,16,6,(t,j)=>{
    const dip=[0,2,6,8,4,2][j-8]||0,tail=round(cos(t))*2;
    pixels(['kkk','kbakk','.kdbbkk','..kkddkk','....kkkk'],plumage,-20,-10+tail);
    pixels(['......kk.kk','......kg.ko','......kkkkkk'],plumage,-14,-2);
    pixels(['....kkkkkkk','..kkbbaaaabk','.kbaawbbbdook','kdbbbbdkkgoook','kkddkkkwwggoook','.kkkddwwwwwgok','...kkdwwwwwdk','.....kkkkkkk'],plumage,-14,-6);
    pixels(['..kkkkk','.kbaabbk','kbabbbbdk','kbbwkkwdkk','kdbwkkwkgok','kdggggokkk','.koggoook','..kwwggk'],plumage,dip,-14+dip);
    if(j===4)box(8,-22,4,2,'#d9d3b2');
  });
  object(objects.hare,56,58,12,5,(t,j)=>{
    const f={k:'#39203a',d:'#985350',b:'#d88d62',a:'#ffc882',w:'#ffefc2',p:'#f18379'};
    const hop=round(sin(t))*2;
    c.save();c.translate(-18,-14+hop);
    pixels(['.kkk','kwwwk','kwawk','.kdk'],f,-6,4);c.restore();
    pixels(['....kkkkkk','..kkbaaaaakk','.kaaaabbbabbk','kabbbbbbbbbbbk','kabbdddbbbbaabk','kbbdaabbdbbwwwk','kbbbaabbdwwwwk','kdbbbbdddwdwk','.kdddaabkdwak','..kkkkkkkkkkk'],f,-18,-2);
    pixels(['.kk','kawk','kapk','kbpk','kbpk','.kbk','.kbk','..kk'],f,8,-30+hop);
    c.save();c.translate(4,-26+hop);c.rotate(-.36-.32*cos(t));
    pixels(['.kk','kawk','kapk','kapk','kbpk','kbpk','.kdk','..kk'],f,-4,0);c.restore();
    pixels(['..kkkkkk','.kaaaaabk','kabbbaaaak','kbabbbkwwk','kbbbbwkkwak','kdbbbaawwpkk','.kdbwwwwwkk','..kdwwwwk','...kkkkk'],f,0,-16+hop);
    if(j===7)box(12,-28+hop,4,4,f.a);
  });
  object(objects.koi,56,36,8,7,(t)=>{
    const f={k:'#174f60',r:'#ba5132',o:'#ff9052',w:'#fff0ad',p:'#ffd17f',b:'#659e9c'};
    pixels(['kkk','kppkk','.kopok','..krrok','..krok','.kpook','kpwkk','kkk'],f,-24,-10+round(sin(t)*4));
    pixels(['.....kk','....kopk','..kkwpwkkkkkk','.kwoooowwwoook','kworppwwwoowppk','krowppwwwowkkook','kroowwwwooorrppk','.krrrooorrrrbkk','..kkbbbbbbkkk','....kkkopk','.......kk'],f,-14,-6);
    box(2,-12+round(cos(t))*2,6,2,f.w);
  });
  object(objects.wax,72,72,10,7,(t)=>{
    oval(0,-7,30,6,'#26183399');
    oval(0,-10,29,6,ink);oval(0,-12,28,6,gold);oval(0,-12,25,4,bronze);
    for(const [x,y,h] of [[-16,-14,18],[4,-14,32],[16,-10,14],[-6,-10,20]]){
      box(x-6,y-h-2,12,h+4,ink);box(x-4,y-h,8,h,'#c88963');
      box(x-4,y-h,6,h,'#ffdda0');box(x-4,y-h,8,4,light);box(x,y-h+2,2,7,light);
      box(x-2,y-h-4,2,4,ink);
      const sway=round(sin(t+x)*1.35)*2;
      pixels(['..r.','.ror','royo','ryyo','.ww.'],{r:'#db5129',o:'#ffa330',y:'#ffdc4a',w:'#fffad6'},x-4+sway,y-h-4);
      box(x+sway,y-h-14+round(cos(t+x))*2,2,4,gold);
    }
  });
  object(objects.opal,84,64,12,5,t=>{
    oval(0,-8,36,7,'#191236a6');
    for(const [x,y,h] of [[-18,-10,14],[8,-11,25],[24,-7,8],[-6,-5,10]]){
      box(x-4,y-h,8,h,ink);box(x-2,y-h,4,h-2,'#7aa8cc');box(x-2,y-h,2,h-4,'#e8e8fb');
      const f={d:'#271c53',m:'#585aa9',b:'#32afa8',s:'#4ee2ce',w:'#ccfff7'};
      pixels(['....dddddd','..ddsswwssd','.dswsssssbsd','.dswssbsbbbd','dsbsbbbbbmbbd','dbbbbbmmmmmbd','dmmsmmmsmmmmd','.ddddddddddd'],f,x-12,y-h);
      box(x+2,y-h-12,4,2,'#ffffff');
      c.save();c.globalAlpha=.6+.35*sin(t+x);glint(x-4,y-h-10,4,light);c.restore();
    }
  });
  object(objects.bells,92,66,12,5,t=>{
    oval(0,-6,36,5,'#172e3868');
    for(let i=0;i<9;i++){
      const x=i*6-24,y=-8+round(sin(i))*2,h=10+round(seed(i,45)*10)*2;
      const end=x+round((i-4)*1.6+sin(t+i*.5)*h/15)*2;
      stroke('#183b32',4,[x,y,end,y-h]);stroke('#91ba42',2,[x,y,end,y-h]);
      const dir=i%2?1:-1;
      shape('#32643a',x-2,y,x+dir*11,y-14,x+dir*10,y-5,x,y+1);
      stroke('#9ecd52',2,[x,y,x+dir*10,y-12]);
      if(i%3!==1)pixels(['..dd.','.dwwd','dwpwod','dpoodd','..g..'],{
        d:'#662e55',w:'#fff8ce',p:i%3?'#fc94a0':'#ffc862',o:i%3?'#d54a75':'#f5813d',g:gold,
      },end-6,y-h+4);
    }
  });

  // Associações locais em coordenadas do mundo, fora das rotas de colisão.
  const habitats={
    village:[['robin',866,578],['robin',1026,579,.86],['bells',684,488],['bells',1081,719,.83],
      ['bells',820,451,.74],['bells',1098,450,.7],['bells',896,845],['hare',1220,703],['robin',702,360]],
    campos:[['hare',483,386],['robin',238,340],['bells',404,410],['bells',704,520],['hare',1368,768]],
    forest:[['hare',1684,1842],['bells',1638,1862,.74],['bells',1397,1952],['hare',1316,1420],['robin',1622,951]],
    templepath:[['robin',1193,1345],['bells',1060,1444],['bells',1396,1389],['hare',744,812]],
    temple:[['wax',1066,1334],['wax',1238,1334],['wax',1016,740],['wax',1288,740]],
    cripta:[['opal',394,949],['opal',584,1102,.72],['wax',906,698],['opal',1418,540]],
    vale:[['robin',240,851],['bells',454,877],['bells',729,797],['hare',1337,620]],
    miralume:[['robin',424,615],['bells',336,679],['robin',757,532],['bells',1464,860]],
    rota:[['hare',484,523],['bells',448,541],['bells',269,727],['robin',1014,572]],
    lago:[['bells',361,1028],['robin',412,1055],['bells',259,824],['hare',1258,631]],
    ilha:[['opal',484,788],['bells',816,808],['robin',604,754]],
    bosque:[['opal',746,1081],['opal',1158,1007,.74],['hare',1215,1030],['opal',688,400]],
    mina:[['opal',339,1018],['opal',673,1185,.8],['opal',1628,1058]],
    galerias:[['opal',464,550],['opal',620,729,.72],['opal',1510,530]],
    montanhas:[['hare',399,1438],['bells',350,1444,.69],['robin',705,1322],['bells',1416,818,.84]],
    ponte:[['robin',358,465],['robin',706,676,.76],['robin',1606,412]],
    observatorio:[['wax',443,996],['wax',730,874],['wax',1490,686]],
    auralis:[['robin',226,748],['robin',255,770,.72],['bells',418,890,.67],['robin',1254,675]],
    caverna:[['opal',461,787],['opal',818,800,.85],['opal',706,514]],
    jardins:[['hare',451,712],['bells',495,750],['robin',673,682],['bells',1130,770]],
    biblioteca:[['wax',320,632],['wax',422,818],['wax',1026,632],['wax',1406,818]],
    subsolo:[['opal',222,645],['opal',515,794],['opal',1451,752]],
    noctel:[['wax',262,645],['opal',479,820],['wax',1387,810]],
    cinzas:[['wax',471,605],['opal',736,849,.76],['wax',1334,667]],
    pantano:[['opal',245,827],['opal',464,606,.84],['bells',701,854],['opal',1484,614]],
    porto:[['robin',323,692],['robin',493,802],['robin',1456,728]],
    costa:[['robin',259,796],['robin',292,812,.75],['robin',1332,678]],
    fortaleza:[['wax',291,657],['wax',478,786],['wax',1030,620]],
    santuario:[['wax',255,809],['wax',389,809],['opal',748,838],['opal',1531,832]],
    eclipse:[['wax',334,803],['wax',516,600],['wax',1430,656]],
    palacio:[['wax',356,615],['wax',356,819],['wax',1116,819]],
    coracao:[['wax',256,616],['wax',456,811],['wax',1216,934]],
    varzea:[['bells',249,815],['hare',386,808],['bells',413,837],['robin',1230,707]],
    avesso:[['robin',264,745],['robin',484,655],['robin',1243,775]],
  };
  function curtains(x,w,fill,accent){
    const r=w/2+5;
    box(x-r-14,15,w+38,7,ink);
    box(x-r-13,16,w+36,3,gold);
    for(const side of [-1,1]){
      c.save();c.translate(x,0);c.scale(side,1);
      glint(r+12,18,5,light);
      shape(ink,r-17,21,r+9,21,r+8,76,r+14,122,r-7,118,r+1,76);
      shape(fill,r-14,22,r+7,22,r+5,76,r+11,118,r-4,115,r+3,76);
      stroke(accent,2,[r-7,22,r+4,77,r,113,r+11,116]);
      stroke('#fff6db54',2,[r+2,23,r+5,67]);
      box(r-2,72,12,7,bronze);box(r-2,72,12,4,gold);
      box(r+9,75,2,15,gold);box(r+7,87,6,7,accent);box(r+8,87,3,4,light);
      c.restore();
    }
  }
  function school(w,time){
    if(w.w<158||w.h<96||(w.w===160&&seed(w.x,w.y)>.18))return;
    if(state.area==='cinzas'||state.area==='coracao'||(state.area==='rota'&&!skyState().healed))return;
    const fish=studio[objects.koi];
    const t=time*.59+seed(w.x,w.y)*TAU;
    for(let j=0;j<(skyPower()===2?3:2);j++){
      const u=t+j*.55;
      const x=w.x+w.w*.5+Math.min(w.w*.5-32,190)*sin(u);
      const y=w.y+w.h*.5+Math.min(w.h*.5-34,80)*cos(u)+j*7;
      if(!visible(x,y,40))continue;
      c.save();c.translate(round(x),round(y));c.globalAlpha=.67;
      c.scale((1-j*.13)*Math.max(-1,Math.min(1,cos(u)*4)),1-j*.13);
      fish.draw(c,0,0,phase(fish,time,w.x,j));
      box(-18,-14,21,2,'#bcfff9ac');box(6,-10,13,2,'#ecfffc9c');
      c.restore();
    }
  }
  function gem(x,y,w,h,bright) {
    shape('#222041',x-w-4,y-h*.68,x-2,y-h-5,x+w+3,y-h*.8,x+w,y-6,x,y,x-w-4,y-6);
    shape('#6dd9ed',x-w,y-h*.66,x,y-h,x+w,y-h*.78,x+w-4,y-11,x,y-6,x-w,y-9);
    shape('#2065ae',x,y-h*.57,x+w,y-h*.78,x+w-4,y-11,x,y-6);
    shape('#4763bb',x-w,y-h*.66,x,y-h*.57,x,y-6,x-w,y-9);
    shape('#9be5fe',x-w,y-h*.66,x,y-h*.57,x-5,y-26,x-w,y-9);
    shape('#d4fcf6',x-w,y-h*.66,x,y-h,x+3,y-h*.9,x-3,y-h*.68);
    if(bright)glint(x-4,y-h*.69,9,'#efffff');
  }
  object(objects.ore,128,146,8,6,(t,j)=>{
    oval(0,-11,49,9,'#1d163e70');
    for(const [dx,h,tilt,phase] of [[-8,80,-.5,4],[12,94,.4,2],[0,126,-.07,1],[-12,45,-.87,7],[14,50,.85,5]]) {
      c.save(); c.translate(dx,-4); c.rotate(tilt); gem(0,0,h*.15,h,j===phase); c.restore();
    }
    for(let i=0;i<3;i++)glint(-32+32*i,-106+22*sin(t+2*i),3+2*cos(t+2*i),'#d8fbff');
  });
  object(objects.sail,152,158,12,6,t=>{
    const d=round(3*sin(t));
    box(-57,-5+sin(t)*2,89,2,'#ecffe2ac');
    box(1,-9,61,2,'#78d9eba2');
    c.save(); c.translate(0,d-4);
    shape('#362346',-69,-46,-24,-37,59,-39,71,-49,57,-21,36,-12,-45,-13);
    shape('#ad5d39',-62,-41,-13,-34,59,-36,52,-23,34,-17,-43,-17);
    stroke('#fbcb71',4,[-62,-42,-15,-35,55,-37,65,-44]);
    for(let i=-38;i<45;i+=21){box(i,-32,10,11,ink);box(i+2,-30,5,5,gold);}
    box(-6,-139,8,106,ink);box(-4,-139,4,106,gold);
    const f=6*sin(t);
    shape('#803654',2,-139,43,-136+f,34,-129+f,42,-122+f,2,-124);
    shape('#f76356',2,-137,39,-134+f,24,-130+f,5,-128);
    stroke(bronze,5,[-54,-114,50,-114]);
    for(let i=0;i<3;i++){
      const x=-47+i*30, bend=6+3*sin(t+i*.6);
      shape('#715057',x,-114,x+32,-114,x+26+bend,-78,x+33,-48,x+10,-43,x,-49,x-5+bend,-78);
      shape(i===1?'#cd5646':'#fff2bf',x+2,-112,x+30,-112,x+24+bend,-78,x+31,-51,x+12,-46,x+2,-51,x-3+bend,-78);
      shape(i===1?'#812d4d':'#e3a66f',x-3+bend,-78,x+14,-74,x+10,-53,x+2,-51);
    }
    glint(1,-80,10,'#ffedac'); c.restore();
  });
  object(objects.cress,90,80,8,5,t=>{
    oval(0,-7,40,4,'#15343395');
    for(let i=-3;i<4;i++) {
      const x=i*6, y=i%2?-43:-57+abs(i)*7, tip=x*1.5+6*sin(t+i*.3);
      shape('#142d33',x-6,-7,tip-3,y,x+4,-7);
      shape('#658344',x-3,-7,tip-2,y,x+4,-7);
      stroke('#bcbe55',2,[x,-11,tip,y+4]);
      if(!(i%2)){
        box(tip-4,y-14,8,18,'#442839'); box(tip-3,y-12,5,13,'#b85f35'); box(tip-2,y-13,4,5,'#f7b34c');
      }
    }
    box(-16+5*sin(t),-4,42,2,'#98e9c3');
  });
  object(objects.grain,94,88,8,6,t=>{
    for(let i=0;i<11;i++){
      const x=-28+i*5,y=-47+8*sin(i*2),tip=x+8*sin(t+i*.32)+2*i-9;
      stroke('#703823',5,[x,-4,tip,y]);stroke('#e0aa3a',2,[x,-4,tip,y]);
      shape('#95542d',tip-5,y+4,tip-7,y-14,tip,y-25,tip+6,y-10,tip+6,y);
      for(let j=0;j<5;j++) {
        const p=tip+(j%2?-4:1);box(p,y-j*4-3,5,6,'#dfa733');box(p,y-j*4-4,4,3,'#ffdf70');
      }
      shape('#9a8923',x-4,-4,x+12*sin(t+i)-7,-38,x+4,-4);
    }
  });
  function shield(x,y,r,accent) {
    shape(ink,x-r-4,y-r,x,y-r*1.4,x+r+4,y-r,x+r,y+r*.5,x,y+r*1.35,x-r,y+r*.5);
    shape(gold,x-r,y-r+2,x,y-r*1.2,x+r,y-r+2,x+r-3,y+r*.5,x,y+r,x-r+3,y+r*.5);
    shape(accent,x-r+4,y-r+6,x,y-r+5,x+r-4,y-r+6,x+r-6,y+r*.3,x,y+r-4,x-r+6,y+r*.3);
    glint(x,y,r*.56,light);
  }
  function banner(t,accent,rose,width) {
    const w=width;
    box(-w-8,-116,w*2+16,8,ink);box(-w-8,-115,w*2+16,4,gold);
    for(let i=0;i<46;i++){
      const d=round(sin(t-i*.056)*i*.17),y=-110+i*2,s=w-Math.max(0,i-32)*1.45;
      box(-s+d-2,y,2*s+4,2,ink); box(-s+d,y,2*s,2,i>42?gold:accent);
      if(i<42){
        box(-s+d+4,y,2,2,gold);box(s+d-8,y,3,2,gold);
        box(d-s+8,y,s*.48,2,'#fff5cc21');box(d+8,y,s*.23,2,'#23072d55');
      }
    }
    if(rose)stamp('flora15',3*sin(t-1),-48,47,47);
    else shield(2*sin(t-1),-72,15,'#6f3443');
  }
  object(objects.rose,92,124,12,6,t=>banner(t,'#254278',true,32));
  object(objects.pennant,80,124,12,6,t=>banner(t,'#c8394c',true,27));
  object(objects.flag,80,124,12,6,t=>banner(t,'#432749',false,28));
  object(objects.torch,86,110,8,5,t=>{
    const dx=round(sin(t)*5);
    stroke(ink,4,[0,-108,dx,-82]);
    c.save(); c.translate(dx,-12+2*sin(t*2));
    oval(0,-37,34,34,'#ffc65128');oval(0,-37,26,26,'#ffcd5335');
    shape(ink,0,-76,24,-57,14,-15,0,-6,-14,-15,-24,-57);
    shape('#c14623',0,-70,18,-55,10,-20,0,-14,-10,-20,-18,-55);
    shape('#ffa526',0,-62,13,-52,8,-25,0,-17,-8,-25,-13,-52);
    oval(0,-37,6+sin(t),14+sin(t)*3,light);
    for(let y=-52;y<-21;y+=10)box(-13,y,26,2,'#7d1d2166');
    for(let y of [-55,-20]){box(-19,y,38,6,ink);box(-16,y,31,3,gold)}
    box(-3,-12,6,12,gold); c.restore();
  });
  object(objects.moon,146,140,16,8,t=>{
    for(const r of [61,53,39]){
      oval(0,-70,r,r,'#39263a',6);oval(0,-70,r,r,r===61?gold:'#ad7b4a',3);
    }
    for(let i=0;i<12;i++){
      const v=i*TAU/12;glint(57*cos(v),-70+57*sin(v),i%3?3:6,light);
    }
    oval(0,-70,26,26,ink);oval(0,-70,22,22,'#277491');
    oval(-4,-74,16,15,'#39bbce');glint(-8,-80,6,light);
    c.save();c.translate(0,-70);c.rotate(t);
    oval(0,0,39,18,gold,3); oval(40,0,7,7,'#fa8861');oval(-40,0,5,5,'#92def4');c.restore();
  });
  object(objects.falls,144,154,8,10,(t,j)=>{
    stamp('m2-rocks',0,-36,125);
    for(let i=-5;i<6;i++){
      const x=i*9, y=-122+abs(i)*2;
      box(x-5,y,11,-28-y,i%2?'#489db4':'#65bdca');
      box(x-5,y,11,5,'#a2f2fc');
      for(let s=0;s<2;s++)box(x-4,y+((j*4+i*13+64)%32)+s*32,6,12,'#c5ffffbf');
    }
    for(let i=0;i<12;i++) {
      const x=-49+i*9,y=-20+5*sin(t+i*3);
      oval(x,y,12,7,'#9ae0de');box(x-8,y-5,14,4,'#e4fff9');
      box(x+3*sin(i+t),y-13+sin(i+t)*6,4,4,'#ecffff');
    }
    box(-44+sin(t)*6,-5,86,2,'#dafaf9b0');
  });
  object(objects.fountain,192,198,8,8,(t,j)=>{
    stamp('land1',0,-2,188);
    for(let i=-2;i<=2;i++) {
      const q=(j+i+8)%8/8;
      box(i*q*34,-110-65*4*q*(1-q)+76*q,4,8,'#d4fcff');
      glint(i*32,-46+5*sin(t+i),3+2*sin(t+i),'#edfffe');
    }
  });
  object(objects.roots,180,112,8,4,t=>{
    c.lineJoin='round';c.lineCap='round';
    for(let i=0;i<5;i++){
      const x=(i-2)*35;
      const curve=[0,-94,x*.2,-76,x*.42,-55+9*sin(i*3),x*.79,-39,x,-15+8*cos(i)];
      for(const [f,w] of [['#381f2a',16],['#704030',12],['#93563c',6],['#bd8049',2]])stroke(f,w,curve);
      stroke('#5c312b',5,[x*.79,-39,x*.41,-29,x*.2,-21]);
      if(i%2)glint(x*.72,-40+7*sin(i+t),4,'#8bdfbb');
    }
  });
  object(objects.star,96,98,8,5,t=>{
    for(let i=0;i<4;i++) {
      const y=(t/TAU+i*.25)%1, x=(i-1.5)*14+8*sin(t+i);
      glint(x,-12-72*y,7-5*y,i%2?'#ff9b70':'#ffcf6d');
    }
  });
  object(objects.moth,68,54,6,9,t=>{
    for(const side of [-1,1]){
      c.save(); c.translate(0,-24+3*cos(t));c.scale(side,1);
      const w=6+15*(.5+.5*sin(t));
      shape('#311d56',0,0,w,-17,w+5,-16,w+4,-6,w-5,2,w,6,w-3,14,0,4);
      shape('#b17bf3',2,0,w,-14,w+2,-7,w-8,2,w-5,10,3,4);
      box(w-4,-9,5,5,'#fff8cf');box(0,-5,2,13,ink);c.restore();
    }
  });
  // Os móveis principais continuam presos às cinco bases de colisão de cada sala.
  // Cortinas, vitrais e tapetes são parte do revestimento.
  const rooms305=[
    // forro, bordado, piso, variante, estante ou peça do lado direito, topo, adjacências
    ['#873147','#f7ac75','cedro',0,'extra8','extra9','m2-planter','m2-pumpkins'],
    ['#145856','#b9e399','cedro',1,'herbs','shelf','m2-planter','forest-mush'],
    ['#6d2822','#f8be73','pedra',2,'armory','extra9','m2-barrel','t4-rock3'],
    ['#463570','#e9c36d','noite',3,'extra8','chart','land3','land2'],
    ['#255782','#efbf6c','marfim',4,'extra15','altar','crystal-amber-on','crystal-blue-on'],
    ['#873f37','#f9d184','cedro',5,'cupboard','meal','m2-barrel','m2-hay'],
    ['#204768','#8ce2e7','cedro',6,'chart','work','land8','m2-barrel'],
    ['#73445c','#ffcf8d','pedra',7,'cupboard','shelf','m2-pumpkins','land9'],
    ['#752754','#f6b46f','marfim',8,'extra8','land13','m2-pinkbush','land3'],
    ['#245c51','#e5cd75','cedro',9,'herbs','work','forest-fern','forest-stump'],
  ];
  function embroidery(x,y,w,h,fill,thread,variant=0) {
    const border=(o,shade)=> box(x+o,y+o,w-o*2,h-o*2,shade);
    box(x+5,y+5,w,h,'#20153068');
    for(let i=6;i<w-4;i+=8) {
      box(x+i,y+h-1,4,i%3?9:13,thread);box(x+i,y-8,4,10,thread);
    }
    border(0,ink);border(3,thread);border(7,fill);border(11,thread); border(14,fill);
    for(let v=20;v<h-15;v+=14){
      box(x+16,y+v,w-32,4,'#ffffff07');
      for(const u of [x+24,x+w-24]){
        if(v%28===6)glint(u,y+v,5,thread);
        else {
          shape(thread,u-7,y+v,u,y+v-9,u+7,y+v,u,y+v+9);
          box(u-2,y+v-3,4,6,fill);
        }
      }
    }
    for(let i=0;i<4;i++){
      const dx=x+(i%2?w-47:47),dy=y+(i<2?34:h-34);
      if(variant===3 || variant===6) {
        oval(dx,dy,10,10,gold,2); glint(dx,dy,8,thread);
      } else glint(dx,dy,9,thread);
    }
  }
  function windowArch(x,y,w,h,f,accent) {
    c.save(); c.translate(x,y);
    for(const [s,col] of [[9,ink],[6,'#b08053'],[2,ink],[0,f]]) {
      const q=w/2+s;
      shape(col,-q,0,-q,-h+16,-q+9,-h+4-s,0,-h-12-s,q-9,-h+4-s,q,-h+16,q,0);
    }
    for(const dir of [-1,1]){
      c.save(); c.scale(dir,1);
      shape('#ffecb752',2,-h,2,-h*.57,w*.32,-h*.72,w*.32,-h*.9);
      shape(accent,4,-h*.36,w*.35,-h*.5,w*.35,-h*.22,4,-h*.1);
      stroke(ink,3,[0,-h*.55,w*.45,-h*.76]);
      box(w*.28,-h+6,3,h-6,ink);c.restore();
    }
    box(-2,-h-7,4,h+7,ink);box(-w/2,-h*.57,w,4,ink);
    oval(0,-h*.57,10,10,ink);glint(0,-h*.57,8,light);
    box(-w/2-12,-3,w+24,10,ink);box(-w/2-10,-3,w+20,4,gold);
    c.restore();
  }
  function panel(x,y,w,h,p) {
    box(x,y,w,h,p[0]);
    for(let i=4;i<w-6;i+=18) {
      box(x+i,y+5,16,h-11,p[2]);box(x+i,y+6,2,h-16,p[4]);
      box(x+i+3,y+12,2,round(h*seed(x+i,y)*.6),p[3]);
    }
    for(let j of [y+4,y+h-14]){
      box(x-2,j,w+4,10,p[1]);box(x-2,j,w+4,3,p[5]);box(x+4,j+2,4,4,ink);box(x+w-8,j+2,4,4,ink);
    }
  }
  function chamber(a,id){
    const [fill,accent,floorId,v]=rooms305[id], royal=[3,4,8].includes(id);
    const tileId=royal?'marfim':['armory','work'].includes(rooms305[id][4])?'pedra':'cedro';
    const p=palette[tileId];
    c.globalAlpha=.45; box(0,0,a.w,a.h,pattern(floorId)); c.globalAlpha=1;
    box(0,0,960,146,ink);
    box(0,0,960,130,pattern(tileId));
    box(0,0,960,130,'#311a357a');
    for (let i=0;i<960;i+=120) {
      if(!royal)stroke(p[1],10,[i,0,i+60,64,i+120,0]);
      panel(i-13,0,26,137,p);
      box(i-15,116,30,24,p[0]);box(i-15,116,30,7,p[4]);
    }
    for (const x of [59,356,605,899]){
      windowArch(x,107,royal?66:56,76,id===2?'#ff7845':royal?'#508dcc':'#76b6b6',accent);
      curtains(x,royal?66:56,fill,accent);
    }
    for(let x of [0,936]){
      for(let y=134;y<536;y+=94)panel(x,y,24,94,p);
      for(let y=122;y<540;y+=61) {
        box(x,y,26,7,ink);box(x,y,26,3,gold);
      }
    }
    for(let x of [22,563])panel(x,526,374,18,p);
    box(0,139,960,24,'#1d0b2934');box(0,139,960,12,'#220f3328');
    // Construção do tapete por função: corrediça, passadeira em T ou tapete central.
    if([1,4,5,8].includes(id))embroidery(101,239,758,137,fill,accent,v);
    if([0,2,6,9].includes(id)){
      for(const x of [147,671])embroidery(x,160,142,103+id*12,fill,accent,v);
    }
    if([3,7].includes(id))embroidery(112,114,736,114,fill,accent,v);
    const width=[255,178,180,278,198,222,266,320,232,220][id];
    embroidery(480-width/2,114,width,352,fill,accent,v);
    for (const x of [63,895]) {
      oval(x,344,53,31,ink);oval(x,343,48,26,fill);oval(x,343,41,22,accent,3);
    }
    // Vestígios no chão: mapas, carvão da forja, lã e plantas secas.
    if(id===3||id===8||id===6)for(const x of [212,706]){
      box(x,196,46,31,bronze);box(x,196,46,27,'#ecd091');
      for(let j=0;j<3;j++)box(x+6,200+j*5,30-j*7,2,'#9e6848');
      box(x+30,213,7,7,'#99343c');
    }
    if(id===2){
      for(let i=0;i<16;i++)tile(110+seed(i,1)*94,209+seed(i,2)*44,14,12,palette.noite,seed(i,5));
      for(let i=0;i<3;i++)tile(722+i*19,211+i*10,26,15,palette.gelo,.4);
    }
    if(id===1||id===9)for(let x of [280,317,630]){
      for(let n=0;n<4;n++)shape('#91aa53',x,190,x-15+n*9,162+4*n,x+6,190);
      box(x,180,6,5,gold);
    }
    if(id===5 || id===0)for(let j=0;j<3;j++) {
      oval(725+j*15,211+6*sin(j),9,7,'#7c5237');oval(722+j*15,209+6*sin(j),7,5,'#dfa150');
    }
    for(let i=0;i<5;i++)tile(400+i*32,495,31,22,p,seed(id,i));
  }
  function cabinet(kind,x,y,w,h,id){
    c.save(); c.translate(x,y);
    if(kind==='altar'){stamp('t5-altarbox',0,-2,w);stamp('crystal-blue-on',0,-56,38);c.restore();return}
    const tall=['cupboard','armory','herbs','shelf'].includes(kind), top=tall?-h+10:-66;
    const p=palette.cedro;
    if(tall){
      panel(-w/2,top,w,h-12,p);
      box(-w/2+12,top+14,w-24,h-43,'#321d32');
      for(let z=0;z<3;z++) {
        const line = top+round((h-43)*(z+1)/3)+12;
        box(-w/2+8,line,w-16,8,p[2]);box(-w/2+8,line,w-16,3,p[5]);
        if(kind==='armory'){
          for(let i=-1;i<=1;i++){
            const u=i*(w*.28);
            shape('#5682a1',u-12,line-6,u-9,line-24,u+11,line-25,u+11,line-6);
            box(u-8,line-23,18,5,'#c2f0ed');box(u-12,line-10,24,5,'#35496d');
          }
        }else{
          for(let i=0;i<5;i++){
            const u=(i-2)*w*.15;
            const shade=['#829e48','#e17450','#7ecab6','#db9255','#9073bd'][(i+id+z)%5];
            if(kind==='cupboard'){
              oval(u,line-11,10,8,'#7c4735');oval(u,line-14,9,5,'#ffde95');
              oval(u,line-15,6,3,'#7a3342');
            }else{
              const v=line-4-floor(seed(i,z)*6);
              box(u-8,v-12,16,line-v+10,'#47203c');box(u-6,v-12,12,line-v+10,shade);
              box(u-3,v-19,6,8,shade);box(u-4,v-19,8,4,gold);
              box(u-4,v-10,3,6,light);
            }
          }
        }
      }
      if(kind==='herbs')for(let dx of [-45,-22,32,60])stamp('forest-fern',dx,top+26,47);
      if(kind==='armory')shield(4,top+34,25,'#485274');
    }else{
      panel(-w/2,-44,w,40,p);
      box(-w/2-4,-76,w+8,47,ink);box(-w/2,-73,w,38,p[3]);box(-w/2,-38,w,5,p[5]);
      for(let i=0;i<3;i++)box(-w/2,-70+i*12,w,2,p[2]);
      if(kind==='chart'){
        box(-w*.44,-69,w*.49,31,'#e3be81');
        stroke('#39727b',3,[-w*.4,-58,-w*.3,-48,-w*.22,-55,-w*.16,-47,-w*.1,-53]);
        stamp('land2',w*.27,-47,64);
      }else if(kind==='meal'){
        for(let x of [-46,34]){oval(x,-48,17,9,ink);oval(x,-50,15,9,'#f4deac');oval(x,-50,11,6,'#ce5937')}
        stamp('m2-pumpkins',0,-51,53);
      }else{
        stamp(id===9?'forest-mush':'m2-barrel',-w*.3,-45,42);
        stamp(id===9?'forest-fern':'land8',w*.15,-50,76);
      }
    }
    c.restore();
  }
  function furnishing(p) {
    const i=Number(state.area.slice(4)), r=rooms305[i];
    const x=round(p.x+p.w/2-runtime.camX), y=round(p.base-runtime.camY);
    if(x<-220||x>VW+220||y<0||y>VH+246)return true;
    c=ctx;c.save();
    if(state.y<p.base && state.y>p.y-20 && abs(state.x-p.x-p.w/2)<p.w*.5)c.globalAlpha=.44;
    const left=p.x<300;
    if(p.img==='t5-brazier'){
      if(i===4||i===2||i===8)stamp(p.img,x,y,p.w);
      else {
        stamp(left?r[6]:r[7],x,y,84);
        stamp('flora14',x+(left?-24:24),y+5,42);
      }
    }else if(left) {
      stamp(p.img,x,y,p.w);
      stamp(r[6],x-69,y+6,59);
    }else{
      const kind=p.x>600?r[4]:r[5];
      if(IMG[kind])stamp(kind,x,y,p.img==='extra8'?p.w:116);
      else cabinet(kind,x,y,p.w-4,p.h,i);
      if(p.x>600)stamp(r[7],x+60,y+4,55);
    }
    c.restore(); return true;
  }
  function trails(a,key) {
    // A máscara lê a cor da própria arte do chão; decks, lagos e recortes continuam nas posições originais.
    const img=IMG[a.groundImg];
    if(!img || key==='temple')return;
    const mask=document.createElement('canvas');
    const w=mask.width=Math.ceil(a.w/8), h=mask.height=Math.ceil(a.h/8);
    const pen=mask.getContext('2d',{willReadFrequently:true});pen.drawImage(img,0,0,w,h);
    let rgb;
    try { rgb=pen.getImageData(0,0,w,h).data; } catch { return; } // file: sem origem compartilhada
    const village=key==='village', woods=key==='forest';
    const p=village?palette.mel:key==='templepath'?palette.marfim:palette.mel;
    for(let j=1;j<h-1;j+=2)for(let i=1+(j%4);i<w-1;i+=4) {
      const k=(j*w+i)*4,x=i*8,y=j*8,u=seed(i,j);
      const r=rgb[k],g=rgb[k+1],b=rgb[k+2];
      if(r>178&&g>105&&r>g*1.15&&g>b*1.45){
        if(village || u>.46) {
          c.globalAlpha=village?.75:.48;
          tile(x-14+floor(3*u),y-8,woods?14+u*13:30,woods?10:16,p,u);
          c.globalAlpha=1;
        }else{
          box(x-4,y-2,8+5*u,4,'#8e55376d');box(x-2,y-4,6,2,'#ffe49c88');
        }
      }else if(g>r*1.18&&g>b*1.3) {
        if(woods || key==='templepath') {
          const v=sin(.019*x+cos(.017*y)*.8)+cos(.022*y+.6*sin(.04*x));
          if(v<-.4) {
            c.globalAlpha=.15+(-v-.4)*.1;
            oval(x,y,22+u*12,21+u*6,'#07373e');
            c.globalAlpha=1;
          }
        }
        if(u<.64)continue;
        const foliage=woods?'#0e3e39a8':'#2a632d95';
        box(x-5,y,12,3,foliage); box(x-4,y-4,3,5,foliage);
        box(x+1,y-7,3,7,foliage);box(x+4,y-3,4,5,foliage);
        if(u>.86)box(x+2,y-8,3,5,woods?'#76a532':'#b7cf54');
        if(u>.944)box(x-4,y-6,4,4,u>.987?'#ffe5bc':'#f8be4b');
      }else if(b>r*1.3&&b>140&&u>.83) {
        box(x,y,8+16*u,2,'#ccefff70');
      }
    }
  }
  function borderPlants(x,y,w,id) {
    const p=palette[id];
    const h=34;
    for(let i=0;i<w;i+=32)tile(x+i,y-h,32,29,p,seed(i,y));
    for(let i=7;i<w-4;i+=20){
      const u=seed(i,x);
      stamp(u>.48?'m2-daisies':'m2-flowerbush',x+i,y-12-u*4,34);
    }
    box(x,y-7,w,2,p[0]);box(x+1,y-10,w-2,3,p[4]);
  }
  function courtyard(){
    // Duas travessas de lajes entre o poço, os bancos e o caminho de Nara.
    road('marfim',102,[[956,338,956,687],[706,536,1200,536]]);
    rosette(961,521,188,'mel',12);
    rosette(961,521,133,'marfim',8);
    for(const x of [787,1135])for(const y of [411,621]){
      oval(x,y,59,32,'#61373a');oval(x,y-3,56,30,pattern('marfim'));
    }
    for(const [x,y,w] of [[120,298,96],[480,297,64],[850,309,64],[1015,299,64],[1390,608,64],[1523,611,96],
      [491,973,64],[1007,981,96],[1218,982,64],[1460,973,96],[1686,970,96],[1185,333,64],[620,293,64],
      [672,484,96],[1162,493,96]])borderPlants(x,y,w,'cedro');
    for(const [x,y] of [[550,456],[1640,229],[1860,708],[110,459],[1780,1016]]){
      stamp('forest-fern',x-28,y+13,55);stamp('m2-daisies',x+31,y+21,73);
    }
    for(let i=0;i<6;i++) {
      const y=707+i*27;
      tile(937,y,42,19,palette.mel,seed(i,8));tile(982,y-7,28,18,palette.mel,seed(i,4));
    }
  }
  function bracken(a,key) {
    for(const p of a.props) {
      if(!/tree|pine|twisted|willow|cherry/.test(p.img))continue;
      const x=p.x+p.w/2,y=p.base;
      if(key==='forest'||key==='bosque'){
        oval(x+15,y-17,p.w*.74,p.h*.38,'#042d3c4a');
        for(let i=0;i<7;i++) {
          const angle=i*1.76;
          const u=seed(x,i), dx=cos(angle)*p.w*.38,dy=sin(angle)*p.h*.14;
          stamp(['forest-fern','forest-grass','m2-pinkbush','forest-mush','forest-flowerbush'][i%5],x+dx,y+dy,50+u*43);
        }
      }else if(key==='montanhas'){
        for(let j=0;j<6;j++) {
          const u=seed(x,j);
          oval(x-64+j*25,y-u*26,17+u*7,8+u*7,'#e4f8ff8f');
        }
      }else if(key==='noctel' || key==='pantano') stamp('land7',x+57,y+13,77);
      else {
        stamp(key==='ilha'||key==='santuario'?'flora5':'forest-fern',x-48,y+8,68);
        stamp('forest-grass',x+36,y+5,58);
      }
    }
  }
  function masonry(a,key) {
    const ruined=key==='noctel', ice=key==='montanhas';
    const segments=ice?a.obstacles.filter(o=>o.w>=400):a.walls||[];
    const id=ice?'gelo':key==='palacio'?'marfim':key==='bosque'?'jade':key==='fortaleza'?'noite':'pedra';
    const p=palette[id];
    for(const {x,y,w,h} of segments) {
      box(x,y,w,h,pattern(id));
      box(x,y,w,4,p[5]);box(x,y+h-8,w,8,p[0]);
      for(let i=0;i<w;i+=40){
        tile(x+i,y,Math.min(40,w-i),20,p,seed(x+i,y));
        if(ice) {
          const n=seed(i,x);
          shape('#e1f7f3',x+i,y+5,x+i+14,y-1,x+i+37,y+4,x+i+19,y+11,x+i+12,y+9,x+i+9,y+18+n*10);
        }
      }
      if(h<72)continue;
      for(let dx of [6,w-28])panel(x+dx,y+16,22,h-22,p);
      if(key==='palacio')windowArch(x+w/2,y+h-24,55,82,'#9863ab','#7fdcf4');
      else if(ruined) {
        stamp('forest-fern',x+46,y+h-4,58);
        stroke(ink,5,[x+64,y,x+101,y+38,x+70,y+49,x+92,y+106]);
      }else if(key==='subsolo'){
        stamp('land4',x+w/2,y+h-14,102);
      }else{
        for(let dx of [56,100]) {
          box(x+dx-6,y+49,14,62,p[4]);box(x+dx-8,y+45,14,62,ink);
          box(x+dx-2,y+51,3,51,key==='fortaleza'?'#b53d4c':gold);
        }
      }
    }
  }
  function banks(a,key) {
    const all=a.waters || [], salt=key==='avesso'||key==='costa'||key==='porto',
      bog=key==='pantano'||key==='cinzas';
    const wet=(x,y)=>all.some(q=>x>=q.x && x<q.x+q.w && y>=q.y && y<q.y+q.h);
    // As quatro normais acompanham a união das células, inclusive retângulos de tamanhos distintos.
    // A consulta no lado seco impede rochas artificiais no meio da água.
    for(const w of all) {
      for(const [x,y,tx,ty,len] of [[w.x,w.y,1,0,w.w],[w.x+w.w,w.y,0,1,w.h],
          [w.x+w.w,w.y+w.h,-1,0,w.w],[w.x,w.y+w.h,0,-1,w.h]]) {
        const xx=-ty, yy=tx;
        for(let i=0;i<len;i+=6) {
          const px=x+tx*i,py=y+ty*i;
          if(wet(px-xx*2+tx*2,py-yy*2+ty*2))continue;
          const u=seed(px,py), h=9+round(4*sin((px+py)/27)+2*cos((px-py)/19)+u*6);
          const stripe=(s,r,col)=>box(px+xx*s-tx*2,py+yy*s-ty*2,tx*10+xx*r,ty*10+yy*r,col);
          stripe(-6,h+32,bog?'#43224965':'#0749716a');
          stripe(-6,h+15,bog?'#382d41':'#18394b');
          stripe(-6,h+11,salt?'#bd8258':'#5d5b43');
          stripe(-7,h+6,salt?'#f2ca86':bog?'#566333':'#628347');
          stripe(-7,h,salt?'#f3d598':bog?'#73844f':'#94b857');
          if(u>.49)stripe(h+12,2,salt?'#fffbcd':'#8ce0cda8');
          if(u>.895) {
            const p=salt?palette.mel:palette.pedra;
            tile(px-9,py-5,12+12*u,8+u*8,p,seed(py,px));
          }
          if(i%108===0&&seed(px+3,py)>.42&&len>=106) {
            const nx=px+xx*27,ny=py+yy*27;
            if(wet(nx,ny)){
              if(salt)stamp('flora10',px,py+7,40);
              else {
                stamp('forest-lily',nx,ny+17,32+u*22);
                if(key!=='coracao')cache.anim.push(['cress',px,py+9,.68]);
              }
            }
          }
        }
      }
    }
  }
  function cliffBridge(a) {
    // O convés acompanha exatamente as barreiras em y=300 e y=780.
    const gradient=c.createLinearGradient(0,0,0,a.h);
    gradient.addColorStop(0,'#598eb5');gradient.addColorStop(.26,'#fde2ac');gradient.addColorStop(.54,'#bcdbd8');gradient.addColorStop(1,'#42557e');
    box(0,0,a.w,a.h,gradient);
    for(let i=0;i<3;i++){
      const offset=i*240;
      for(let x=-200;x<=2100;x+=230) {
        const peak=45+seed(x,i)*70+offset;
        const base=peak+460,top=x+seed(i,x)*120;
        shape(['#9aacbf','#6283a0','#395276'][i],x-280,base,top-58,peak+78,top,peak,top+19,peak+31,top+47,peak+49,x+260,base);
        shape(['#75869f','#4b6688','#2d4061'][i],top,peak,top+19,peak+31,top+47,peak+49,x+260,base,x+115,base,top-10,peak+195,top+8,peak+80);
        shape('#def6f6',top,peak,top+52,peak+61,top+24,peak+51,top+18,peak+81,top+3,peak+36,top-12,peak+68,top-25,peak+66,top-52,peak+82);
      }
    }
    for(let i=0;i<2;i++){
      const y=i?826:181;
      for(let j=0;j<22;j++) {
        const x=j*97;
        oval(x,y+sin(j*1.79)*32,66,19,'#e9fcff54');
      }
    }
    // Pranchas mais estreitas na borda, com frestas revelando os picos.
    for(let x=0;x<a.w;x+=48){
      tile(x,414,48,248,palette.cedro,seed(x,4));
      for(const y of [300,659]){
        tile(x+4,y+4,32+8*seed(x,y),114,palette.cedro,seed(x,y));
        box(x+8,y+15,4,89,'#d38d5d');
        for(const j of [17,89]){box(x+12,y+j,6,6,ink);box(x+12,y+j,5,3,gold);}
      }
      const u=seed(x,6);
      for(let i=0;i<10;i++) {
        const d=seed(x,i),p=x+10+round(d*25),y=312+i*37;
        if(y>415&&y<611) {
          box(p,y,2,20+u*44,'#5729457d');box(p+3,y+6,2,18+u*35,'#ffcc7841');
        }
      }
      for(const y of [305,414,657,768]){
        box(x,y,48,10,'#4e2e33');box(x,y,48,2,'#f1ac64');box(x+10,y+2,5,5,ink);box(x+10,y+2,4,2,gold);
      }
    }
    for(const y of [301,779])for(let x=0;x<=a.w;x+=240) {
      for(let j=0;j<240;j+=4){
        const bend=round(34*sin(Math.PI*j/240));
        box(x+j,y-42+bend,6,8,ink);box(x+j,y-42+bend,6,3,'#c58449');
      }
      panel(x-13,y-62,26,62,palette.cedro);tile(x-17,y-69,34,17,palette.mel,.2);
    }
  }
  function rails(a,y) {
    for(let x=0;x<a.w;x+=44) {
      box(x,y-35,20,70,ink);box(x+2,y-32,14,64,'#7c4d3e');box(x+4,y-30,4,59,'#b37751');
    }
    for(const dy of [-20,20]){
      box(0,y+dy,a.w,10,ink);box(0,y+dy,a.w,6,'#797282');box(0,y+dy,a.w,2,'#cbb6a6');
      for(let x=0;x<a.w;x+=44)box(x+6,y+dy+3,6,5,ink);
    }
  }
  function veil(x,y,r,col){
    const g=c.createRadialGradient(x,y,1,x,y,r);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    box(x-r,y-r,2*r,2*r,g);
  }
  function sigils(a,key) {
    const boss=a.bossSpawn || a.boss;
    const rift=['fortaleza','cinzas','noctel','eclipse','pantano'].includes(key);
    if(boss && key!=="temple"){
      const id=rift?'rosado':key==='lago'?'jade':key==='coracao'?'marfim':'pedra';
      const color=rift?'#e45a8849':'#76cafa45';
      c.save(); c.globalAlpha=key==='coracao'?.86:.48;
      rosette(boss.x,boss.y,key==='coracao'?362:138,id,rift?7:key==='coracao'?12:8,true);
      c.restore();veil(boss.x,boss.y,190,color);
    }
    for(const site of a.sites||[]) {
      if(['seal','rune','crystal','lantern','mech'].includes(site.kind)) {
        const x=site.x,y=site.y;
        oval(x,y+6,48,22,ink);oval(x,y+3,46,20,pattern(rift?'rosado':'pedra'));
        oval(x,y+3,41,17,gold,3);glint(x+33,y,5,light);glint(x-33,y,5,light);
      }
    }

  }
  function span(x,y,w,h,cross) {
    box(x,y,w,h,pattern('cedro'));
    if(cross)for(const dy of [y,y+h-10]) {
      box(x,dy,w,10,ink);box(x,dy,w,4,gold);
      for(let sx=x;sx<x+w;sx+=36)tile(sx,dy-5,15,15,palette.cedro,.3);
    }else for(const dx of [x,x+w-10]){
      box(dx,y,10,h,ink);box(dx,y,3,h,gold);
      for(let sy=y;sy<y+h;sy+=40)tile(dx-4,sy,15,15,palette.cedro,.3);
    }
  }
  function chapter(a,key) {
    const anim=(...rows)=>cache.anim.push(...rows);
    const garden=(x,y,w)=>borderPlants(x,y,w,'jade');
    const astral=(x,y,r,n)=>rosette(x,y,r,'noite',n);
    switch(key){
      case 'village':
        courtyard();
        anim(['grain',112,586],['grain',177,577],['grain',225,622],['moth',647,517,.53],['moth',1236,492,.7]);
        break;
      case 'campos':
        for(const [x,y,n] of [[27,287,4],[62,562,4],[408,688,5],[622,846,5],[1470,655,4]]){
          for(let i=0;i<n;i++){
            const px=x+49*i;
            oval(px,y,47,16,'#634529a3');oval(px,y,42,14,'#a66c36');
            anim(['grain',px,y+3,1+sin(i*.8)*.13]);
          }
        }
        for(let x of [1090,1495])stamp('m2-hay',x,462,75);
        for(let x=1114;x<1598;x+=58)tile(x,473,54,29,palette.mel,seed(x,4));
        stamp('m2-daisies',367,529,84);stamp('forest-fern',153,574,67);
        anim(['moth',524,505,.68],['cress',132,302],['cress',294,280]);
        break;
      case 'forest':
        for(const p of a.props) {
          if(!/tree|twisted|pine/.test(p.img))continue;
          const x=round(p.x+p.w/2), y=p.base;
          anim(['roots',x,y+14,.65],['moth',x+75,y-70,.58]);
        }
        for (const [x,y] of [[795,1380],[1810,459],[1796,1514],[1111,1764],[1492,1914]]){
          stamp('forest-mush',x,y,89);stamp('forest-fern',x+46,y,69);
          stamp('flora5',x-65,y+15,63); veil(x-65,y,121,'#59edf04c');
        }
        anim(['cress',667,1640],['cress',917,1493],['moth',1855,1645,.65]);
        break;
      case 'templepath':
        for(const [x,y,r] of [[1150,1404,83],[913,1016,97],[1311,1270,70],[1156,627,77]]) {
          c.globalAlpha=.65;rosette(x,y,r,'mel',6);c.globalAlpha=1;
        }
        anim(['moth',932,1164,.73],['roots',659,807],['roots',1654,812],['torch',956,942,.85],['torch',1400,941,.85]);
        break;
      case 'temple':
        embroidery(1045,1014,218,328,'#893e37','#ffd386');
        for(let x of [988,1316]){
          for(let y=612;y<1340;y+=42)tile(x,y,37,39,palette.mel,seed(x,y));
        }
        rosette(1152,1167,92,'mel',8);
        anim(['pennant',920,1237],['pennant',1382,1237],['moon',1152,252,.72]);
        break;
      case 'cripta':
        for(const [x,y] of [[227,334],[360,779],[669,529],[655,1038],[1184,760],[1675,574]]) {
          stamp('forest-log2',x,y-27,176);stamp('flora5',x+75,y+8,68);
          anim(['roots',x,y],['moth',x-69,y-62,.58]);
        }
        break;
      case 'vale':
        span(1180,855,200,180,false);
        anim(['falls',295,991,.75],['cress',378,1003],['falls',1531,995,.75],['cress',1750,896],['moth',463,698,.64]);
        break;
      case 'miralume':
        rosette(966,799,255,'jade',10);
        for(const x of [194,1328])garden(x,364,160);
        anim(['fountain',729,525,.9],['fountain',1301,525,.9],['moth',414,546,.72]);
        break;
      case 'rota':
        span(1070,350,260,80,true);span(1070,800,260,90,true);
        for(const y of [169,588,1090])anim(['falls',1200,y,.87]);
        for(const x of [208,421,650])stamp('forest-fern',x,520+43*cos(x),90);
        anim(['cress',1079,720],['moth',441,544,.63]);
        break;
      case 'lago':
        // O píer começa junto ao barril utilizável. O barco não atravessa a margem.
        span(353,997,208,84,true);
        for(let x of [363,540])for(let y of [987,1086])tile(x,y,20,17,palette.cedro,.55);
        stamp('land8',337,1040,84);stamp('forest-fern',338,1090,74);
        anim(['sail',648,1013,.94],['sail',1538,768,.76],['falls',791,490],['falls',1581,490],
          ['cress',447,987],['cress',447,760],['cress',445,1126],['moth',387,870,.54]);
        break;
      case 'ilha':
        rosette(640,450,255,'rosado',10);
        for(let x of [402,878])anim(['ore',x,320,.81],['ore',x,703,.7]);
        anim(['moth',418,548,.9],['moth',891,532,.74]);
        break;
      case 'bosque':
        for(const [x,y] of [[588,820],[974,585],[1362,870],[908,321]]){
          stamp('forest-log',x,y,151);
          anim(['roots',x,y+24,.85],['moth',x-30,y-66,.6]);
        }
        break;
      case 'caverna':
        for(let x of [286,962]){
          stamp('t4-rock3',x,706,214);anim(['ore',x,719],['moth',x+37,601,.6]);
        }
        rosette(640,544,137,'jade',5,true);
        break;
      case 'mina':
        rails(a,1180);
        for(const [x,y,r] of [[381,1015,1],[640,1331,.76],[1138,568,1],[1594,1118,.67],[1920,524,1.2]])anim(['ore',x,y,r]);
        break;
      case 'galerias':
        rails(a,660);
        for(let x of [315,822,1118,1583]){
          stamp('forest-rock2',x,521,146);anim(['ore',x-4,521,.85],['ore',x+49,536,.45]);
        }
        break;
      case 'montanhas':
        for(let i=0;i<19;i++){
          const x=i*131+70;
          for(let y of [1014,669]){
            if((y===669&&x<490)||(y===1014&&x>1900))continue;
            shape('#b5dbedbd',x-25,y-15,x-6,y-3,x+7,y+29,x+13,y-5,x+24,y-10);
          }
        }
        for(let x of [368,936,1588,2112])anim(['ore',x,1158,.58],['moth',x-88,1084,.48]);
        break;
      case 'ponte':
        cliffBridge(a);
        for(let x=240;x<a.w;x+=480)anim(['pennant',x,365,.98]);
        break;
      case 'observatorio':
        astral(477,877,255,12);astral(1514,372,253,12);
        for(let x of [489,1030])anim(['moon',x,827]);
        break;
      case 'auralis':
        rosette(1150,746,310,'marfim',12);astral(1150,746,201,12);
        for(const x of [510,1680]) {
          garden(x-165,614,320);garden(x-165,984,320);
          anim(['fountain',x,609],['fountain',x,979]);
        }
        for(const x of [450,1260]){
          box(x,470,590,60,pattern('marfim'));
          for(let j=0;j<6;j++)tile(x+98*j,465,98,21,palette.mel,.3);
        }
        break;
      case 'jardins':
        for(const x of [330,732,1220,1596]){
          garden(x-107,547,224);garden(x-107,846,224);
          anim(['moth',x,501,.71]);
        }
        rosette(846,611,112,'marfim');
        break;
      case 'biblioteca':
        for(const x of [215,779,1198,1712]) {
          astral(x,720,116,8);
          anim(['moon',x,513,.72]);
        }
        for(let x=153;x<a.w;x+=329){
          stamp('icons48',x,806,35);stamp('icons49',x+34,825,36);
        }
        break;
      case 'subsolo':
        for(const [x,y] of [[365,513],[891,855],[1452,408],[1076,1071]]){
          oval(x,y,89,59,pattern('noite'));oval(x,y,77,50,gold,3);
          stamp('land4',x,y,118);anim(['star',x,y,.76]);
        }
        break;
      case 'noctel':
        for(const x of [300,642,1278,1620]){
          stamp('t5-rubble2',x,602,136);anim(['star',x,600]);
        }
        break;
      case 'cinzas':
        for(const x of [204,600,1292,1578]){
          shape('#2b1c33',x-40,958,x+6,923,x-21,907,x+43,849,x+5,902,x+32,926);
          stroke('#e85344',4,[x-32,954,x+13,923,x-8,904,x+29,863]);
          anim(['star',x,910],['star',x+103,505,.8]);
        }
        break;
      case 'pantano':
        for(let x of [253,831,1450]){
          stamp('forest-log',x,538,189);stamp('land7',x-66,546,119);
          anim(['roots',x+31,568,.79],['moth',x,460,.62]);
        }
        break;
      case 'porto':
        for(let x of [180,700,1203,1700]){
          stamp('land8',x,938,121);anim(['sail',x+47,1110,.82]);
        }
        for(let x of [251,604,1010,1543])stamp('m2-barrel',x,606,66);
        break;
      case 'costa':
        for(let x of [525,1033,1349])anim(['sail',x,122,.75]);
        for(let x of [301,839,1093,1674]) {
          stamp('land9',x,946,95);stamp('flora10',x-49,953,49);
        }
        break;
      case 'fortaleza':
        for(let x of [369,1086,1598]){
          stamp('land10',x,427,155);anim(['flag',x,399,.88]);
        }
        break;
      case 'santuario':
        for(const x of [322,803,1100,1553]){
          rosette(x,712,141,'gelo',6,true);
          anim(['ore',x,554,.68],['moth',x+66,627,.92]);
        }
        break;
      case 'eclipse':
        astral(964,720,330,12);
        for(let x of [265,954,1656])anim(['moon',x,619,.93],['star',x,900]);
        break;
      case 'palacio':
        for(const x of [286,998,1670]){
          rosette(x,720,151,'marfim',8);
          anim(['ore',x,949,.76],['moon',x,513,.78]);
        }
        break;
      case 'coracao':
        for(let x of [375,835,1572])for(let y of [461,1038]) {
          rosette(x,y,97,'rosado',6); anim(['ore',x,y-47,.79],['star',x,y-44]);
        }
        astral(1200,720,339,16);
        break;
      case 'varzea':
        for(const x of [294,840,1618]){
          stamp('forest-fern',x,875,95);anim(['cress',x,864],['moth',x-25,788,.76]);
        }
        for(const x of [480,1120])span(x,320,160,160,false);
        break;
      case 'avesso':
        for(const x of [197,873,1563])anim(['sail',x,235,.82]);
        for(let x of [310,1440])for(let y of [480,800])span(x,y,300,160,true);
        rosette(939,722,158,'jade',10);
        break;
    }
  }
  function decor(a,key) {
    for(const p of a.props) {
      const x=round(p.x+p.w/2), y=round(p.base);
      if(key==='bosque' && /tree|twisted/.test(p.img))cache.anim.push(['torch',x+(p.x%2?-47:42),y-31,.83,y+.2]);
      if(key==='auralis' && /columns|colpair/.test(p.img))cache.anim.push(['rose',x-7,y-41,.8,y+.2]);
      if(p.img==='extra12')cache.anim.push(['rose',x-49,y-64,.8,y+.2]);
      if(p.img==='land1')cache.anim.push(['fountain',x,y,p.w/188,y+.2,true]);
      if(p.img==='extra15' && ['santuario','coracao','palacio','eclipse'].includes(key))
        cache.anim.push(['moth',x+27,y-95,.68,y+.4]);
      if(key==='fortaleza' && p.img==='land10')cache.anim.push(['flag',x,y-35,.84,y+.2]);
      if(p.img==='map-well')cache.anim.push(['pennant',x-45,y-45,.58,y+.2]);
    }
  }
  function ground(a,key) {
    const sheet=document.createElement('canvas');
    sheet.width=Math.ceil(a.w/2);sheet.height=Math.ceil(a.h/2);
    c=sheet.getContext('2d'); c.imageSmoothingEnabled=false; c.scale(.5,.5);
    cache={a,sheet,base:IMG[a.groundImg],anim:[]};
    if(a.room) {
      chamber(a,+key.slice(4));
      return;
    }
    // Corrigir as manchas quadradas da malha da campanha sem alterar seus dados.
    const finish=finishes[key];
    const patches=a.patches||[];
    if(patches.length) {
      const base=c.createPattern(IMG['tiles'+a.tile],'repeat');
      base.setTransform(new DOMMatrix().scale(1));
      for(const p of patches)box(p.x,p.y,p.w,p.h,base);
    }
    if(a.groundImg)trails(a,key);
    if(routes[key]) {
      const [id,width,lines]=routes[key];
      road(id,width,lines);
    }
    const segments=[];
    if(finish)for(const p of patches) {
      if(p.tile===7){
        span(p.x,p.y,p.w,p.h,!patches.some(q=>abs(q.y-p.y)===160&&q.x===p.x));
        continue;
      }
      const x=p.x+80,y=p.y+80;
      const dirs=[[1,0],[0,1],[-1,0],[0,-1]].filter(([i,j])=>
        patches.some(q=>q.x===p.x+i*160 && q.y===p.y+j*160));
      if(!dirs.length) rosette(x,y,64,finish,5);
      for(const [dx,dy] of dirs){
        if(patches.some(q=>q.tile===7&&q.x===p.x+dx*160&&q.y===p.y+dy*160)){
          segments.push([x,y,x+dx*67,y+dy*67]);
        }else if(dx+dy>0)segments.push([x,y,x+dx*160,y+dy*160]);
      }
    }
    if(segments.length)road(finish,92,segments);
    cache.fauna=[];
    for(const entry of habitats[key]||[]){
      const [kind,x,y,scale]=entry;
      if(kind==='robin'||kind==='hare'){
        const f=faunaRoute(kind,x,y);
        cache.fauna.push(f);
        cache.anim.push([kind,x,y,scale,y,false,f]);
      }else cache.anim.push(entry);
    }
    bracken(a,key);chapter(a,key);masonry(a,key);sigils(a,key);decor(a,key);
    // Nenhuma sobreposição estática apaga água animada ou correntes de um portão.
    for(const q of a.waters||[])c.clearRect(q.x,q.y,q.w,q.h);
    banks(a,key);
    if(key==='lago')span(353,997,208,84,true);
    for(const q of a.obstacles)if(q.gateFlag)cache.gate=q;
    c=ctx;
  }
  function surfaceDetails(a,key,time) {
    if(!skyPower()||options.motion===false)return;
    c=ctx;c.save();
    c.translate(-runtime.camX,-runtime.camY);
    if(key==='ponte') {
      for(let j=0;j<11;j++){
        const x=(j*315+time*(38+j%4*9))%(a.w+360)-180,y=290+sin(4*j)*63+(j%2)*500;
        if(!visible(x,y,200))continue;
        for(let n=0;n<5;n++)oval(x+35*n,y+sin(j+n)*8,46,19-n,'#faffff33');
      }
    }
    if(key==='lago'){
      for(const [x,y] of [[648,1013],[1538,768]]) {
        if(!visible(x,y,285))continue;
        const sail=studio[objects.sail];
        // A reflexão compartilha a fase da embarcação e é fatiada só no plano da água.
        if(!cache.reflection) {
          const s=cache.reflection=document.createElement('canvas');s.width=sail.width;s.height=sail.height;
          s.getContext('2d').imageSmoothingEnabled=false;
        }
        const reflection=cache.reflection, rc=reflection.getContext('2d');
        rc.clearRect(0,0,reflection.width,reflection.height);
        sail.draw(rc,sail.width/2,sail.height,phase(sail,time,x,y));
        c.globalAlpha=.28;
        for(let n=0;n<19;n++){
          const u=4*sin(n*.8+time*2);
          c.drawImage(reflection,0,150-n*8,152,8,round(x-68+u),y+n*5,136,4);
        }
        c.globalAlpha=1;
      }
    }
    for(const w of a.waters||[]){
      if(!visible(w.x+w.w/2,w.y+w.h/2,Math.max(w.w,w.h)/2+16))continue;
      school(w,time);
      const count=Math.min(9,floor(w.w*w.h/14000)+1);
      for(let j=0;j<count;j++){
        const x=round(w.x+27+seed(w.x+j,w.y)*(w.w-55)),y=w.y+round(27+seed(w.y,j)*(w.h-54));
        const f=(time*.55+j*.219+w.x*.041)%1, r=24*f;
        c.globalAlpha=.78*(1-f);
        oval(x,y,r,r*.36,'#dcffff',2);
        if(f>.4)oval(x,y,r*.5,r*.18,'#c8ffef',2);
      }
    }
    c.restore();
  }
  function visible(x,y,margin=156) {
    return x+margin>=runtime.camX && x-margin<=runtime.camX+VW &&
      y+margin>=runtime.camY && y-margin<=runtime.camY+VH;
  }
  function phase(sprite,t,x,y) {
    return options.motion===false||runtime.economy?0:floor(t*sprite.fps+seed(x,y)*sprite.frames)%sprite.frames;
  }
  function terrain(a) {
    const key=state.area;
    if(cache?.a!==a || cache.base!==IMG[a.groundImg])ground(a,key);
    c=ctx;
    c.drawImage(cache.sheet,-round(runtime.camX),-round(runtime.camY),a.w,a.h);
    surfaceDetails(a,key,runtime.time);
    if(cache.gate && !state.side[cache.gate.gateFlag]){
      const g=cache.gate,x=g.x-runtime.camX,y=g.y-runtime.camY;
      c.save();panel(x,y,g.w,g.h,palette.pedra);
      for(let dx=0;dx<g.w;dx+=22)box(x+dx,y+6,7,g.h-10,ink);
      shield(x+g.w/2,y+g.h/2,17,'#ac5736');c.restore();
    }
    if(a.chasm) {
      const gust=runtime.time%7<2.6;
      label(gust?ptBR.landscape305_rajada_o_vento_empurra_para:ptBR.landscape305_calmaria_hora_de_atravessar,VW/2,36,gust?'#ff8a78':'#ffe38a');
    }
  }
  // Fauna decorativa. A sombra e a ordenação seguem os pés, mesmo em voo.
  // Calculamos rotas curtas no chão livre uma vez, sem alterar a malha dos atores.
  const paw={l:8,r:8,t:3,bo:3};
  function faunaRoute(kind,x,y){
    const home=safePoint(x,y,paw),u=seed(x,y),bird=kind==='robin';
    const route=[home];
    for(let i=0;i<12;i++){
      const ang=(i/12+u)*TAU;
      for(let r=8;r<=64;r+=8){
        const px=home.x+round(r*cos(ang)),py=home.y+round(r*sin(ang)*.66);
        if(collides(px,py,paw))break;
        if(r===32||r===64)route.push({x:px,y:py});
      }
    }
    return {bird,route,x:home.x,y:home.y,from:home,to:home,dir:u<.5?1:-1,
      start:state.playSeconds+.1+u*1.6,last:-1,step:0,hop:0,flight:false,alert:false,frame:0,u};
  }
  function stepFauna(f){
    const t=state.playSeconds,route=f.route,home=route[0];
    if(!options.motion||!skyPower()){
      f.x=home.x;f.y=home.y;f.from=f.to=home;f.hop=f.frame=0;
      f.flight=f.alert=false;f.start=t+.3;f.last=-1;
      return;
    }
    if(f.last===t)return;
    f.last=t;
    const dx=f.x-state.x,dy=f.y-state.y,range=dx*dx+dy*dy;
    const flee=range<74*74&&!f.alert;
    if(range>125*125)f.alert=false;
    if((t>=f.start||flee)&&f.from===f.to&&route.length>1){
      let dest=home;
      if(flee){
        f.alert=true;
        let far=range;
        for(let i=1;i<route.length;i++){
          const p=route[i],d=(p.x-state.x)**2+(p.y-state.y)**2;
          if(d<=far)continue;
          let clear=true;
          for(let j=1;j<15;j++){
            if(collides(f.x+(p.x-f.x)*j/15,f.y+(p.y-f.y)*j/15,paw)){clear=false;break}
          }
          if(clear){dest=p;far=d}
        }
        if(far===range)dest=f.to;
      }else if(f.to===home){
        dest=route[1+floor(seed(f.step++,round(f.u*971))*(route.length-1))];
      }
      f.from=f.to;f.to=dest;
      f.flight=f.bird&&flee;
      f.dir=dest.x>=f.x?1:-1;
      f.start=t;
      f.duration=flee?.65:f.bird?1.45:.94;
      if(f.from===f.to)f.start+=.7;
    }
    if(f.from!==f.to){
      const z=Math.min(1,Math.max(0,(t-f.start)/f.duration));
      const hops=f.flight?1:f.bird?4:2;
      const phase=z*hops%1;
      const travel=(floor(z*hops)+phase*phase*(3-2*phase))/hops;
      f.x=f.from.x+(f.to.x-f.from.x)*travel;
      f.y=f.from.y+(f.to.y-f.from.y)*travel;
      f.hop=4*phase*(1-phase)*(f.flight?44:f.bird?8:17);
      f.frame=f.bird?floor(z*16)%7:floor(phase*12);
      if(z===1){
        f.from=f.to;f.start=t+(f.flight?2.35:1.05+f.u*1.5);
        f.flight=false;
      }
    }else{
      f.frame=floor((t+f.u*7)*(f.bird?6:5))%(f.bird?16:12);
    }
  }
  function queue(a,fila) {
    const time=options.motion===false?0:runtime.time;
    for(const [kind,x,y,scale=1,z=y,hasShadow=false,animal] of cache.anim) {
      if(!visible(x,y,215))continue;
      const obj=studio[objects[kind]];
      const ambient=kind==='moth'||kind==='star';
      if(ambient&&(!options.particles||!skyPower()||options.motion===false))continue;
      const variation=seed(x,y),t=time+variation*11;
      if(animal)stepFauna(animal);
      const bx=animal?animal.x:x+(kind==='moth'?sin(1.77*t)*26:0);
      const bob=kind==='ore'&&['santuario','palacio','coracao','eclipse'].includes(state.area);
      const by=animal?animal.y-animal.hop:y+(kind==='moth'?cos(2.09*t)*15:bob?-15+6*sin(t*1.7):0);
      const depth=animal?animal.y:z;
      const alpha=abs(bx-state.x)<obj.width*scale*.62&&
        (animal?abs(by-state.y+34)<64:state.y<depth&&state.y>by-obj.height*scale);
      fila.push({k:depth,f:()=>{
        const px=round(bx-runtime.camX),py=round(by-runtime.camY);
        ctx.save();
        if(alpha)ctx.globalAlpha=.4;
        if(!hasShadow&&(kind==='ore'||kind==='fountain'||kind==='moon')){
          groundShadow(px,round(y-runtime.camY)-4,obj.width*.34*scale,7*scale,.23);
        }
        if(animal)groundShadow(px,round(depth-runtime.camY)-3,(14-animal.hop*.1)*scale,4*scale,.31-animal.hop*.004);
        ctx.translate(px,py);ctx.scale(animal?animal.dir*scale:scale,scale);
        if((kind==='wax'||kind==='opal')&&skyPower()){
          c=ctx;
          veil(0,-24,63+(options.motion?4*sin(time*4+x):0),kind==='wax'?'#ffb43659':'#3de5d73a');
        }
        if(kind==='pennant'&&state.area==='temple'){
          c=ctx;panel(-5,-122,10,117,palette.mel);tile(-23,-12,46,18,palette.marfim,.3);
        }
        if(kind==='moon'){
          c=ctx;tile(-39,-20,78,19,palette.mel,.4);tile(-25,-28,50,12,palette.cedro,.65);
        }
        obj.draw(ctx,0,0,animal?animal.frame:!skyPower()?0:phase(obj,time,x,y));
        if(animal?.flight){
          const flap=round(3*sin(state.playSeconds*31));
          ctx.fillStyle='#41354a';
          for(let j=0;j<4;j++)ctx.fillRect(-5-j*4,-11+flap*j,6,8-j);
          ctx.fillStyle='#a95d41';ctx.fillRect(-8,-10+flap,7,4);
        }
        ctx.restore();
      }});
    }
  }
  function prop(p) {
    const a=areaDef();
    if(a.room)return furnishing(p);
    if(p.img==='land1')return true; // a fonte é pintada na fila com animação
    const home=breeze311.house.test(p.img);
    const tree=/tree|willow|pine|cherry|twisted/.test(p.img);
    const shelves=state.area==='biblioteca'&&p.img==='extra8';
    if(!home&&!tree&&!shelves)return false;
    if(!visible(p.x+p.w/2,p.base,p.h+80))return true;
    const frame=p.anim?IMG[p.anim[weatherFrame(p)]]:IMG[p.img]; if(!frame)return false;
    const sx=round(p.x-runtime.camX),sy=round(p.y-runtime.camY),w=round(p.w),h=round(p.h);
    c=ctx;c.save();c.translate(sx,sy);
    // O telhado é opaco mesmo quando os pés estão na passagem dos fundos.
    if(!home&&state.y<p.base&&state.y>p.y-18&&abs(state.x-p.x-w/2)<w*.46)c.globalAlpha=.4;
    if(tree)breeze311.tree(p,frame,w,h);
    else c.drawImage(frame,0,0,w,h);
    const k=state.area,x=w/2,y=h-4,u=seed(p.x,p.base);
    if(home){
      const arc= p.img==='map-shop'||p.img==='map-guild';
      const island=k==='miralume'||k==='porto';
      const facade=arc||k==='auralis';
      if(island||facade) {
        const roof=facade?'#4c427b':'#237475';
        for(const dx of [.14,.85]){
          const a=round(w*dx);
          panel(a-5,h*.59,12,h*.35,palette.cedro);
          shape(ink,a-15,h*.5,a+15,h*.5,a+12,h*.79,a,h*.85,a-12,h*.78);
          shape(roof,a-11,h*.52,a+11,h*.52,a+8,h*.78,a,h*.82,a-8,h*.77);
          glint(a,h*.66,6,gold);
        }
      }
      if(!arc && !/forge|blacksmith|barn/.test(p.img)){
        const left=u>.5;
        const dx=w*(left?.22:.78);
        panel(dx-22,y-19,44,16,palette.cedro);
        stamp(left?'m2-daisies':'m2-flowerbush',dx,y-13,50);
      }
      if(skyState().night>.18) {
        c.globalAlpha*=skyState().night;
        for(const dx of [.25,.72])veil(w*dx,h*.68,46,'#ffbb536b');
      }
      if(/guild|forge|shop|blacksmith/.test(p.img))shield(w*.5,h*.36,17,facade?'#31467b':'#8e3038');
      if(/red-house|house-red/.test(p.img))stamp('flora0',x*.72,y-14,39);
      if(k==='campos'&&p.img==='m2-barn')stamp('m2-hay',19,y+4,65);
    }else if(shelves){
      if(u>.5)stamp('land3',x+24,y,58);
      else stamp('flora14',x-27,y,51);
      if(u>.78)stamp('land2',x-25,y-115,54);
    }else {
      if(k==='campos'||k==='miralume') {
        const t=options.motion?runtime.time:0;
        for(let i=0;i<9;i++) {
          const xx=round(x+w*.24*sin(i*3.94)+2*cos(t+i)),yy=round(h*.36+h*.16*cos(i*2.7));
          oval(xx,yy,6,6,'#6f2e33');oval(xx-1,yy-2,5,5,'#ed5542');box(xx-4,yy-4,3,2,'#ffcd79');
          box(xx-1,yy-8,6,3,'#9bc963');
        }
      }
      if(k==='forest'||k==='bosque'||k==='village'||k==='jardins') {
        const hanging=k==='forest'||k==='bosque';
        for(let j=0;j<3;j++) {
          const dx=round(w*(.26+j*.23)),dy=round(h*(.39+.12*sin(j+u*6)));
          if(hanging) {
            stroke('#2a452a',3,[dx,dy,dx-4,dy+15,dx+4,dy+26,dx,dy+42]);
            for(let i=0;i<4;i++)box(dx-8+i%2*10,dy+i*10,8,6,i%2?'#629336':'#94ad45');
          }else{
            stamp(j===0?'flora0':'flora1',dx,dy,17);
          }
        }
      }
    }
    c.restore();return true;
  }
  function door(){
    c=ctx;c.save();c.translate(1004-round(runtime.camX),470-round(runtime.camY));
    box(0,0,296,76,pattern('marfim'));
    for(let x=0;x<296;x+=37)tile(x,0,37,16,palette.mel,.4);
    box(0,67,296,9,ink);box(0,67,296,3,gold);
    for(let dx of [27,269])panel(dx-9,-11,18,86,palette.mel);
    for(let dx of [78,148,218]) {
      oval(dx,39,26,25,ink);oval(dx,39,23,22,bronze);oval(dx,39,20,19,gold,3);
      const idx=dx===78?0:dx===148?1:2;
      const col=['amber','blue','green'][idx];
      stamp('crystal-'+col+'-'+(flagList('crystalsOn').includes(col)?'on':'off'),dx,57,25);
    }
    c.restore();
  }
  // O tapete pertence à camada de piso. O brasão do herbário continua em paintUnderstory.
  function carpet(a) { if(!a.room)floorTrim(a); }
  return { get fauna(){return cache.fauna},terrain, carpet, queue, prop, door, studio, swatch, materials:Object.keys(palette) };
})();

