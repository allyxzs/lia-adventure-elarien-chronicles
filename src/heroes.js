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
      id: sheet + (row * 6 + i),
      rect: [i * 128, y, 128, 128],
    })),
  };
}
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

function sequenceHero(track, x, y, phase, flip = track.flip) {
  const index = Math.max(0, Math.min(track.frames.length - 1, Math.floor(phase * track.frames.length)));
  const img = IMG[track.frames[index].id];
  drawSprite(img, x, y + 5, 128, 128, flip);
}
function perchedOnLia(x, y, h = 100) {
  if (runtime.owlMode !== 'head' || runtime.landing || runtime.owlAtk) return;
  drawSprite(IMG.owl, x, y - h + 5, (34 * IMG.owl.width) / IMG.owl.height, 34);
}
function heroLocomotion(hero, x, y, dir, walking, running, frame) {
  const perched = hero === 'lia' && runtime.owlMode === 'head' && !runtime.landing && !runtime.owlAtk;
  if (walking && running) {
    const track = heroTracks[hero + '-run-' + dir];
    sequenceHero(track, x, y, (runtime.time % track.duration) / track.duration);
    if (perched) perchedOnLia(x + (dir === 'left' ? -16 : dir === 'right' ? 16 : 0), y, 99);
    return;
  }
  let img,
    h = 104;
  if (perched) {
    h = 116;
    const idle = !walking && (dir === 'up' || dir === 'down');
    img =
      IMG[
        'lia-duo-' +
          (idle ? 'idle' : 'walk') +
          '-' +
          dir +
          '-' +
          (idle ? Math.floor(runtime.time * 3) % 4 : walking ? frame % 4 : 0)
      ];
  } else if (hero === 'lia') img = frameFor(walking ? 'walk' : 'idle', dir, frame);
  else img = IMG['lari-walk-' + dir + '-' + (walking ? frame % 4 : 0)];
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
  drawSprite(
    img,
    x,
    y + (!magic && vertical ? 5 : 0),
    (h * img.width) / img.height,
    h,
    !magic && vertical && second,
  );
  if (!magic) perchedOnLia(x, y);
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
