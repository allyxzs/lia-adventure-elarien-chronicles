'use strict';
// A afinidade define as fraquezas, mas não substitui a dupla nos enigmas.
const travelers = {
  luccas: [
    'Luccas',
    'Aço · Lança',
    'Estocada longa. A técnica avança até seis passos e atordoa criaturas.',
    '#85e0fb',
    'lia',
  ],
  dani: [
    'Dani',
    'Ouro · Amora',
    'Pulso ao redor do corpo. A técnica recupera 5 de vida por alvo, até 15.',
    '#ef88d8',
    'lari',
  ],
  alice: [
    'Alice',
    'Aço · Andorinha',
    'Flecha de longo alcance. A técnica dispara uma salva de cinco flechas.',
    '#ff9473',
    'lia',
  ],
  julia: [
    'Julia',
    'Ouro · Hera',
    'Corte em leque. A técnica protege e prende criaturas próximas nas raízes.',
    '#99efac',
    'lari',
  ],
};
const party = {
  lia: ['Lia', 'Aço · Espada', 'A coruja mergulha, acende tochas e revela segredos.'],
  lari: ['Lari', 'Ouro · Prisma', 'Mel investe junto com seus disparos de luz.'],
  ...travelers,
};
function heroName() {
  return party[state.activeChar][0];
}
async function loadTravelers() {
  const atlas = await loadImage('assets/v307/grupo.webp');
  if (atlas.width !== 384 || atlas.height !== 448) throw Error('Folha do grupo inválida');
  Object.keys(travelers).forEach((k, row) => {
    for (let pose = 0; pose < 4; pose++) registerFrame(k + pose, atlas, pose * 96, row * 112, 96, 112);
    registerFrame(k + 'Face', atlas, 15, row * 112, 66, 55);
  });
}
function groupMenu() {
  panel('Grupo', !runtime.arena);
  el(
    'p',
    state.lariMet
      ? 'Vida, energia e equipamentos são do grupo. Use a troca rápida para alternar entre Lia e Lari ou voltar para Lia.'
      : 'Converse com Lari nos Campos de Elarien para formar o grupo.',
  );
  const list = el('div', '', page, 'team');
  for (const [id, [name, style, summary]] of Object.entries(party)) {
    const card = el('article', '', list);
    const im = IMG[id + '0'] || IMG[actorTrack305(id, 'idle').frames[0].id];
    card.append(crop(im, 0, 0, im.width, im.height));
    el('h3', name, card);
    el('strong', style, card);
    el('p', summary, card);
    const current = id === state.activeChar;
    button(
      current
        ? 'Em campo'
        : !state.lariMet
          ? 'Nos Campos'
          : runtime.swapCd > 0
            ? 'Recuperando…'
            : 'Jogar com ' + name,
      () => {
        closePanel();
        swapChar(id);
      },
      card,
      current || !state.lariMet || runtime.swapCd > 0,
    );
  }
  if (runtime.swapCd > 0) el('p', 'Retome a partida por um instante para concluir a troca.');
}
function travelerStrike(mult, hx, hy, skill, charged) {
  const id = state.activeChar,
    color = travelers[id][3],
    aim = Math.atan2(hy, hx);
  const power = stats()[travelers[id][4] === 'lia' ? 0 : 1] * mult;
  if (id === 'alice') {
    for (const off of skill ? [-0.32, -0.16, 0, 0.16, 0.32] : [0]) {
      const shot = fire(state, aim + off, 650, power * (off ? 0.54 : 1), true, 0.92);
      shot.charged = charged;
    }
    sfx.torch();
    return;
  }
  const spear = id === 'luccas',
    pulse = id === 'dani';
  if (spear && skill) {
    for (let i = 0; i < 6; i++) moveEntity(state, hx * 12, hy * 12, PLAYER_BOX);
  }
  if (id === 'julia' && skill) runtime.ward = 1.8;
  const range = (spear ? 140 : pulse ? 102 : 108) + (skill ? 65 : charged ? 24 : 0);
  let hits = 0;
  for (const e of runtime.enemies) {
    if (e.dead || !ready(e) || !clearLine(state, e)) continue;
    const d = distance(state, e);
    if (d > range + e.r) continue;
    const dot = (e.x - state.x) * hx + (e.y - state.y) * hy;
    if (!pulse && !skill && dot < (spear ? 0.68 : -0.05) * d) continue;
    if (skill && !patterns[e.type] && !pulse) e.stun = spear ? 0.6 : 1.7;
    damageEnemy(e, power * (skill ? 1.8 : pulse ? 0.82 : 1));
    burst(e.x, e.y - 25, color, 7);
    hits++;
  }
  if (pulse && skill && hits) state.hp = Math.min(state.maxHp, state.hp + Math.min(hits, 3) * 5);
  burst(state.x, state.y - 35, color, skill ? 19 : 7);
  sfx.hit();
  updateHUD();
}
// A distância percorrida move as pernas. Preparação e contato seguem o relógio de dano.
function drawTraveler(x, y) {
  const id = state.activeChar,
    m = runtime.heroMotion,
    swing = runtime.swing;
  const dir = swing?.dir || state.dir,
    side = ['left', 'right'].includes(dir);
  const walk = runtime.moving && !heroAction(),
    phase = walk ? (m?.time || 0) * Math.PI * 2 : 0;
  const step = Math.sin(phase),
    lift = Math.abs(step),
    leap = heroAction() === 'dodge';
  const t = swing ? Math.min(1, swing.age / swing.duration) : 0;
  const hit = Math.sin(Math.PI * Math.min(1, t * 1.4));
  const pose = side ? (leap || lift > 0.62 || hit > 0.74 ? 3 : 1) : dir === 'up' ? 2 : 0;
  const im = IMG[id + pose],
    color = travelers[id][3],
    [dx, dy] = heading(dir);
  const bob = options.motion
    ? Math.round(lift * (runtime.running ? 6 : 3) + (walk ? 0 : Math.sin(runtime.time * 3)))
    : 0;
  ctx.save();
  ctx.translate(x + Math.round(dx * hit * 9), y + Math.round(dy * hit * 9) - bob - (leap ? 6 : 0));
  if (runtime.over) {
    ctx.translate(-35, -10);
    ctx.rotate(Math.PI / 2);
  }
  if (runtime.hurt > 0) ctx.translate(-dx * 4, -dy * 4);
  ctx.save();
  if (dir === 'left') ctx.scale(-1, 1);
  if (!side && walk) {
    ctx.drawImage(im, 0, 0, 96, 82, -48, -110, 96, 82);
    for (const h of [-1, 1]) {
      const origin = h < 0 ? 0 : 48,
        raised = Math.max(0, Math.round(h * step * 6));
      ctx.drawImage(im, origin, 82, 48, 30, origin - 48, -28 - raised, 48, 30);
    }
  } else ctx.drawImage(im, -48, -110);
  ctx.restore();
  if (swing || heroAction() === 'charge') {
    ctx.translate(0, -39);
    ctx.rotate(Math.atan2(dy, dx));
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    const reach = 28 + Math.round(55 * hit);
    if (id === 'luccas') {
      ctx.fillStyle = '#582b28';
      ctx.fillRect(reach - 60, -3, 84, 6);
      ctx.fillStyle = '#ffda81';
      ctx.fillRect(reach + 10, -6, 6, 12);
      ctx.fillStyle = color;
      for (let i = 0; i < 6; i++) ctx.fillRect(reach + 16 + i * 4, i - 6, 4, 12 - 2 * i);
    } else if (id === 'alice') {
      for (let i = -5; i <= 5; i++) ctx.fillRect(40 - i * i, -2 + i * 6, 5, 7);
      ctx.fillStyle = '#fff0d0';
      ctx.fillRect(reach - 33, -1, 38, 3);
    } else {
      const circle = id === 'dani' || swing?.skill;
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, reach + 12 * i, circle ? 0 : -1.45, circle ? Math.PI * 2 : 1.45);
        ctx.stroke();
        for (let n = 0; n < 8; n++) {
          const a = n * 0.785 + t * 4;
          ctx.fillRect(Math.round(reach * Math.cos(a)), Math.round(reach * Math.sin(a)), 4, 4);
        }
        ctx.strokeStyle = '#fff4ce';
      }
    }
  }
  ctx.restore();
}
