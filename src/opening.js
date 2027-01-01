'use strict';
// A aurora de Elarien. Quadro lógico de 384 × 216, independente da câmera e da partida.
const opening = (() => {
  const stage = $('opening'),
    art = $('dawn'),
    c = art.getContext('2d');
  const night = '#081b30',
    gold = '#ffce70',
    ivory = '#fff6d6';
  const round = Math.round,
    sin = Math.sin,
    clamp = (x) => Math.max(0, Math.min(1, x));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let ready=false, replay=false;
  c.imageSmoothingEnabled = false;

  function box(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(round(x), round(y), round(w), round(h));
  }
  function star(x, y, r, color) {
    box(x - r, y, r * 2 + 1, 1, color);
    box(x, y - r, 1, r * 2 + 1, color);
    if (r > 2) box(x - 1, y - 1, 3, 3, color);
  }
  function disk(x, y, r, color) {
    for (let i = -r; i <= r; i++) {
      const dx = round(Math.sqrt(r * r - i * i));
      box(x - dx, y + i, dx * 2 + 1, 1, color);
    }
  }
  const letters = {
    T: [31, 31, 4, 4, 4, 4, 4],
    O: [14, 27, 17, 17, 17, 27, 14],
    E: [31, 16, 16, 30, 16, 16, 31],
    N: [17, 25, 25, 21, 19, 19, 17],
    H: [17, 17, 17, 31, 17, 17, 17],
    A: [14, 17, 17, 31, 17, 17, 17],
    M: [17, 27, 31, 21, 17, 17, 17],
    S: [15, 16, 16, 14, 1, 1, 30],
    U: [17, 17, 17, 17, 17, 17, 14],
    D: [30, 17, 17, 17, 17, 17, 30],
    I: [31, 4, 4, 4, 4, 4, 31],
  };
  function type(text, top, size, step, color) {
    const left = 192 - ((text.length - 1) * step + 5 * size) / 2;
    [...text].forEach((letter, n) =>
      letters[letter].forEach((bits, y) => {
        for (let i = 0; i < 5; i++)
          if (bits & (16 >> i)) box(left + step * n + i * size, top + y * size, size, size, color);
      }),
    );
  }
  // Metade do brasão refletida no eixo do bico.
  const crest = [
    '            y    g',
    '           yy    gg',
    '           yy    gg',
    '          yyy   ggg',
    '          yyyyyyygg',
    'g         yyyyygggg',
    'yy       yygghhhhhg',
    'yyy      ygghhyyyyh',
    ' gyyyy   yghyywwwwy',
    '   gyyyyyygywwwwwww',
    'gg    gyygywwnnnwwy',
    ' yyyyy  ggywwnwnwwy',
    '  gyyyyyygywwnnnwyh',
    '    ggggyygywwwwyhG',
    '  yyyy  yyygyyyyhgG',
    '    yyyyygyyggghhgy',
    '      ggg yyhyyyhyh',
    '    yyyyy  ygyhyhyg',
    '       gg   ygyhygg',
    '             ygghgy',
    '              gygyg',
    '               gygG',
    '                gyg',
    '                 gy',
    '                  g',
  ];
  function logo(t) {
    box(0, 0, 384, 216, night);
    for (let i = 0; i < 46; i++)
      star((i * 107 + 9) % 384, (i * i * 31 + 51) % 216, 0, i % 3 ? '#184054' : '#336776');
    c.save();
    c.globalAlpha = clamp(t * 3);
    const ink = { y: ivory, w: '#ffffff', g: gold, G: '#ff9759', h: '#278d91', n: night };
    for (let j = 0; j < crest.length; j++)
      for (let i = 0; i < 19; i++) {
        const color = ink[crest[j][i]];
        if (color) for (const dx of [-1, 1]) box(191 + dx * (18 - i) * 2, 52 + j * 2, 2, 2, color);
      }
    star(192, 43, 4, ivory);
    for (const d of [-1, 1]) {
      star(192 + d * 57, 75, 2, gold);
      box(192 + d * 62 - 14, 150, 29, 1, '#b18c5b');
      star(192 + d * 81, 150, 2, gold);
    }
    type('TOTTENHAM', 115, 3, 22, '#985332');
    type('TOTTENHAM', 113, 3, 22, ivory);
    type('STUDIOS', 147, 1, 12, gold);
    if (t > 0.38 && t < 1.7) star(84 + (t - 0.38) * 164, 110, 3, ivory);
    c.restore();
  }

  function tower(x, y, w, h) {
    box(x, y, w, h, '#61456b');
    box(x, y, w * 0.42, h, '#b05e70');
    for (let i = 0; i < 6; i++) box(x - 1 + i, y - 2 * i, w + 2 - 2 * i, 2, '#493859');
    box(x + 5, y - 19, 1, 10, '#694665');
    box(x + 6, y - 19, 7, 3, '#d33a55');
    box(x + 11, y - 18, 5, 3, '#d33a55');
    for (let i = 4; i < h - 2; i += 8) box(x + 3, y + i, 2, 4, ivory);
  }
  function pine(x, y, h, color) {
    box(x - 1, y - h, 2, h, color);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < h * 0.44; i += 2) {
        const r = round(i * (0.27 + j * 0.09));
        box(x - r, y - h + j * h * 0.22 + i, 2 * r + 1, 2, color);
      }
  }
  function horizon(t,skyOverride) {
    const sky = skyOverride || [
      '#3b467e',
      '#605090',
      '#83599a',
      '#a5689a',
      '#d57491',
      '#ec8584',
      '#ffa079',
      '#ffb873',
      '#ffcd89',
      '#ffe394',
    ];
    sky.forEach((k, i) => box(0, i * 12, 384, 12, k));
    disk(265, 90 - t * 4, 31, '#ffda83');
    disk(265, 90 - t * 4, 27, '#fff6bb');
    for (let i = 0; i < 18; i++) {
      const x = ((i * 89 + 90 - t * 7) % 500) - 64,
        y = 10 + ((i * 31) % 82);
      const col = i % 2 ? '#ffba9999' : '#ffda9999';
      box(x, y, 52, 2, col);
      box(x + 12, y - 3, 29, 3, col);
      box(x + 19, y - 6, 9, 3, col);
      box(x - 19, y + 4, 33, 1, col);
    }
    for (let j = 0; j < 2; j++)
      for (let x = 0; x < 384; x++) {
        const u = x + t * (2 + j * 3);
        const y = round(103 + 14 * j + 11 * sin(u * 0.037) + 6 * sin(u * 0.091) + 3 * sin(u * 0.223));
        box(x, y, 1, 138 - y, j ? '#764d7b' : '#bc6886');
        if (!j) box(x, y, 1, 3, '#ec9894');
      }
    const x = round(100 - t * 6);
    tower(x, 56, 12, 58);
    box(x - 20, 85, 52, 30, '#61456b');
    tower(x - 19, 73, 11, 42);
    tower(x + 22, 66, 11, 49);
    tower(x + 37, 85, 10, 33);
    tower(x - 32, 86, 10, 33);
    for (let j = -8; j < 22; j += 6) box(x + j, 90, 2, 5, gold);
    for (let i = 0; i < 384; i++) {
      const y = round(134 - 29 * Math.exp(-(((i - x) / 68) ** 2)) + 2 * sin((i - x) * 0.24));
      box(i, y, 1, 141 - y, '#423c67');
      if (i % 8 === 0) pine(i, y + 4, 7 + (i % 11), '#423c67');
    }
    box(0, 138, 384, 38, '#995b91');
    for (let i = 0; i < 200; i++) {
      const x = (i * 53 + sin(t * 2 + i) * 4) % 384,
        y = 138 + ((i * 17) % 32);
      box(x, y, 3 + (i % 10), 1, Math.abs(x - 265) < (y - 129) * 1.2 ? gold : i % 3 ? '#d68191' : '#69487c');
    }
    for (let i = 0; i < 34; i++) {
      const x = ((i * 71 + 440 - t * 25) % 440) - 24;
      pine(x, 169, round(9 + (1 + sin(i * 2)) * 15 + Math.max(0, Math.abs(x - 200) - 125) * 0.75), '#293757');
    }
  }
  const music=new Audio(),sound=$('sound-opening'),volume=$('film-volume');
  const pause=$('pause-opening'),next=$('next-opening'),caption=$('film-caption');
  const progress=$('film-progress'),speaker=$('film-speaker'),face=$('film-face');
  let quiet=false,enabled=false,booted=false,remember=0,requested=false;
  music.loop=true;
  function preferences(){
    let prefs;
    try{prefs=JSON.parse(localStorage.getItem('elarien.intro'))}catch{}
    const [muted,value,motion]=Array.isArray(prefs)?prefs:[options.mute,options.music,options.motion];
    quiet=reduced.matches||motion===false;
    sound.hidden=volume.hidden=!!muted||!value||quiet;
    volume.value=String(Number.isFinite(value)?value:40);
    music.volume=Number(volume.value)/100;
    if(sound.hidden)disable();
  }
  function disable(){
    music.pause();enabled=false;
    sound.textContent=ptBR.opening_ouvir_tema;sound.setAttribute('aria-pressed','false');
  }
  function listen(){
    if(!enabled||stage.hidden||sound.hidden||document.hidden||sequence.position.held)return;
    sound.textContent=ptBR.opening_silenciar;sound.setAttribute('aria-pressed','true');
    music.play().catch(()=>{
      if(enabled&&!sequence.position.held&&!stage.hidden){
        disable();sound.textContent=ptBR.opening_tentar_audio;
      }
    });
  }
  sound.onclick=()=>{
    if(enabled)return disable();
    if(sound.hidden)return;
    const path='assets/v307/aurora.mp3';
    if(!music.src)music.src=typeof portable==='undefined'?path:portable[path];
    ensureAudio();enabled=true;
    if(sequence.position.held)hold(false);else listen();
  };
  volume.oninput=()=>music.volume=Number(volume.value)/100;
  volume.onchange=volume.oninput;
  const cues=(fx)=>()=>{if(enabled&&!music.paused&&music.volume>0)sfx[fx]()};
  const role=(id,text,mood,x,dir,scale,pan,fx)=>({
    id,text,mood,x,dir,scale,pan,duration:3.95,at:1.53,cue:cues(fx),
  });
  const shots=[
    {id:'studio',duration:1.48},
    {id:'vigil',label:ptBR.sky_lamps,text:ptBR.sky_watch,duration:4.75,at:1.4,cue:cues('water')},
    {id:'dawn',label:ptBR.cine_amanhecer,text:ptBR.cine_primeira,duration:3.9,pan:98,at:1,cue:cues('water')},
    {id:'shadow',label:ptBR.cine_ameaca,text:ptBR.cine_segunda,duration:3.3,pan:-65,at:.76,cue:cues('warning')},
    {id:'home',label:ptBR.sky_home,text:ptBR.sky_feather,duration:4.2,at:1.5,cue:cues('flower')},
    role('lia',ptBR.cine_lia,'surprise',319,'right',1.94,76,'dash'),
    role('lari',ptBR.cine_lari,'happy',419,'left',1.87,-60,'water'),
    role('luccas',ptBR.cine_luccas,'resolve',302,'right',1.88,87,'dash'),
    role('dani',ptBR.cine_dani,'happy',422,'left',1.91,-42,'water'),
    {id:'sails',label:ptBR.sky_port,text:ptBR.sky_sails,duration:4.6,at:.8,cue:cues('water')},
    role('alice',ptBR.cine_alice,'focus',316,'right',1.84,91,'dash'),
    role('julia',ptBR.cine_julia,'concern',433,'left',1.92,-69,'torch'),
    {id:'circle',label:ptBR.cine_uniao,text:ptBR.cine_juntos,duration:4.1,pan:31},
    {id:'title',duration:2.9,pan:20}
  ];
  const illustrate=theatre308(c,horizon);
  function enter(shot,index){
    stage.dataset.shot=shot.id;
    progress.style.width=(index+1)/shots.length*100+'%';
    caption.hidden=!shot.text;
    if(shot.text){
      $('film-line').textContent=shot.text;
      speaker.textContent=shot.label||party[shot.id][0];
      face.hidden=!shot.x;
      if(shot.x){
        const g=face.getContext('2d');
        g.clearRect(0,0,64,64);g.imageSmoothingEnabled=false;
        g.drawImage(ensemble308.portrait(shot.id,shot.mood),0,0);
      }
      caption.style.setProperty('--tone',shot.x?ensemble308.accent(shot.id):gold);
    }
    next.textContent=index>=shots.length-2?ptBR.cine_fim:ptBR.cine_avancar;
  }
  function draw(shot,t,p){
    if(shot.id==='studio'){
      c.save();c.scale(2,2);logo(quiet?1.8:t);c.restore();return;
    }
    illustrate(shot,t,p,quiet);
  }
  let returnFocus,skipping=false,seen=false;
  try{seen=localStorage.getItem('elarien.seen311')==='1'}catch{}
  function restore(){
    disable();if(music.src)music.currentTime=0;
    stage.hidden=true;$('title-screen').inert=false;resetKeys();
    if(!replay && !skipping && !quiet)brand311();
    try{localStorage.setItem('elarien.seen311','1')}catch{}
    if(replay)returnFocus.focus();
  }
  const sequence=sequence308(shots,enter,draw,restore);
  function hold(value){
    sequence.hold(value);
    pause.textContent=value?ptBR.cine_voltar:ptBR.cine_pausar;
    pause.setAttribute('aria-pressed',String(value));
    if(value)music.pause();else listen();
  }
  function finish(){
    if(stage.hidden)return;
    skipping=true;
    if(sequence.position.ended)restore();else sequence.stop();
    skipping=false;
  }
  function advance(){
    if(!ready||sequence.position.ended)return;
    sequence.next();
  }
  function play(){
    if(runtime.started)return;
    returnFocus=document.activeElement===$('title-replay')?$('title-replay'):$('btn-how');
    preferences();replay=true;requested=false;
    $('how-modal').classList.add('hidden');stage.hidden=false;
    $('title-screen').inert=true;resetKeys();
    sequence.play();hold(false);$('skip-opening').focus();
  }
  function tick(now){
    if(stage.hidden||document.hidden)return;
    if(!ready){
      if(!booted){draw(shots[0],1.8,0);booted=true}
      return;
    }
    if(!requested){
      requested=true;
      if(!replay){sequence.play();hold(false)}
    }
    if(quiet&&!replay&&sequence.position.elapsed>1.1)return finish();
    sequence.tick(now);
  }
  pause.onclick=()=>hold(!sequence.position.held);
  next.onclick=art.onclick=caption.onclick=advance;
  $('skip-opening').onclick=finish;
  $('title-replay').onclick=$('replay-opening').onclick=play;
  document.addEventListener('visibilitychange',()=>{
    if(stage.hidden)return;
    if(document.hidden){remember=sequence.position.held?0:1;hold(true)}
    else if(remember){remember=0;hold(false)}
  });
  window.addEventListener('keydown',e=>{
    if(stage.hidden)return;
    if(e.code==='Tab')return;
    e.stopImmediatePropagation();
    if(e.code==='Escape'||(seen&&!replay&&e.code==='Enter'&&e.target===document.body)){e.preventDefault();finish();return}
    if(e.target===volume&&e.code.startsWith('Arrow'))return;
    if(e.target?.tagName==='BUTTON'&&['Space','Enter'].includes(e.code))return;
    if(!['KeyP','Space','Enter','KeyE','ArrowRight'].includes(e.code))return;
    e.preventDefault();
    if(e.repeat)return;
    if(e.code==='KeyP'||e.code==='Space')hold(!sequence.position.held);
    else advance();
  },true);
  preferences();reduced.addEventListener('change',preferences);
  $('title-screen').inert=true;
  return {tick,finish,play,get position(){return sequence.position},
    loaded(){ready=true;$('title-replay').hidden=false;pause.disabled=next.disabled=false}};
})();
