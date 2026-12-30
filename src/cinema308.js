'use strict';
// Relógio de cena sem dependência da campanha, da física ou do horário do save.
function sequence308(shots, enter, draw, done){
  let ix=-1, elapsed=0, prev, held=false, ended=true, fired=false;
  function begin(index){
    if(index>=shots.length){stop();return}
    ix=index;elapsed=held?Math.min(.55,shots[ix].duration/2):0;prev=undefined;fired=false;
    enter(shots[ix],ix);
    draw(shots[ix],elapsed,elapsed/shots[ix].duration);
  }
  function stop(){
    if(ended)return;
    ended=true;held=false;prev=undefined;done();
  }
  function tick(ms){
    if(held||ended)return;
    const dt=prev==null?0:(ms-prev)/1000;
    if(prev!=null&&dt<1/32)return;
    prev=ms;
    elapsed+=Math.min(.2,Math.max(0,dt));
    const shot=shots[ix];
    if(shot.cue&&!fired&&elapsed>=shot.at){fired=true;shot.cue()}
    if(elapsed>=shot.duration)begin(ix+1);
    else draw(shot,elapsed,elapsed/shot.duration);
  }
  return {play(){ended=false;held=false;begin(0)},stop,tick,
    next(){if(!ended)begin(ix+1)},
    hold(pause){held=pause;prev=undefined},
    get position(){return {index:ix,elapsed,held,ended}}};
}

// Paisagens compostas com o acervo de Elarien. O plano mais distante tem
// resolução de 384 × 216. O elenco ocupa o plano nativo de 768 × 432.
function theatre308(g,background){
  const {round,sin,cos,PI}=Math;
  const palettes={
    rose:['#313f72','#524779','#7c5388','#b06082','#d17788','#ef8e7b','#f8a772','#ffbf81','#ffdc94','#ffecaa'],
    ice:['#22395d','#2e5179','#3b6288','#5386a3','#65a1b4','#86babe','#a6ccc7','#c9d9bd','#f1d9aa','#ffe9b6'],
    dusk:['#10152d','#171e3a','#272b4b','#303553','#453e5c','#584866','#784e6b','#945677','#c76a73','#eb956d'],
    grove:['#133d4c','#19525a','#216361','#3e8069','#62a372','#97bc72','#bbd777','#cde789','#f2e299','#fff0c8']
  };
  const themes={
    dawn:['rose','forest-tree-4','t4-brokencol'], shadow:['dusk','t5-ruin1','t5-col1'],
    lia:['rose','ftree-3','forest-lanternpost'], lari:['grove','ftree-0','forest-log'],
    luccas:['ice','t4-columns','t4-brokencol'], dani:['dusk','forest-tree-2','crystal-amber-on'],
    alice:['ice','forest-tree-6','t4-rock2'], julia:['grove','forest-tree-1','forest-stump'],
    circle:['rose','forest-tree-5','forest-lanternpost'], title:['rose','forest-tree-5','t4-brokencol']
  };
  function bar(x,y,w,h,col){
    g.fillStyle=col;g.fillRect(round(x),round(y),round(w),round(h));
  }
  function art(id,x,y,h){
    const img=IMG[id];if(!img)return;
    const w=round(img.width*h/img.height);
    g.drawImage(img,round(x-w/2),round(y-h),w,h);
  }
  function gleam(x,y,r,col){
    bar(x-r,y,2*r+1,2,col);bar(x,y-r,2,2*r+1,col);
    bar(x-1,y-1,4,4,'#fff3c6');
  }
  function landscape(shot,t,p){
    const [region,left,right]=themes[shot.id],sun=region==='rose',cold=region==='ice';
    const drift=shot.pan*(p-.5);
    g.save();g.scale(2,2);
    background(1+p*3,palettes[region]);
    g.restore();
    // Relâmpago no vão do arco. As peças do primeiro plano movem-se mais que o castelo.
    for(let i=0;i<8;i++){
      const x=(68*i+t*17+130)%850-50,y=92+sin(i*4+t*.8)*22;
      const d=round(3*sin(t*4+i));
      bar(x-6,y-d,6,2,'#292849');bar(x,y,3,2,'#292849');bar(x+3,y-d,6,2,'#292849');
    }
    if(shot.id==='shadow'){
      art('t5-arch',401-drift*.6,335,270);
      art('crystal-blue-on',406-drift*.6,255+sin(t*2)*6,88);
      bar(0,0,768,350,'#1b113f66');
      for(let j=0;j<3;j++)art('forest-tree-'+(j+1),656+j*86+drift,363,216+j*43);
    }
    const ground=cold?'#40445c':sun?'#255353':'#163b43';
    bar(0,329,768,104,ground);
    bar(0,333,768,28,cold?'#66627a':sun?'#579458':'#297264');
    bar(0,349,768,31,cold?'#8a788b':sun?'#d89d62':'#71905a');
    for(let j=0;j<170;j++){
      const x=((j*53+900-drift)%840)-30,y=330+(j*19)%53;
      bar(x,y,2+(j*3)%13,2,j%2?'#ffd99555':'#16333877');
    }
    // O grupo chega pela antiga ponte. A segunda fileira pisa no patamar superior.
    if(shot.id==='circle'){
      for(let j=0;j<3;j++){
        const y=287+j*16;
        for(let i=0;i<15;i++){
          const x=round(i*56-(j%2)*27-drift*.22);
          bar(x,y,56,16,'#473e52');bar(x+1,y,54,13,(i+j)%2?'#8f665c':'#985f51');
          bar(x+1,y,54,4,'#cf916c');bar(x+4,y,21+i%7,2,'#ffd995');
          bar(x+37,y+6,8,2,'#724951');bar(x+9,y+8,4,3,'#b97e64');
        }
      }
      for(let i=0;i<13;i++)art('forest-fern',i*67-drift*.3,342,18+i%4*4);
    }
    const stone=shot.id==='luccas'||shot.id==='shadow';
    art(left,42-drift,367,stone?346:425);
    art(right,646-drift*.7,348,stone?255:170);
    if(shot.id==='dani')art('crystal-blue-on',715-drift,361,120);
    if(shot.id==='lari'||shot.id==='lia')art('windmill-'+Math.floor(t*5)%4,550-drift*.42,336,186);
    if(shot.id==='julia')art('forest-tree-0',684-drift,382,426);
    art('forest-fern',123-drift*.9,375,75);
    art('forest-mush',172-drift*.9,372,51);
    art('forest-flowerbush',719-drift,389,111);
    if(region==='dusk')bar(0,0,768,432,'#1313345a');
    for(let j=0;j<27;j++){
      const x=(j*111+120-t*13+800)%811-20,y=54+(j*69)%291+sin(2*t+j)*8;
      if(j%4)bar(x,y,4,3,j%2?'#ffb980':'#fcefa2');
      else gleam(x,y,2+round(1.3*sin(3*t+j)),'#ffda89');
    }
  }
  function body(id,action,dir,p,x,y,size,still){
    g.save();g.translate(round(x),round(y));g.scale(size,size);
    if(id!=='owl'){bar(-29,-4,58,7,'#15193060');bar(-20,-6,40,11,'#22193255')}
    ensemble308.pose(g,id,action,dir,p,0,0,{motion:!still,particles:!still});
    g.restore();
  }
  function solo(shot,t,p,still){
    const id=shot.id,face=shot.dir,sign=face==='left'?-1:1;
    const x=shot.x+sign*(Math.min(1,t/1.04)-1)*180;
    const beat=(t-1.2)/.82;
    const a=t<1.04?'run':beat>=0&&beat<1?(travelers[id]?'skill':'attack'):'idle';
    const phase=a==='run'?t/.5%1:a==='idle'?t/2.4%1:beat;
    const direction=a==='idle'&&t>2.35?'down':face;
    const scale=shot.scale+p*.21;
    body(id,a,direction,phase,x,355,scale,still);
    if(id==='lia')body('owl','fly','right',t*2%1,x+132,152+8*sin(5*t),1.5,still);
    if(id==='lari')body('mel',t<1?'run':'idle',t<1?face:'down',t*1.7%1,x+130,370,1.45,still);
    if(travelers[id]){
      const flight=partners310[id].flies;
      const px=x-sign*(116+14*sin(t*3)),py=flight?151+sin(t*4)*15:362;
      partnerArt310(g,id,px,py,t,t<1.04,beat>.35&&beat<1.26,face==='left',3);
    }
    if(beat>.35&&beat<1.45){
      const q=(beat-.35)/1.1,color=ensemble308.accent(id);
      g.save();g.globalAlpha=1-q;
      for(let j=0;j<13;j++){
        const b=j/12,theta=b*PI*2;
        let dx=107+95*q,dy=-101;
        if(id==='lia'||id==='julia'){dx+=sin(b*PI)*43;dy+=115*(b-.5)*2}
        else if(id==='dani'){dx*=cos(theta);dy+=sin(theta)*(90+q*70)}
        else if(id==='alice'){dx+=b*31;dy+=(j%5-2)*q*50}
        else if(id==='luccas'){dx+=b*80;dy+=sin(b*6)*7}
        else {dx+=sin(theta)*40;dy+=sin(theta*2)*52}
        gleam(x+sign*dx,355+dy,3+j%4,color);
      }
      g.restore();
    }
  }
  const meeting=[
    ['dani',255,294,'right'],['luccas',505,294,'left'],['julia',145,347,'right'],
    ['alice',615,347,'left'],['lia',320,367,'right'],['lari',445,367,'left']
  ];
  function company(t,p,still){
    meeting.forEach(([id,x,y,d],j)=>{
      const s=d==='right'?1:-1,u=Math.min(1,Math.max(0,(t-j*.09)/.8));
      const move=u<1,look=t>2.08+j*.09;
      const dx=(u-1)*s*109;
      body(id,move?'run':look?'talk':'idle',look?'down':d,move?u*1.9%1:(t*.62+j*.27)%1,x+dx,y,1.18,still);
    });
    body('owl','fly','left',t*2%1,411+cos(t*1.9)*50,189+sin(t*4)*14,1.1,still);
    body('mel','idle','down',t*.6%1,535,382,1.08,still);
    partnerArt310(g,'luccas',567,304,t,false,false,true,1.65);
    partnerArt310(g,'dani',201,303,t,false,false,false,1.55);
    partnerArt310(g,'alice',623+14*sin(t*2),172+12*cos(t*4),t,false,false,true,2);
    partnerArt310(g,'julia',142+12*cos(t*2),173+9*sin(t*3),t,false,false,false,2);
    for(let j=0;j<6;j++){
      const q=j*PI/3+t*.62;
      gleam(384+cos(q)*70,177+sin(q)*18,4,ensemble308.accent(meeting[j][0]));
    }
  }
  // A cidade e seu reflexo são pintados em camadas independentes.
  function harbor(shot,t,p){
    const dusk=shot.id==='sails',x=round(525-p*59);
    g.save();g.scale(2,2);
    const colors=dusk?['#372c6b','#6b4389','#ae537e','#eb7766','#ffaa62','#ffe695']:
      ['#0b1237','#171a54','#25216a','#383084','#6353a0','#ba78aa'];
    for(let j=0;j<6;j++)bar(0,22*j,384,23,colors[j]);
    for(let i=0;i<120;i++){
      const u=(i*71+22)%384,v=(i*i*7+23*i)%93;
      bar(u,v,i%8?1:2,1,sin(i+t*3)>0?'#fff4bb':'#9f9ac7');
    }
    function disc(cx,cy,r,col){
      for(let j=-r;j<=r;j++){const a=round(Math.sqrt(r*r-j*j));bar(cx-a,cy+j,2*a+1,1,col)}
    }
    const mx=round(x/2),my=dusk?86-round(16*(1-p)):37;
    disc(mx,my,34,'#fff1ad13');disc(mx,my,27,'#fff1ad20');
    disc(mx,my,21,dusk?'#fff6b8':'#fffadf');
    if(!dusk)disc(mx+8,my-7,19,'#191d58');
    for(let i=0;i<14;i++){
      const u=((i*113+72+22*p)%460)-45,v=33+i*23%55;
      for(let j=0;j<4;j++)bar(u+4*j,v-2*j,34-j*7,2,j===3?'#ffe8eb7a':'#e2a8e857');
    }
    for(let layer=0;layer<3;layer++){
      const shade=(dusk?['#905275','#573459','#2a2145']:['#4a3d88','#302464','#15173d'])[layer];
      for(let j=-2;j<32;j++){
        const u=j*15-round((10+12*layer)*p),v=89+layer*12+round(12*sin(j*2+layer)+6*cos(j*3));
        const w=12+(j+5)%6;
        bar(u,v,w,147-v,shade);
        for(let k=0;k<8;k++)bar(u-1+k,v-k,w+2-k*2,1,shade);
        if(j%3===0){bar(u+4,v-15,7,17,shade);bar(u+7,v-20,1,6,shade)}
        for(let yy=v+4;yy<135;yy+=8)for(let xx=2;xx<w-2;xx+=5)
          if((j+yy+xx)%4)bar(u+xx,yy,2,4,sin(t*2+j+yy+xx)>.37?'#fff2a5':'#ee945b');
      }
    }
    bar(0,138,384,78,dusk?'#683656':'#191c50');
    for(let j=0;j<540;j++){
      const u=(j*47+sin(t*2+j)*3+74)%384,v=139+j*13%70;
      bar(u,v,1+j%7,1,Math.abs(u-mx)<(v-126)*.45?'#ffdf99':j%5===0?'#ed887f':'#6558a1');
    }
    g.restore();
    if(dusk){
      const bx=454-p*154;
      // O veleiro está atracado. Só a câmera desloca o cais.
      for(let j=0;j<70;j++){
        const x=bx+76+j*9,y=322+Math.min(24,j*2);
        bar(x,y,9,17,'#40243e');bar(x,y,8,7,'#bb674e');
        if(j%6===2){bar(x,y-9,9,35,'#41213a');bar(x,y-10,9,4,'#ffa564')}
      }
      art('path-ferry',bx,327,214);
      for(let j=0;j<22;j++)bar(bx-127+j*10,335+sin(t*5+j)*6,4+j%13,2,'#ffe2bb');
      partnerArt310(g,'alice',72+p*626,89+sin(4*t)*8,t,false,false,false,2);
    }else{
      for(let j=0;j<7;j++){
        const u=(j*127+t*23)%885-63,v=295-j*213%265;
        bar(u,v,2,18,'#854877');bar(u-5,v,12,13,'#de5653');bar(u-3,v+2,8,9,'#ffa94b');
        bar(u-1,v+4,4,7,'#fff8a1');bar(u-4,v-1,10,2,'#471c46');
      }
      body('owl','fly','right',t*1.8%1,74+622*p,191-67*sin(p*PI),1.6,false);
    }
    for(const side of [-1,1])art('forest-tree-5',384+side*(393-31*p),447,326);
  }
  function cottage(t,p){
    const u=235-p*67;
    g.save();g.scale(2,2);background(3+p,palettes.rose);g.restore();
    bar(0,317,768,115,'#577943');bar(0,353,768,43,'#c48651');
    art('windmill-'+Math.floor(5*t)%4,625-p*24,327,221);
    art('map2-red-house',u,364,401);
    art('forest-tree-2',-15-p*31,422,457);
    body('lia',p<.51?'walk':'idle',p<.73?'right':'down',t*1.3%1,u+80+Math.min(1,p*2)*132,367,1.21,false);
    body('owl','fly','right',t*1.9%1,u+143+p*260,203-35*sin(PI*p),1.14,false);
    for(let i=0;i<7;i++)art('forest-flowerbush',i*145-p*108,456,97+31*sin(i*4));
    for(let i=0;i<27;i++){
      const xx=(i*137+158*t+77)%870-70,yy=34+i*69%321+24*sin(3*t+i);
      bar(xx,yy,9,5,'#b62050');bar(xx+3,yy-2,6,4,'#ff9a96');
    }
  }
  return function draw(shot,t,p,still){
    if(still){p=.76;t=p*shot.duration}
    g.save();g.imageSmoothingEnabled=false;
    if(shot.id==='vigil'||shot.id==='sails')harbor(shot,t,p);
    else if(shot.id==='home')cottage(t,p);
    else landscape(shot,t,p);
    if(shot.x)solo(shot,t,p,still);
    if(shot.id==='circle')company(t,p,still);
    if(shot.id==='dawn')body('owl','fly','right',t*2%1,84+620*p,171+sin(t*3)*31,1.48,still);
    for(let i=0;i<10;i++)art('forest-fern',i*97-35-shot.pan*(p-.5)*1.6,457,55+(i*31)%50);
    if(shot.id==='title'){
      bar(0,0,768,432,'#1019325c');
      g.drawImage($('wordmark'),112,62,543,228);
      g.textAlign='center';g.font='bold 25px Georgia,serif';g.letterSpacing='6px';
      g.fillStyle='#0b1628';g.fillText('ELARIEN CHRONICLES',387,331);
      g.fillStyle='#fff3ce';g.fillText('ELARIEN CHRONICLES',384,328);
    }
    if(!still){
      g.globalAlpha=Math.max(0,1-Math.min(t,shot.duration-t)*5.5);
      bar(0,0,768,432,'#081b30');
    }
    g.restore();
  };
}
