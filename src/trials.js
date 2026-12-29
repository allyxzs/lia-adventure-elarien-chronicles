'use strict';
// Memórias de combate do pós-jogo. Não reutilizam as recompensas da campanha.
const circuits = [
  [ptBR.trials_julgamento_do_rio, 'ilha', ['glassfrog', 'misteel', 'tideboss'], 7],
  [ptBR.trials_fornalha_de_vidro, 'mina', ['crystalbeetle', 'fraggolem', 'quartzboss'], 15],
  [ptBR.trials_coroa_dos_ventos, 'observatorio', ['stormcrow', 'heightserpent', 'griffinboss'], 23],
  [ptBR.trials_ultima_vigilia, 'noctel', ['spectre', 'empress', 'vael'], 31],
];
function arenaMenu() {
  panel(ptBR.trials_arenas_guilda_de_auralis);
  el(
    'p',
    ptBR.trials_tres_ondas_sem_fogueira_nenhuma,
  );
  for (let [i, [name, k, waves, prize]] of circuits.entries()) {
    const row = el('article', '');
    el('h3', name + ' • ' + AREAS[k].name, row);
    el('p', waves.map((a) => ENEMY_DEFS[a].name).join(' → ') + ' • ' + gear[prize], row);
    if (state.side['trial' + i]) el('p', ptBR.trials_recorde + state.side['trial' + i] + ' s', row);
    button(
      ptBR.trials_entrar,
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
    toast(ptBR.trials_circuito_vencido_em + t + ' s!');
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
