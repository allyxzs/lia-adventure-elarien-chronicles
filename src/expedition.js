'use strict';
const seals = [
  'Linha de Nara',
  'Folha lunar',
  'Punção de Ciro',
  'Rosa dos ventos',
  'Vidro votivo',
  'Chave do cais',
  'Cravo naval',
  'Moeda de Zahir',
  'Pétala real',
  'Pena da serra',
];
const roomPoints = [
  [252, 280],
  [688, 267],
  [190, 285],
  [748, 265],
  [628, 346],
  [260, 308],
  [151, 333],
  [722, 266],
  [270, 215],
  [211, 350],
];
const fish = ['Lambari de Prata', 'Dourado do Espelho', 'Carpa da Lua'];
function records() {
  const areas = Object.keys(AREAS),
    extra = state.side;
  return [
    ['Locais visitados', areas.filter((k) => state.discovered.includes(k)).length, areas.length],
    ['Ecos', Object.keys(state.secrets).length, Object.keys(echoes).length],
    ['Selos das casas', seals.filter((_, i) => extra['sealRoom' + i]).length, seals.length],
    ['Pedidos', jobs.filter((_, i) => state.contracts[i] === 'feita').length, jobs.length],
    ['Guardiões', Object.keys(state.defeated).length, Object.keys(patterns).length],
    ['Circuitos', circuits.filter((_, i) => extra['trial' + i]).length, circuits.length],
    ['Pesca', fish.filter((_, i) => extra['fish' + i]).length, 3],
    ['Botica e acervo', ['brew', 'museum1', 'museum2', 'museum3'].filter((k) => extra[k]).length, 4],
    ['Trilhas de maré', ['lowBell', 'highBell', 'mirrorA', 'mirrorB'].filter((k) => extra[k]).length, 4],
    [
      'Encontros',
      [
        state.lariQuest === 'done',
        state.hasMap,
        extra.ferreiroDone,
        extra.lostEntregue,
        extra.mineiroDone,
      ].filter(Boolean).length,
      5,
    ],
    [
      'Baús',
      areas.reduce((n, k) => n + (runtime.flags[k]?.chests?.length || 0), 0),
      areas.reduce((n, k) => n + (AREAS[k].chests?.length || 0), 0),
    ],
    ['Rotas de ofício', fieldRoutes.filter(q=>fieldStage(q)===3).length,fieldRoutes.length],
    ['Campanha', Number(state.won), 1],
  ];
}
function completion() {
  const a = records();
  return Math.floor((100 * a.reduce((n, x) => n + x[1], 0)) / a.reduce((n, x) => n + x[2], 0));
}
function ledger() {
  panel('Expedição', true);
  el('h2', completion() + '% de Elarien');
  for (const [name, n, t] of records()) {
    let p = el('label', name + ' · ' + n + ' de ' + t);
    let meter = el('progress', '', p);
    meter.max = t;
    meter.value = n;
  }
  button('Consultar rotas de ofício',fieldLog);
  el('h3', 'A coleção da Curadora');
  el(
    'p',
    'Use Q no brilho dentro das casas. Procure a Curadora em Auralis a cada nova coleção de 3, 6 e 10 selos.',
  );
  for (const [i, k] of seals.entries())
    el('p', state.side['sealRoom' + i] ? '✓ ' + k : '◇ ' + AREAS['room' + i].name);
  el('h3', 'Da margem à botica');
  el('p', 'Pesque no píer oeste do Lago. Leve uma escama e um Orvalho a Lysera para preparar mel solar.');
  for (const [i, k] of fish.entries()) el('p', (state.side['fish' + i] ? '✓ ' : '◇ ') + k);
  el('h3', 'Guia de retorno');
  for (const [k, a] of Object.entries(AREAS))
    if (state.discovered.includes(k)) {
      const n = a.chests?.length || 0;
      el(
        'p',
        a.name +
          ' · ' +
          (a.room
            ? state.side['sealRoom' + k.slice(4)]
              ? 'Selo ✓'
              : 'Selo oculto'
            : a.expedition
              ? 'Trilha de maré'
              : state.secrets[k]
                ? 'Eco ✓'
                : 'Eco oculto') +
          (n ? ' · Baús ' + runtime.flags[k].chests.length + '/' + n : ''),
      );
    }
}
function museum() {
  panel('Museu de Auralis');
  const n = seals.filter((_, i) => state.side['sealRoom' + i]).length;
  el('h2', n + ' / 10 selos encontrados');
  for (const [i, t] of [3, 6, 10].entries()) {
    const k = 'museum' + (i + 1),
      prize = ['Gelo eterno', 'Bálsamo rosa', 'Lira da Aurora'][i];
    button(
      (state.side[k] ? '✓ ' : '') + t + ' selos • ' + prize,
      () => {
        if (n < t || state.side[k]) return;
        state.side[k] = true;
        grant(prize);
        state.points++;
        sfx.level();
        saveGame();
        museum();
      },
      page,
      n < t || state.side[k],
    );
  }
  button('Consultar a Curadora', () => {
    closePanel();
    npcDialogue(areaDef().npcs.find((n) => n.id === 'curadora'));
  });
  button('Ver coleção', ledger);
}
function brew() {
  const s = state.side;
  el('p', 'Escamas de prata · ' + (s.scales || 0) + '   Orvalho · ' + (state.inv.Orvalho || 0));
  button(
    'Preparar Mel solar • 1 escama + 1 Orvalho',
    () => {
      if (!s.scales || !state.inv.Orvalho) return;
      s.scales--;
      grant('Orvalho', -1);
      grant('Mel solar');
      s.brew = true;
      sfx.heal();
      saveGame();
      service(merchant);
    },
    page,
    !s.scales || !state.inv.Orvalho,
  );
}
function fishing() {
  sfx.water();
  panel('Pesca • Lago Espelhado');
  el(
    'p',
    'Recolha a linha quando a boia tocar a faixa listrada. Cada peixe solto deixa uma escama para Lysera.',
  );
  const channel = el('div', '', page, 'river'),
    float = el('span', '◆', channel);
  const speed = options.difficulty === 'historia' ? 1850 : 1250;
  const start = performance.now();
  const pos = (t) => 1 - Math.abs((((t - start) / speed) % 2) - 1);
  function frame(t) {
    if (!float.isConnected || tab !== 'Pesca • Lago Espelhado') return;
    float.style.left = 100 * pos(t) + '%';
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  const b = button('Recolher linha', () => {
    const n = pos(performance.now());
    b.disabled = true;
    float.remove();
    if (n >= 0.45 && n <= 0.74) {
      const i = fish.findIndex((_, j) => !state.side['fish' + j]);
      const id = i < 0 ? Math.floor(Math.random() * 3) : i;
      state.side['fish' + id] = true;
      state.side.scales = (state.side.scales || 0) + 1;
      el('h3', fish[id] + ' • +1 escama');
      sfx.coin();
      saveGame();
    } else el('p', 'A boia passou fora da faixa.');
    button('Lançar novamente', fishing).focus();
  });
  b.focus();
}
function localSecret() {
  if (!areaDef().room) return false;
  const i = Number(state.area.slice(4)),
    [x, y] = roomPoints[i];
  if (state.side['sealRoom' + i] || distance(state, { x, y }) > 172) return false;
  state.side['sealRoom' + i] = true;
  grant('Orvalho');
  sfx.coin();
  burst(x, y, '#ffe78b', 15);
  saveGame();
  toast(seals[i] + ' • +1 Orvalho • Museu de Auralis', 3500);
  return true;
}
function expeditionDecor() {
  if (areaDef().expedition) drawTide();
  const a = areaDef();
  if (a.room) {
    const i = Number(state.area.slice(4)),
      [x, y] = roomPoints[i];
    if (!state.side['sealRoom' + i]) {
      drawSprite(
        IMG['icons' + (40 + i)],
        x - runtime.camX,
        y - runtime.camY + Math.round(4 * Math.sin(runtime.time * 4)),
        41,
        41,
      );
      label('✦ Q', x - runtime.camX, y - runtime.camY - 44);
    }
  }
  if (state.area === 'lago') {
    drawSprite(IMG['m2-barrel'], 411 - runtime.camX, 1053 - runtime.camY, 59, 68);
    label('E • Pescar', 411 - runtime.camX, 971 - runtime.camY);
  }
}
const shore = {
  varzea: [
    { x: 704, y: 712, key: 'sluice', label: 'E • Comporta' },
    { x: 760, y: 1045, key: 'lowBell', label: 'Q • Mel' },
    { x: 1480, y: 395, key: 'highBell', label: 'Q • Coruja' },
  ],
  avesso: [
    { x: 688, y: 283, key: 'mirrorA', label: 'Q • Coruja' },
    { x: 889, y: 1010, key: 'mirrorB', label: 'Q • Mel' },
  ],
};
function tideTarget() {
  const s = state.side,
    a = shore[state.area];
  if (state.area === 'varzea')
    return s.lowBell && s.highBell
      ? areaDef().exits[1]
      : !s.highTide && !s.lowBell
        ? a[1]
        : s.highTide && !s.highBell
          ? a[2]
          : a[0];
  return !s.mirrorA ? a[0] : !s.mirrorB ? a[1] : state.defeated.bordador ? areaDef().exits[0] : runtime.boss;
}
function tideGoal() {
  const t = tideTarget();
  return t?.key === 'sluice'
    ? 'Inverta a maré na comporta central com E.'
    : t?.key
      ? 'Ative ' +
        t.label +
        ' • ' +
        (state.area === 'varzea' ? (state.side.highTide ? 'Cheia' : 'Vazante') : 'Reflexos do cais')
      : state.area === 'varzea'
        ? 'Atalho ao Vale aberto • Ilhas pelo Porto.'
        : state.defeated.bordador
          ? 'Mar livre • volte ao Porto.'
          : 'Bordador de Sal • saia da linha dos pontos!';
}
function useTide(animal) {
  const s = state.side,
    p = shore[state.area].find((p) => distance(p, state) < (animal ? 173 : 88));
  if (!p || animal === (p.key === 'sluice')) return false;
  if (!animal) s.highTide = !s.highTide;
  else {
    if (s[p.key]) {
      toast('Já está aceso.');
      return true;
    }
    if ((p.key === 'lowBell' && s.highTide) || (p.key === 'highBell' && !s.highTide)) {
      toast('Inverta a maré na comporta.');
      return true;
    }
    if ((p.key === 'lowBell' || p.key === 'mirrorB') !== (state.activeChar === 'lari')) {
      toast('Troque de companheiro • T');
      return true;
    }
    s[p.key] = true;
    grant('Mel solar');
    burst(p.x, p.y, '#ffc85c', 20);
    if (state.area === 'avesso' && s.mirrorA && s.mirrorB) sfx.boss();
  }
  sfx.torch();
  updateObjective();
  saveGame();
  return true;
}
function drawTide() {
  for (const p of shore[state.area]) {
    const x = p.x - runtime.camX,
      y = p.y - runtime.camY;
    const on = state.side[p.key];
    drawSprite(IMG[p.key === 'sluice' ? 'extra15' : on ? 'crystal-blue-on' : 'flantern-0'], x, y, 72, 86);
    label((on ? '✓ ' : '') + p.label, x, y - 89);
  }
  if (state.area === 'varzea' && state.side.highTide)
    for (let i = 0; i < 4; i++)
      drawSprite(
        IMG.land10,
        648 + 144 * i - runtime.camX,
        284 + Math.sin(i + runtime.time) * 6 - runtime.camY,
        112,
        94,
      );
  const e = runtime.boss;
  if (e?.type === 'bordador' && !e.dead && e.mode === 'preparo' && e.zones?.length) {
    ctx.save();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 5;
    ctx.setLineDash([14, 8]);
    for (let sign of e.kind === 'renda' ? [1, -1] : [1]) {
      const start = e.zones[0],
        x = start.x + 276 - runtime.camX,
        y = start.y + 168 - runtime.camY;
      ctx.beginPath();
      ctx.moveTo(x - sign * 276, y - 168);
      ctx.lineTo(x + sign * 276, y + 168);
      ctx.stroke();
    }
    ctx.restore();
  }
}
