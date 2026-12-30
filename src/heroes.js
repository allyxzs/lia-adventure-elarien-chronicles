'use strict';

// Cada linha do atlas tem seis células de 128 px. Os apoios terminam em y = 123.
function heroTrack(sheet, row, hero, action, dir, duration, events = {}) {
  const y = 128 * row;
  return {
    sheet: 'assets/v3/' + sheet + '.webp',
    hero,
    action,
    dir,
    duration,
    events,
    loop: action === 'run',
    anchor: [64, 123],
    frames: Array.from({ length: 6 }, (_, i) => ({
      duration: (duration * heroHolds[action][i]) / 100,
      id: sheet + (row * 6 + i),
      rect: [i * 128, y, 128, 128],
    })),
  };
}
// Pesos em centésimos. Apoio, impulso e aterrissagem têm durações distintas.
const heroHolds = {
  run: [14, 20, 16, 14, 20, 16],
  fall: [12, 16, 11, 14, 18, 29],
  pick: [16, 12, 16, 24, 15, 17],
  attack: [14, 12, 10, 14, 24, 26],
};
const heroTracks = {};
function addHeroTracks(hero, action, directions, sheet, row, duration, events) {
  const track = heroTrack(sheet, row, hero, action, directions[0], duration, events);
  for (const dir of directions)
    heroTracks[hero + '-' + action + '-' + dir] = { ...track, dir, flip: dir === 'left' };
}
for (const [i, dir] of ['down', 'up'].entries())
  addHeroTracks('lia', 'attack', [dir], 'heroes', i, ATK_DUR, {
    0: 'preparo',
    3: 'impacto',
    4: 'recuperação',
  });
for (const [hero, dirs, sheet, row] of [
  ['lia', ['up'], 'heroes', 2],
  ['lia', ['down'], 'gestures', 1],
  ['lia', ['right', 'left'], 'gestures', 0],
  ['lari', ['up'], 'heroes', 4],
  ['lari', ['down'], 'heroes', 3],
  ['lari', ['right', 'left'], 'heroes', 5],
])
  addHeroTracks(hero, 'run', dirs, sheet, row, 0.39, { 1: 'passo', 4: 'passo' });
for (const [i, hero] of ['lia', 'lari'].entries()) {
  addHeroTracks(hero, 'fall', ['down'], 'gestures', 2 + i, 0.66, { 5: 'queda' });
  addHeroTracks(hero, 'pick', ['down'], 'gestures', 4 + i, 0.35, { 3: 'coleta' });
}

function trackFrame(track, phase) {
  // No último quadro a queda e a coleta ficam paradas. Só a corrida volta ao começo.
  let t = (track.loop ? phase % 1 : phase) * track.duration;
  for (let i = 0; i < track.frames.length - 1; i++) {
    t -= track.frames[i].duration;
    if (t < -1e-9) return i;
  }
  return track.frames.length - 1;
}
function sequenceHero(track, x, y, phase, flip = track.flip) {
  const index = trackFrame(track, phase);
  const img = IMG[track.frames[index].id];
  drawSprite(img, x, y + 5, 128, 128, flip);
}
// A cabeça recebe as garras pela âncora aferida em cada quadro do corpo.
// A folha da coruja não traz pedaços do cabelo nem a sombra do chão.
function perchedOnLia(x, y, h = 100, dir = 'down') {
  if(runtime.owlMode!=='head'||runtime.landing||runtime.owlAtk)return;
  const t=actorTrack305('owl','perch',dir);
  const i=options.motion===false?0:actorPhase305(t,runtime.time);
  drawActor305(t,i,x,y-h+5);
}
function runningOwl(x,y,dir) {
  const track=actorTrack305('lia','run',dir);
  const m=runtime.heroMotion;
  const phase=m?.hero==='lia'&&m.name==='run'?m.time:runtime.time/track.duration;
  const [dx,height]=track.frames[trackFrame(track,phase)].perch;
  perchedOnLia(x+dx,y,height,dir);
}
// A ordem das condições é a prioridade visual. Os relógios do combate continuam soberanos.
function heroAction() {
  if (runtime.over) return 'defeated';
  if (runtime.swing) return runtime.swing.hero === 'lari' ? 'cast' : 'attack';
  if (runtime.dash?.life > 0) return 'dodge';
  if (runtime.hurt > 0) return 'hurt';
  if (runtime.charging != null && performance.now() - runtime.charging > 210) return 'charge';
  if (runtime.dialogue) return speaker305(state.activeChar) ? 'talk' : null;
  if (runtime.resting) return 'bond';
  if (runtime.gesture > 0) return runtime.pickup ? 'pick' : runtime.gesture > 0.35 ? 'victory' : 'interact';
  if (!runtime.moving && runtime.affection > 0) return 'bond';
  return null;
}
function tickHeroMotion(dt) {
  const hero = state.activeChar;
  const cadence=travelers[hero]?'lia':hero;
  let m = runtime.heroMotion;
  if (!m || m.hero !== hero || m.area !== state.area || m.mate !== runtime.mate)
    m = runtime.heroMotion = {
      hero,
      area: state.area,
      mate: runtime.mate,
      mateX: runtime.mate?.x,
      mateY: runtime.mate?.y,
      followPhase: 0,
      x: state.x,
      y: state.y,
      time: 0,
      frame: 0,
    };
  // A companheira pode andar enquanto a líder está parada ou ficar presa na curva.
  // Amostrar o próprio percurso evita deslizar e ignora saltos entre pontos seguros.
  if (m.mate) {
    const distance = Math.hypot(m.mate.x - m.mateX, m.mate.y - m.mateY);
    m.followPhase = distance >= 60 ? 0 : (m.followPhase + distance / 106) % 1;
    m.mateX = m.mate.x;
    m.mateY = m.mate.y;
  }
  const travel = Math.hypot(state.x - m.x, state.y - m.y);
  const moving = runtime.moving && travel > 0.01 && travel < 60;
  const name = heroAction() || (moving ? (runtime.running ? 'run' : 'walk') : 'idle');
  const strideChange = (name === 'run' && m.name === 'walk') || (name === 'walk' && m.name === 'run');
  const entering = m.name !== name || m.swing !== runtime.swing;
  if (entering) {
    if (!strideChange) m.time = 0;
    m.frame = 0;
    m.name = name;
    m.swing = runtime.swing;
  }
  m.x = state.x;
  m.y = state.y;
  m.event = null;
  const run = name === 'run';
  if (run || name === 'walk') {
    const track = actorTrack305(cadence, name, state.dir);
    // O percurso controla o apoio. Raízes desaceleram até os passos, paredes os silenciam.
    const rig = travelers[hero] && travelers308.rigs[hero];
    const cycle = rig ? rig.stride : run ? track.duration * 265 : 106;
    const before = m.time;
    m.time = (before + travel / cycle) % 1;
    m.frame = rig ? travelers308.sample(name,m.time).i : trackFrame(track,m.time);
    // Detecta a passagem pelo contato, mesmo que uma queda de FPS salte o quadro.
    const first = rig ? 0.24 : run ? track.frames[0].duration / track.duration : 0.125;
    if (Math.floor((before - first) * 2) !== Math.floor((before + travel / cycle - first) * 2)) {
      m.event = 'passo';
      if(run)imprint309(m);
      if (typeof stepSound === 'function') stepSound(run);
    }
  } else {
    m.time += dt;
    if (runtime.swing) {
      const old = m.frame;
      m.frame = heroFrameIndex(runtime.swing);
      if (old < 3 && m.frame >= 3) m.event = 'impacto';
      else if (old < 4 && m.frame >= 4) m.event = 'recuperação';
      else if (entering) m.event = 'preparo';
    } else if (name === 'pick') {
      const track = actorTrack305(cadence, runtime.gestureKind === 'chest' ? 'open' : 'pick');
      const old = m.frame;
      m.frame = trackFrame(track, 1 - runtime.gesture / track.duration);
      if (old < 3 && m.frame >= 3) m.event = track.events[3];
    }
  }
}
function idleBreath(img, x, y, h, age) {
  // Um pixel de inspiração no tronco. A linha dos pés e a silhueta são preservadas.
  const w = Math.round((h * img.width) / img.height);
  if (options.motion === false || Math.sin(age * 3.2) < 0.36) return drawSprite(img, x, y, w, h);
  const cut = Math.round(img.height * 0.61),
    top = Math.round((h * cut) / img.height);
  const left = Math.round(x - w / 2),
    base = Math.round(y - h);
  ctx.drawImage(img, 0, 0, img.width, cut, left, base - 1, w, top);
  ctx.drawImage(img, 0, cut - 1, img.width, img.height - cut + 1, left, base + top - 1, w, h - top + 1);
}
// Só as pontas atrás do ombro respondem à inércia. O rosto, o apoio da
// coruja, a mão e os pés permanecem no quadro registrado originalmente.
function flowingHair308(track, i, phase, x, y) {
  const frame = track.frames[i], img = dress310(IMG[frame.id],track.hero);
  const left = track.dir === 'left', run = track.action === 'run';
  const width = run ? 49 : 56, cut = left ? 144 - width : 0;
  const u = Math.round(x - 72), v = Math.round(y - 132);
  const inner = left ? 0 : width;
  ctx.drawImage(img, inner, 0, 144 - width, 144, u + inner, v, 144 - width, 144);
  const end = run ? 96 : 100;
  ctx.drawImage(img, cut, end, width, 144 - end, u + cut, v + end, width, 144 - end);
  const amp = run ? 4 : track.hero === 'lia' ? 3 : 2;
  for (let z = 0; z < width; z += 7) {
    const w = Math.min(7, width - z), sx = left ? cut + z : width - z - w;
    const wave = Math.sin(phase * Math.PI * 4 - z * 0.045);
    const drift = Math.round(amp * Math.min(1, z / 28) * wave);
    ctx.drawImage(img, sx, 0, w, end, u + sx, v + drift, w, end);
  }
  if (track.hero === 'lia') {
    const [dx, h] = frame.perch;
    perchedOnLia(x + dx, y, h, track.dir);
  }
}
function heroLocomotion(hero, x, y, dir, walking, running, frame) {
  const m=runtime.heroMotion;
  const own=m?.hero===hero&&m.area===state.area;
  if((own&&m.name==='idle')||runtime.dialogue||runtime.resting)walking=false;
  const action=speaker305(hero)?'talk':walking?(running?'run':'walk'):'idle';
  const track=actorTrack305(hero,action,action==='talk'?'down':dir||'down');
  let i;
  if(action==='walk'||action==='run'){
    const phase = own && m.name===action ? m.time :
      !own && m?.mate && m.mate===runtime.mate ? m.followPhase : null;
    if (phase != null) {
      i=trackFrame(track,phase);
      if ((dir==='left'||dir==='right') && options.motion!==false && !runtime.economy)
        return flowingHair308(track,i,phase,x,y);
    }
    else if(action==='run')i=actorPhase305(track,runtime.time);
    else i=frame%track.frames.length;
  }else {
    const clock=own&&m.name==='idle'&&!runtime.dialogue?m.time:runtime.time+0.57;
    i=options.motion===false?0:actorPhase305(track,clock);
  }
  actorHeart305(track,i,x,y);
}

// O relógio do combate é a única fonte de tempo. A preparação pode durar mais
// no finalizador. O primeiro quadro ativo continua coincidindo com o impacto.
function heroFrameIndex(a) {
  if (a.age < a.impact) return Math.max(0, Math.floor((3 * a.age) / a.impact));
  return Math.min(7, 3 + Math.floor(((a.age - a.impact) * 5) / (a.duration - a.impact)));
}
function attackSprite(a = runtime.swing) {
  if (!a) return null;
  return IMG[actorTrack305('lia','attack',a.dir).frames[heroFrameIndex(a)].id];
}
function lariAttackSprite(a = runtime.swing) {
  if (!a) return null;
  return IMG[actorTrack305('lari','cast',a.dir).frames[heroFrameIndex(a)].id];
}

const heroAngles = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 };
function drawSwing(x, y, a) {
  const magic = a.hero === 'lari',
    vertical = a.dir === 'down' || a.dir === 'up';
  const second = a.combo === 2,
    strong = a.charged || a.combo === 3;
  const track=actorTrack305(a.hero,strong&&!a.counter?'finish':magic?'cast':'attack',a.dir);
  const windup = a.age < a.impact;
  const tPose = windup ? a.age / a.impact : (a.age - a.impact) / (a.duration - a.impact);
  // A mão de Lari termina a projeção mais cedo. Lia transfere o peso para
  // a passada e volta com leve contramovimento antes de firmar a guarda.
  const extension = magic ? (strong ? 4 : 3) : (strong ? 8 : 5);
  const preload = Math.sin(Math.PI * tPose) * (magic ? 2 : strong ? 5 : 3);
  const settle = extension * (1 - tPose) ** (magic ? 3 : 2) - Math.sin(tPose * Math.PI) * 2;
  const reach = options.motion === false ? 0 : Math.round(windup ? -preload : settle);
  const [dx, dy] = heading(a.dir);
  x += dx * reach;
  y += dy * reach;
  actorHeart305(track,heroFrameIndex(a),x,y,vertical&&second);
  if (magic && windup) gatheringLight(x + dx * 27, y - 48 + dy * 18, false, tPose);
  const elapsed = a.age - a.impact;
  if (elapsed < 0 || elapsed > 0.2) return;
  const t = elapsed / 0.2,
    angle = heroAngles[a.dir];
  if(magic)bloom305(x,y,a,t);
  else swordLeaves305(x,y,a,t);
  const color = magic ? '#ffc939' : a.counter ? '#8dfcb8' : '#59c5ff';
  ctx.save();
  ctx.globalAlpha *= (1 - t * t) * (options.flashes===false?.62:1);
  // Fitas pixeladas. O centro, o sentido e o raio acompanham o ataque.
  const span = magic ? (a.skill ? Math.PI * 2 : 1.12) : strong ? 3.6 : 2.22;
  const radius = (magic ? 44 : strong ? 95 : 74) + t * 14;
  const arms = a.charged ? 2 : 1;
  for (let arm = 0; arm < arms; arm++) {
    for (let j = 0; j < 48; j++) {
      const p = j / 47;
      const theta = angle + span * (p - 0.5) * (second ? -1 : 1);
      const r = radius - 12 * arm;
      const u = Math.round(x + Math.cos(theta) * r),
        v = Math.round(y - 39 + Math.sin(theta) * r * 0.7);
      if (magic && j % 6 > 3) continue;
      const size = Math.round(2 + (strong ? 7 : 4) * Math.sin(p * Math.PI));
      ctx.fillStyle = color;
      ctx.fillRect(u, v, size, size);
      ctx.fillStyle = '#fffbe6';
      ctx.fillRect(u, v, size, 2);
    }
  }
  ctx.restore();
}

// Centelhas de preparação da espada e da conjuração, antes do quadro de contato.
function gatheringLight(x, y, lia, progress) {
  if (!options.particles || options.motion === false || runtime.economy) return;
  ctx.save();
  const radius = 8 + (1 - progress) * 34;
  for (let i = 0; i < 6; i++) {
    const theta = (i * Math.PI) / 3 + runtime.time * 4;
    const u = Math.round(x + Math.cos(theta) * radius),
      v = Math.round(y + Math.sin(theta) * radius * 0.72);
    ctx.fillStyle = lia ? '#75e4ff' : '#ffbc39';
    ctx.fillRect(u - 1, v - 4, 3, 9);
    ctx.fillRect(u - 4, v - 1, 9, 3);
    ctx.fillStyle = '#fffbe0';
    ctx.fillRect(u - 1, v - 1, 3, 3);
  }
  ctx.restore();
}
