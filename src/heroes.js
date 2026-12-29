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
// Reaproveita a parte de cima das quatro poses originais da dupla. O ícone
// de diálogo possui margens grandes e não serve como apoio sobre a cabeça.
const perchRects = {
  left: ['walk-left', 10, 41, 38],
  right: ['walk-right', 24, 41, 38],
  down: ['idle-down', 12, 52, 41],
  up: ['idle-up', 13, 50, 41],
};
function perchedOnLia(x, y, h = 100, dir = 'down') {
  if (runtime.owlMode !== 'head' || runtime.landing || runtime.owlAtk) return;
  const [pose, left, width, height] = perchRects[dir];
  const w = Math.round((34 * width) / height);
  ctx.drawImage(
    IMG['lia-duo-' + pose + '-0'],
    left,
    0,
    width,
    height,
    Math.round(x - w / 2),
    Math.round(y - h - 31),
    w,
    34,
  );
}
function runningOwl(x, y, dir) {
  const side = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
  perchedOnLia(x + side * 12, y, side ? 99 : dir === 'up' ? 97 : 104, dir);
}
// A ordem das condições é a prioridade visual. Os relógios do combate continuam soberanos.
function heroAction() {
  if (runtime.over) return 'defeated';
  if (runtime.swing) return runtime.swing.hero === 'lari' ? 'cast' : 'attack';
  if (runtime.dash?.life > 0) return 'dodge';
  if (runtime.hurt > 0) return 'hurt';
  if (runtime.charging != null && performance.now() - runtime.charging > 210) return 'charge';
  if (runtime.gesture > 0) return runtime.pickup ? 'pick' : runtime.gesture > 0.35 ? 'victory' : 'interact';
  if (!runtime.moving && (runtime.resting || runtime.affection > 0)) return 'bond';
  return null;
}
function tickHeroMotion(dt) {
  const hero = state.activeChar;
  let m = runtime.heroMotion;
  if (!m || m.hero !== hero || m.area !== state.area || m.mate !== runtime.mate)
    m = runtime.heroMotion = {
      hero,
      area: state.area,
      mate: runtime.mate,
      x: state.x,
      y: state.y,
      time: 0,
      frame: 0,
    };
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
    const track = heroTracks[hero + '-run-' + state.dir];
    // O percurso controla o apoio. Raízes desaceleram até os passos, paredes os silenciam.
    const cycle = run ? track.duration * 265 : 106;
    const before = m.time;
    m.time = (before + travel / cycle) % 1;
    m.frame = run ? trackFrame(track, m.time) : Math.floor(m.time * 8);
    // Detecta a passagem pelo contato, mesmo que uma queda de FPS salte o quadro.
    const first = run ? track.frames[0].duration / track.duration : 0.125;
    if (Math.floor((before - first) * 2) !== Math.floor((before + travel / cycle - first) * 2)) {
      m.event = 'passo';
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
      const track = heroTracks[hero + '-pick-down'];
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
function heroLocomotion(hero, x, y, dir, walking, running, frame) {
  const m = runtime.heroMotion;
  const own = m?.hero === hero && m.area === state.area;
  if (own && walking && m.name === 'idle') walking = false;
  const age = own && m.name === 'idle' ? m.time : runtime.time + 0.57;
  const perched = hero === 'lia' && runtime.owlMode === 'head' && !runtime.landing && !runtime.owlAtk;
  if (walking && running) {
    const track = heroTracks[hero + '-run-' + dir];
    sequenceHero(
      track,
      x,
      y,
      own && m.name === 'run' ? m.time : (runtime.time % track.duration) / track.duration,
    );
    if (perched) runningOwl(x, y, dir);
    return;
  }
  if (walking && own && m.name === 'walk')
    frame = perched || hero === 'lari' ? Math.floor(m.frame / 2) : m.frame;
  let img,
    h = 104;
  if (perched) {
    h = 132;
    const idle = !walking && (dir === 'up' || dir === 'down');
    img =
      IMG[
        'lia-duo-' +
          (idle ? 'idle' : 'walk') +
          '-' +
          dir +
          '-' +
          (idle ? Math.floor(age * 2.6) % 4 : walking ? frame % 4 : 0)
      ];
  } else if (hero === 'lia') img = frameFor(walking ? 'walk' : 'idle', dir, frame);
  else if (!walking && dir === 'down') {
    // A folha de caminhada da Lari começa com um pé no ar. O primeiro
    // quadro da coleta tem os dois apoios no chão, na mesma escala da corrida.
    img = IMG[heroTracks['lari-pick-down'].frames[0].id];
    h = 128;
    y += 5;
  } else img = IMG['lari-walk-' + dir + '-' + (walking ? frame % 4 : 0)];
  if (!walking) return idleBreath(img, x, y, h, age);
  drawSprite(img, x, y, (h * img.width) / img.height, h);
}

// O relógio do combate é a única fonte de tempo. A preparação pode durar mais
// no finalizador. O primeiro quadro ativo continua coincidindo com o impacto.
function heroFrameIndex(a) {
  if (a.age < a.impact) return Math.max(0, Math.floor((3 * a.age) / a.impact));
  return Math.min(7, 3 + Math.floor(((a.age - a.impact) * 5) / (a.duration - a.impact)));
}
function attackSprite(a = runtime.swing) {
  if (!a) return null;
  const i = heroFrameIndex(a),
    track = heroTracks['lia-attack-' + a.dir];
  return track
    ? IMG[track.frames[[0, 1, 2, 3, 4, 4, 5, 5][i]].id]
    : IMG[
        'lia-attack-' +
          a.dir +
          '-' +
          (a.age < a.impact
            ? Math.floor((4 * a.age) / a.impact)
            : 4 + Math.min(3, Math.floor((4 * (a.age - a.impact)) / (a.duration - a.impact))))
      ];
}
function lariAttackSprite(a = runtime.swing) {
  if (!a) return null;
  return IMG['lari-attack-' + a.dir + '-' + [0, 0, 1, 2, 2, 3, 3, 3][heroFrameIndex(a)]];
}

const heroAngles = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 };
function drawSwing(x, y, a) {
  const magic = a.hero === 'lari',
    vertical = a.dir === 'down' || a.dir === 'up';
  const img = magic ? lariAttackSprite(a) : attackSprite(a);
  const h = magic ? 108 : vertical ? 128 : 112;
  const second = a.combo === 2,
    strong = a.charged || a.combo === 3;
  const windup = a.age < a.impact;
  const tPose = windup ? a.age / a.impact : (a.age - a.impact) / (a.duration - a.impact);
  const reach =
    options.motion === false
      ? 0
      : Math.round(windup ? -3 * Math.sin(tPose * Math.PI) : (strong ? 7 : 4) * (1 - tPose) ** 2);
  const [dx, dy] = heading(a.dir);
  x += dx * reach;
  y += dy * reach;
  drawSprite(
    img,
    x,
    y + (!magic && vertical ? 5 : 0),
    (h * img.width) / img.height,
    h,
    !magic && vertical && second,
  );
  if (!magic) {
    const frame = heroFrameIndex(a);
    const top =
      a.dir === 'down'
        ? [98, 98, 98, 90, 95, 95, 97, 97][frame]
        : vertical
          ? 96
          : frame >= 3 && frame < 7
            ? 96
            : 101;
    perchedOnLia(x, y, top, a.dir);
  }
  if (magic && windup) gatheringLight(x + dx * 27, y - 48 + dy * 18, false, tPose);
  const elapsed = a.age - a.impact;
  if (elapsed < 0 || elapsed > 0.2) return;
  const t = elapsed / 0.2,
    angle = heroAngles[a.dir];
  const color = magic ? '#ffc939' : a.counter ? '#8dfcb8' : '#59c5ff';
  ctx.save();
  ctx.globalAlpha *= 1 - t * t;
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
