'use strict';
// Memórias de combate do pós-jogo. Não reutilizam as recompensas da campanha.
const circuits = [
  ['Julgamento do rio', 'ilha', ['glassfrog', 'misteel', 'tideboss'], 7],
  ['Fornalha de vidro', 'mina', ['crystalbeetle', 'fraggolem', 'quartzboss'], 15],
  ['Coroa dos ventos', 'observatorio', ['stormcrow', 'heightserpent', 'griffinboss'], 23],
  ['Última vigília', 'noctel', ['spectre', 'empress', 'vael'], 31],
];
function arenaMenu() {
  panel('Arenas • Guilda de Auralis');
  el(
    'p',
    'Três ondas sem fogueira. Nenhuma morte nestas memórias conta para os pedidos. A primeira vitória concede o equipamento lendário indicado. Depois, tente superar seu tempo.',
  );
  for (let [i, [name, k, waves, prize]] of circuits.entries()) {
    const row = el('article', '');
    el('h3', name + ' • ' + AREAS[k].name, row);
    el('p', waves.map((a) => ENEMY_DEFS[a].name).join(' → ') + ' • ' + gear[prize], row);
    if (state.side['trial' + i]) el('p', 'Recorde • ' + state.side['trial' + i] + ' s', row);
    button(
      'Entrar',
      () => {
        closePanel();
        saveGame();
        runtime.arena = { i, wave: 0, start: state.playSeconds };
        enterArea(k);
        nextWave();
      },
      row,
    );
  }
}
function nextWave() {
  const a = runtime.arena;
  runtime.bullets = [];
  runtime.enemies = [];
  runtime.boss = null;
  if (a.wave === 3) {
    const t = Math.ceil(state.playSeconds - a.start),
      key = 'trial' + a.i;
    if (!state.side[key]) grant(gear[circuits[a.i][3]]);
    state.side[key] = Math.min(t, state.side[key] || Infinity);
    finishTrial();
    toast('Circuito vencido em ' + t + ' s!');
    return;
  }
  const type = circuits[a.i][2][a.wave++],
    d = ENEMY_DEFS[type];
  for (let i = 0; i < (patterns[type] ? 1 : 3); i++) {
    let e = {
      ...d,
      type,
      ...safePoint(state.x + 185 + i * 55, state.y + (i - 1) * 83, { l: 28, r: 28, t: 28, bo: 28 }),
      phase: i,
      hitT: 0,
      atkCd: 0,
      stun: 0,
      atkT: 0,
      hurtT: 0,
      dir8: 's',
      face: 'left',
    };
    runtime.enemies.push(e);
    if (patterns[type]) runtime.boss = e;
  }
  placeActors();
  for (const e of runtime.enemies) {
    e.maxHp = e.hp = Math.round(e.hp * 1.55);
    e.dmg = Math.round(e.dmg * 1.22);
  }
  updateObjective();
}
function finishTrial() {
  runtime.arena = null;
  runtime.over = false;
  state.hp = state.maxHp;
  state.energy = state.maxEnergy;
  $('end-screen').classList.add('hidden');
  enterArea('room3');
}
