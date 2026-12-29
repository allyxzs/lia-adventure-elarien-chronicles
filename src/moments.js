'use strict';
// Um canteiro nasce em cada acampamento. Só a visita à Yume encerra o pedido.
const camps = {
  campos: {
    name: 'Campos de Elarien',
    way: 'junto à cerejeira',
    token: 'Lã',
    note: 'Lari vira o bolso do avental. Há três sementes, tão pequenas que o vento já levou uma até a brasa. Mel encosta a lã no joelho dela.',
    choices: ['Cobrir com cinza quente', 'Fazer um ninho de lã', 'Jogar ao vento'],
    answer: 1,
    retry: 'A casca é fina demais. O que segura a semente sem abafar o broto?',
    ending: 'Mel deixou um fiapo de lã em cada volta. Pela manhã, a primeira raiz já se enrolava nele.',
  },
  forest: {
    name: 'Floresta Sussurrante',
    way: 'na clareira a leste',
    token: 'Orvalho',
    note: 'A terra está seca. No alto, a coruja balança uma folha cheia de orvalho. A água do riacho cheira a ferro.',
    choices: ['Sacudir a folha sobre a terra', 'Buscar água no riacho', 'Aquecer a raiz'],
    answer: 0,
    retry: 'Lia sente uma gota fria na nuca. A coruja sacode o galho de novo.',
    ending: 'A coruja agora dorme neste galho. Toda manhã, faz chover só no canteiro.',
  },
  lago: {
    name: 'Lago Espelhado',
    way: 'na margem oeste',
    token: 'Luz',
    note: 'Uma pétala só abre quando vê o céu duas vezes. Nas ondas pequenas, o reflexo das estrelas se desfaz. Mel segue a coruja até uma poça imóvel.',
    choices: ['Plantar perto das ondas', 'Cobrir a água de folhas', 'Plantar ao lado da poça'],
    answer: 2,
    retry: 'Mesmo de dia, o céu aparece inteiro na água parada.',
    ending: 'Dois céus, uma flor. Lari prende a pétala que caiu entre as páginas do diário.',
  },
};
const planted = (k) => state.side['garden_' + k] === true;
const gardenCount = () => Object.keys(camps).filter(planted).length;
function gardenJournal() {
  panel('Um jardim de bolso', true);
  el('h3', 'As sementes de Yume  ·  ' + gardenCount() + '/3');
  el(
    'p',
    state.side.gardenDone
      ? 'A janela de Yume voltou a florescer. Cada carinho agora recupera 25 de energia.'
      : !state.lariMet
        ? 'Conheça Lari nos Campos para descobrir o que há no bolso do avental.'
        : gardenCount() === 3
          ? 'Volte à Vila e conte a Yume como as três sementes brotaram.'
          : 'Descanse nas três fogueiras. Antes de acordar, examine a semente e observe a pista de Mel ou da coruja. Você pode voltar em qualquer ordem.',
  );
  for (const [k, site] of Object.entries(camps)) {
    const card = el('article', '');
    el('h4', (planted(k) ? '✓ ' : '◇ ') + site.name, card);
    el('p', planted(k) ? site.ending : 'Fogueira ' + site.way + '.', card);
    if (
      k === state.area &&
      state.lariMet &&
      !planted(k) &&
      !runtime.arena &&
      distance(state, areaDef().campfire) < 75
    )
      button('Examinar semente', () => gardenPage(k), card);
  }
  el('p', 'Recompensa de Yume • 1 ponto de talento, 2 poções e carinho fortalecido.');
  button('Voltar ao diário', journal);
}
function gardenPage(k) {
  const site = camps[k];
  if (
    !site ||
    k !== state.area ||
    !state.lariMet ||
    runtime.arena ||
    planted(k) ||
    distance(state, areaDef().campfire) >= 75
  )
    return;
  if (runtime.resting) $('btn-wake').click();
  panel('Um jardim de bolso');
  el('h3', site.name);
  el('p', site.note);
  const reply = el('p', '');
  reply.setAttribute('role', 'status');
  site.choices.forEach((label, i) =>
    button(label, () => {
      if (tab !== 'Um jardim de bolso' || planted(k) || k !== state.area) return;
      if (i !== site.answer) {
        reply.textContent = site.retry;
        return;
      }
      state.side['garden_' + k] = true;
      closePanel();
      runtime.affection = 2;
      burst(state.x, state.y - 45, '#fedd82', 14);
      sfx.flower();
      moment('Semente de ' + site.token, 'Um jardim de bolso  ·  ' + gardenCount() + '/3');
      openDialogue([
        {
          name: k === 'forest' ? 'Lia' : 'Lari',
          img: k === 'forest' ? 'lia-expr-happy' : 'lari-expr-happy',
          text: site.ending + (gardenCount() === 3 ? ' Vamos contar à Yume!' : ''),
        },
      ]);
      saveGame();
    }),
  );
  button('Escolher depois', closePanel);
}
function gardenReward(npc) {
  if (npc.id !== 'yume' || !state.lariMet || gardenCount() !== 3 || state.side.gardenDone) return false;
  state.side.gardenDone = true;
  state.points++;
  grant('Poção de cura', 2);
  moment('Um jardim de bolso', '+1 talento   ·   +2 poções');
  openDialogue([
    {
      name: 'Yume',
      img: 'yume-expr-happy',
      text: 'Vocês levaram o jardim daqui até o lago? Eu só queria enfeitar uma janela.',
    },
    {
      name: 'Lari',
      img: 'lari-expr-happy',
      text: 'Na volta, Mel parava em cada fogueira. Acho que agora temos três casas a mais.',
    },
    {
      name: 'Yume',
      img: 'yume-expr-happy',
      text: 'Então levem estas poções. E quando eu viajar, guardem um lugar perto do fogo pra mim.',
    },
  ]);
  sfx.level();
  saveGame();
  return true;
}
function drawGarden(a) {
  if (!a.campfire || !planted(state.area)) return;
  const x = a.campfire.x - runtime.camX,
    y = a.campfire.y - runtime.camY;
  if (x < -95 || x > VW + 95 || y < -30 || y > VH + 60) return;
  for (let i = 0; i < 6; i++) {
    const h = 24 + ((i * 7) % 15),
      im = IMG.glowflower;
    drawSprite(
      im,
      x +
        (i % 2 ? 1 : -1) * (42 + Math.floor(i / 2) * 16) +
        (options.motion ? 2 * Math.sin(runtime.time * 2 + i) : 0),
      y + 7 - i * 3,
      (h * im.width) / im.height,
      h,
      i % 2,
    );
  }
}
function bondAction() {
  if (runtime.arena || runtime.resting || runtime.over || runtime.dialogue || runtime.affection > 0) return;
  if (runtime.enemies.some((e) => !e.dead && distance(state, e) < 275))
    return toast('Afaste-se dos inimigos para descansar.');
  if (tab) closePanel();
  resetKeys();
  runtime.affection = 2;
  const canRecover = state.playSeconds >= (state.side.bondReady || 0);
  const gain = canRecover ? Math.min(state.maxEnergy - state.energy, state.side.gardenDone ? 25 : 15) : 0;
  if (gain > 0) {
    state.energy += gain;
    state.side.bondReady = state.playSeconds + 35;
  }
  const mel = state.activeChar === 'lari';
  const message = mel
    ? 'Mel encostou o focinho na sua mão.'
    : 'A coruja fechou os olhos e arrepiou as penas.';
  toast(message + (gain > 0 ? '  +' + Math.ceil(gain) + ' de energia' : ''), 2100);
  sfx.flower();
  updateHUD();
  saveGame();
}
function moment(title, caption) {
  if (!options.moments || runtime.arena) return;
  runtime.moment = { title, caption, age: 0 };
}
function frameCamera(dt) {
  const a = areaDef(),
    me = state;
  const target =
    runtime.dialogue &&
    areaNPCs().find((n) => n.name === runtime.dialogue[runtime.dlgIdx]?.name && distance(n, me) < 160);
  const danger = runtime.enemies.some((e) => !e.dead && distance(e, me) < 225);
  const [dx, dy] = heading();
  const drift = runtime.moving && !runtime.dialogue && !danger ? (runtime.running ? 35 : 21) : 0;
  const x = me.x - VW / 2 + (target ? (target.x - me.x) * 0.38 : dx * drift);
  const y = me.y - VH / 2 + (target ? (target.y - me.y) * 0.35 + 38 : dy * drift);
  const c = (runtime.camera ??= { x: runtime.camX, y: runtime.camY });
  const step =
    options.motion && Math.abs(x - c.x) < VW * 0.25 && Math.abs(y - c.y) < VH * 0.25
      ? 1 - Math.exp(-dt * (danger ? 17 : 10))
      : 1;
  const bound = (v, lim) => Math.max(0, Math.min(v, lim));
  const jitter = options.shake && options.motion && !runtime.dialogue ? Math.min(4, (me.shake || 0) * 9) : 0;
  c.x = bound(c.x + ((options.motion ? x : me.x - VW / 2) - c.x) * step, a.w - VW);
  c.y = bound(c.y + ((options.motion ? y : me.y - VH / 2) - c.y) * step, a.h - VH);
  runtime.camX = Math.round(bound(c.x + (Math.random() - 0.5) * jitter * 2, a.w - VW));
  runtime.camY = Math.round(bound(c.y + (Math.random() - 0.5) * jitter * 2, a.h - VH));
}
function advanceMoment(dt) {
  runtime.affection = Math.max(0, (runtime.affection || 0) - dt);
  const m = runtime.moment;
  if (!m || runtime.dialogue || runtime.resting) return;
  if (!options.moments || (runtime.boss?.seen && !runtime.boss.dead) || runtime.over || (m.age += dt) > 2.6)
    runtime.moment = null;
}
function drawMoment() {
  const m = runtime.moment;
  if (!m || runtime.dialogue || runtime.resting || runtime.over) return;
  const fade = options.motion ? Math.min(1, m.age * 4, (2.6 - m.age) * 3) : 1;
  const cx = Math.floor(VW / 2),
    y = Math.round(17 - (1 - fade) * 10);
  ctx.save();
  ctx.globalAlpha = Math.max(0, fade);
  ctx.textAlign = 'center';
  ctx.font = 'bold 19px Georgia';
  const w = Math.max(144, Math.ceil(ctx.measureText(m.title).width / 2) + 34);
  ctx.fillStyle = '#091429ed';
  ctx.fillRect(cx - w, y, w * 2, 55);
  ctx.fillStyle = '#daa758';
  ctx.fillRect(cx - w, y, w * 2, 2);
  ctx.fillRect(cx - w, y + 54, w * 2, 1);
  for (const i of [-1, 1]) {
    const x = cx + i * w;
    ctx.fillStyle = '#225753';
    ctx.fillRect(x - 8, y + 17, 16, 22);
    ctx.fillStyle = '#ffcb79';
    ctx.fillRect(x - 6, y + 26, 12, 4);
    ctx.fillRect(x - 2, y + 22, 4, 12);
  }
  ctx.fillStyle = '#ffe6a8';
  ctx.fillText(m.title, cx, y + 24);
  ctx.fillStyle = '#afe4c8';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(m.caption, cx, y + 43);
  ctx.restore();
}
