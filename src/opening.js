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
  let start,
    ready = false,
    last = -1,
    replay = false;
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
  function horizon(t) {
    const sky = [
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
    disk(265, 93 - t * 4, 31, '#ffda83');
    disk(265, 93 - t * 4, 27, '#fff6bb');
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
  function runner(id, t, x, y, size) {
    const track = actors305[id],
      frame = track.frames[actorPhase305(track, t % track.duration)];
    const half = size / 2;
    c.drawImage(IMG[frame.id], round(x - half), round(y - size + (size * 12) / frame.rect[3]), size, size);
  }
  function field(t) {
    horizon(t);
    box(0, 164, 384, 52, '#174048');
    box(0, 169, 384, 24, '#468774');
    box(0, 178, 384, 12, '#ebb475');
    box(0, 188, 384, 6, '#ac6668');
    for (let i = 0; i < 175; i++) {
      const x = ((i * 119 + 1050 - t * 141) % 414) - 14;
      box(x, 166 + ((i * 17) % 27), 2 + (i % 8), 1, i % 2 ? '#ffda8c' : '#5d4f6688');
    }
    const x = 59 + 43 * t;
    for (const [dx, y] of [
      [0, 184],
      [-54, 178],
      [-98, 188],
    ])
      box(x + dx - 16, y, 32, 3, '#472842aa');
    runner('lari-run-right', t + 0.15, x - 54, 178, 86);
    runner('mel-run-right', t, x - 98, 188, 70);
    runner('lia-run-right', t, x, 184, 94);
    runner('owl-fly-right', t, x + 38 + sin(2 * t) * 10, 125 + sin(4 * t) * 9, 76);
    for (let i = 0; i < 106; i++) {
      const u = ((i * 113 + 1296 - t * 184) % 428) - 22,
        y = 194 + ((i * 23) % 21);
      box(u, y - 5, 2, 22, '#216057');
      box(u - 4, y - 1, 5, 3, '#409269');
      if (i % 3 === 0) {
        disk(u, y - 6, 3, i % 2 ? '#ff7056' : '#ffbb63');
        box(u - 1, y - 7, 2, 2, ivory);
      }
    }
    for (let i = 0; i < 25; i++) {
      const u = ((i * 83 + 410 - t * 60) % 415) - 10,
        y = 24 + ((i * 37 + t * 12) % 170);
      box(u, y, 4, 2, i % 2 ? '#ffa095' : '#ffea96');
      box(u + 2, y - 1, 3, 1, ivory);
    }
    if (t > 3.25) {
      c.globalAlpha = clamp((t - 3.25) * 2);
      c.drawImage($('wordmark'), 102, 16);
      c.globalAlpha = 1;
    }
  }
  const music=new Audio();
  const sound=$('sound-opening');
  let volume=options.music,quiet=false;
  function preferences(){
    let prefs;
    try{prefs=JSON.parse(localStorage.getItem('elarien.intro'))}catch{}
    const [muted,value,motion]=Array.isArray(prefs)?prefs:[options.mute,options.music,options.motion];
    volume=Number.isFinite(value)?Math.min(100,Math.max(0,value)):0;
    quiet=reduced.matches||!motion;
    sound.hidden=!!muted||!volume||quiet;
    if(sound.hidden)music.pause();
  }
  preferences();
  reduced.addEventListener('change',preferences);
  sound.onclick=(event)=>{
    event.stopPropagation();
    preferences();
    if(sound.hidden)return;
    if(!music.paused){music.pause();sound.textContent=ptBR.opening_ouvir_tema;return}
    const path='assets/v307/aurora.mp3';
    if(!music.src)music.src=typeof portable==='undefined'?path:portable[path];
    music.volume=volume/100;music.currentTime=0;start=undefined;
    sound.textContent=ptBR.opening_silenciar;
    music.play().catch(()=>sound.textContent=ptBR.opening_tentar_audio);
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden){music.pause();sound.textContent=ptBR.opening_ouvir_tema}});
  function finish() {
    music.pause();sound.textContent=ptBR.opening_ouvir_tema;
    if (stage.hidden) return;
    stage.hidden = true;
    stage.style.opacity = 1;
    $('title-screen').inert = false;
    resetKeys();
    if (replay) $('btn-how').focus();
  }
  function play() {
    preferences();
    replay = true;
    $('how-modal').classList.add('hidden');
    start = undefined;
    last = -1;
    stage.style.opacity = 1;
    stage.hidden = false;
    $('title-screen').inert = true;
    $('skip-opening').focus();
  }
  function tick(now) {
    if (stage.hidden || document.hidden || now - last < 32) return;
    last = now;
    start ??= now;
    const t = (now - start) / 1000;
    const simple = quiet || options.motion === false;
    if (simple) {
      logo(1.8);
      if (ready && t > 1.4) finish();
      return;
    }
    if (!ready || t < 2.35) {
      logo(t);
      if (!ready && t > 2) start = now - 2000;
    } else if (t < 7.85) field(t - 2.35);
    else return finish();
    c.globalAlpha = clamp(1 - Math.abs(t - 2.35) * 4);
    box(0, 0, 384, 216, night);
    c.globalAlpha = 1;
    stage.style.opacity = clamp((7.85 - t) * 2);
  }
  stage.onclick = finish;
  $('replay-opening').onclick = play;
  addEventListener(
    'keydown',
    (e) => {
      if(e.target===sound&&['Enter','Space'].includes(e.code))return;
      if (!stage.hidden && ['Escape', 'Space', 'Enter', 'KeyE'].includes(e.code)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        finish();
      }
    },
    true,
  );
  $('title-screen').inert = true;
  return {
    tick,
    finish,
    loaded() {
      ready = true;
    },
  };
})();
