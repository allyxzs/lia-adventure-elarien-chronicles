'use strict';
const seals = [
  ptBR.expedition_linha_de_nara,
  ptBR.expedition_folha_lunar,
  ptBR.expedition_puncao_de_ciro,
  ptBR.expedition_rosa_dos_ventos,
  ptBR.expedition_vidro_votivo,
  ptBR.expedition_chave_do_cais,
  ptBR.expedition_cravo_naval,
  ptBR.expedition_moeda_de_zahir,
  ptBR.expedition_petala_real,
  ptBR.expedition_pena_da_serra,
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
const fish = [ptBR.expedition_lambari_de_prata, ptBR.expedition_dourado_do_espelho, ptBR.expedition_carpa_da_lua];
function records() {
  const areas = Object.keys(AREAS),
    extra = state.side;
  return [
    [ptBR.expedition_locais_visitados, areas.filter((k) => state.discovered.includes(k)).length, areas.length],
    [ptBR.expedition_ecos, Object.keys(state.secrets).length, Object.keys(echoes).length],
    [ptBR.expedition_selos_das_casas, seals.filter((_, i) => extra['sealRoom' + i]).length, seals.length],
    [ptBR.expedition_pedidos, jobs.filter((_, i) => state.contracts[i] === 'feita').length, jobs.length],
    [ptBR.expedition_guardioes, Object.keys(state.defeated).length, Object.keys(patterns).length],
    [ptBR.expedition_circuitos, circuits.filter((_, i) => extra['trial' + i]).length, circuits.length],
    [ptBR.expedition_pesca, fish.filter((_, i) => extra['fish' + i]).length, 3],
    [ptBR.expedition_botica_e_acervo, ['brew', 'museum1', 'museum2', 'museum3'].filter((k) => extra[k]).length, 4],
    [ptBR.expedition_trilhas_de_mare, ['lowBell', 'highBell', 'mirrorA', 'mirrorB'].filter((k) => extra[k]).length, 4],
    [
      ptBR.expedition_encontros,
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
      ptBR.expedition_baus,
      areas.reduce((n, k) => n + (runtime.flags[k]?.chests?.length || 0), 0),
      areas.reduce((n, k) => n + (AREAS[k].chests?.length || 0), 0),
    ],
    [ptBR.expedition_rotas_de_oficio, fieldRoutes.filter(q=>fieldStage(q)===3).length,fieldRoutes.length],
    [ptBR.expedition_campanha, Number(state.won), 1],
  ];
}
function completion() {
  const a = records();
  return Math.floor((100 * a.reduce((n, x) => n + x[1], 0)) / a.reduce((n, x) => n + x[2], 0));
}
function ledger() {
  panel(ptBR.expedition_expedicao, true);
  el('h2', completion() + ptBR.expedition_de_elarien);
  for (const [name, n, t] of records()) {
    let p = el('label', name + ' · ' + n + ptBR.expedition_de + t);
    let meter = el('progress', '', p);
    meter.max = t;
    meter.value = n;
  }
  button(ptBR.expedition_consultar_rotas_de_oficio,fieldLog);
  el('h3', ptBR.expedition_a_colecao_da_curadora);
  el(
    'p',
    ptBR.expedition_use_q_no_brilho_dentro,
  );
  for (const [i, k] of seals.entries())
    el('p', state.side['sealRoom' + i] ? '✓ ' + k : '◇ ' + AREAS['room' + i].name);
  el('h3', ptBR.expedition_da_margem_a_botica);
  el('p', ptBR.expedition_pesque_no_pier_oeste_do);
  for (const [i, k] of fish.entries()) el('p', (state.side['fish' + i] ? '✓ ' : '◇ ') + k);
  el('h3', ptBR.expedition_guia_de_retorno);
  for (const [k, a] of Object.entries(AREAS))
    if (state.discovered.includes(k)) {
      const n = a.chests?.length || 0;
      el(
        'p',
        a.name +
          ' · ' +
          (a.room
            ? state.side['sealRoom' + k.slice(4)]
              ? ptBR.expedition_selo
              : ptBR.expedition_selo_oculto
            : a.expedition
              ? ptBR.expedition_trilha_de_mare
              : state.secrets[k]
                ? ptBR.expedition_eco
                : ptBR.expedition_eco_oculto) +
          (n ? ptBR.expedition_baus_2 + runtime.flags[k].chests.length + '/' + n : ''),
      );
    }
}
function museum() {
  panel(ptBR.expedition_museu_de_auralis);
  const n = seals.filter((_, i) => state.side['sealRoom' + i]).length;
  el('h2', n + ptBR.expedition_selos_encontrados);
  for (const [i, t] of [3, 6, 10].entries()) {
    const k = 'museum' + (i + 1),
      prize = [ptBR.expedition_gelo_eterno, ptBR.expedition_balsamo_rosa, ptBR.expedition_lira_da_aurora][i];
    button(
      (state.side[k] ? '✓ ' : '') + t + ptBR.expedition_selos + prize,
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
  button(ptBR.expedition_consultar_a_curadora, () => {
    closePanel();
    npcDialogue(areaDef().npcs.find((n) => n.id === 'curadora'));
  });
  button(ptBR.expedition_ver_colecao, ledger);
}
function brew() {
  const s = state.side;
  el('p', ptBR.expedition_escamas_de_prata + (s.scales || 0) + ptBR.expedition_orvalho + (state.inv.Orvalho || 0));
  button(
    ptBR.expedition_preparar_mel_solar_escama_orvalho,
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
  panel(ptBR.expedition_pesca_lago_espelhado);
  el(
    'p',
    ptBR.expedition_recolha_a_linha_quando_a,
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
  const b = button(ptBR.expedition_recolher_linha, () => {
    const n = pos(performance.now());
    b.disabled = true;
    float.remove();
    if (n >= 0.45 && n <= 0.74) {
      const i = fish.findIndex((_, j) => !state.side['fish' + j]);
      const id = i < 0 ? Math.floor(Math.random() * 3) : i;
      state.side['fish' + id] = true;
      state.side.scales = (state.side.scales || 0) + 1;
      el('h3', fish[id] + ptBR.expedition_escama);
      sfx.coin();
      saveGame();
    } else el('p', ptBR.expedition_a_boia_passou_fora_da);
    button(ptBR.expedition_lancar_novamente, fishing).focus();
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
  toast(seals[i] + ptBR.expedition_orvalho_museu_de_auralis, 3500);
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
    label(ptBR.expedition_e_pescar, 411 - runtime.camX, 971 - runtime.camY);
  }
}
const shore = {
  varzea: [
    { x: 704, y: 712, key: 'sluice', label: ptBR.expedition_e_comporta },
    { x: 760, y: 1045, key: 'lowBell', label: ptBR.expedition_q_mel },
    { x: 1480, y: 395, key: 'highBell', label: ptBR.expedition_q_coruja },
  ],
  avesso: [
    { x: 688, y: 283, key: 'mirrorA', label: ptBR.expedition_q_coruja },
    { x: 889, y: 1010, key: 'mirrorB', label: ptBR.expedition_q_mel },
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
    ? ptBR.expedition_inverta_a_mare_na_comporta
    : t?.key
      ? ptBR.expedition_ative +
        t.label +
        ' • ' +
        (state.area === 'varzea' ? (state.side.highTide ? ptBR.expedition_cheia : ptBR.expedition_vazante) : ptBR.expedition_reflexos_do_cais)
      : state.area === 'varzea'
        ? ptBR.expedition_atalho_ao_vale_aberto_ilhas
        : state.defeated.bordador
          ? ptBR.expedition_mar_livre_volte_ao_porto
          : ptBR.expedition_bordador_de_sal_saia_da;
}
function useTide(animal) {
  const s = state.side,
    p = shore[state.area].find((p) => distance(p, state) < (animal ? 173 : 88));
  if (!p || animal === (p.key === 'sluice')) return false;
  if (!animal) s.highTide = !s.highTide;
  else {
    if (s[p.key]) {
      toast(ptBR.expedition_ja_esta_aceso);
      return true;
    }
    if ((p.key === 'lowBell' && s.highTide) || (p.key === 'highBell' && !s.highTide)) {
      toast(ptBR.expedition_inverta_a_mare_na_comporta_2);
      return true;
    }
    if ((p.key === 'lowBell' || p.key === 'mirrorB') !== (state.activeChar === 'lari')) {
      toast(ptBR.expedition_troque_de_companheiro_t);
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
