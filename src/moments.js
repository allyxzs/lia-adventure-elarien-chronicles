'use strict';
// Um canteiro nasce em cada acampamento. Só a visita à Yume encerra o pedido.
const camps = {
  campos: {
    name: ptBR.moments_campos_de_elarien,
    way: ptBR.moments_junto_a_cerejeira,
    token: ptBR.moments_la,
    note: ptBR.moments_lari_vira_o_bolso_do,
    choices: [ptBR.moments_cobrir_com_cinza_quente, ptBR.moments_fazer_um_ninho_de_la, ptBR.moments_jogar_ao_vento],
    answer: 1,
    retry: ptBR.moments_a_casca_e_fina_demais,
    ending: ptBR.moments_mel_deixou_um_fiapo_de,
  },
  forest: {
    name: ptBR.moments_floresta_sussurrante,
    way: ptBR.moments_na_clareira_a_leste,
    token: 'Orvalho',
    note: ptBR.moments_a_terra_esta_seca_no,
    choices: [ptBR.moments_sacudir_a_folha_sobre_a, ptBR.moments_buscar_agua_no_riacho, ptBR.moments_aquecer_a_raiz],
    answer: 0,
    retry: ptBR.moments_lia_sente_uma_gota_fria,
    ending: ptBR.moments_a_coruja_agora_dorme_neste,
  },
  lago: {
    name: ptBR.moments_lago_espelhado,
    way: ptBR.moments_na_margem_oeste,
    token: ptBR.moments_luz,
    note: ptBR.moments_uma_petala_so_abre_quando,
    choices: [ptBR.moments_plantar_perto_das_ondas, ptBR.moments_cobrir_a_agua_de_folhas, ptBR.moments_plantar_ao_lado_da_poca],
    answer: 2,
    retry: ptBR.moments_mesmo_de_dia_o_ceu,
    ending: ptBR.moments_dois_ceus_uma_flor_lari,
  },
};
const planted = (k) => state.side['garden_' + k] === true;
const gardenCount = () => Object.keys(camps).filter(planted).length;
function gardenJournal() {
  panel(ptBR.moments_um_jardim_de_bolso, true);
  el('h3', ptBR.moments_as_sementes_de_yume + gardenCount() + '/3');
  el(
    'p',
    state.side.gardenDone
      ? ptBR.moments_a_janela_de_yume_voltou
      : !state.lariMet
        ? ptBR.moments_conheca_lari_nos_campos_para
        : gardenCount() === 3
          ? ptBR.moments_volte_a_vila_e_conte
          : ptBR.moments_descanse_nas_tres_fogueiras_antes,
  );
  for (const [k, site] of Object.entries(camps)) {
    const card = el('article', '');
    el('h4', (planted(k) ? '✓ ' : '◇ ') + site.name, card);
    el('p', planted(k) ? site.ending : ptBR.moments_fogueira + site.way + '.', card);
    if (
      k === state.area &&
      state.lariMet &&
      !planted(k) &&
      !runtime.arena &&
      distance(state, areaDef().campfire) < 75
    )
      button(ptBR.moments_examinar_semente, () => gardenPage(k), card);
  }
  el('p', ptBR.moments_recompensa_de_yume_ponto_de);
  button(ptBR.moments_voltar_ao_diario, journal);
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
  panel(ptBR.moments_um_jardim_de_bolso);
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
      moment(ptBR.moments_semente_de + site.token, ptBR.moments_um_jardim_de_bolso_2 + gardenCount() + '/3');
      openDialogue([
        {
          name: k === 'forest' ? 'Lia' : 'Lari',
          img: k === 'forest' ? 'lia-expr-happy' : 'lari-expr-happy',
          text: site.ending + (gardenCount() === 3 ? ptBR.moments_vamos_contar_a_yume : ''),
        },
      ]);
      saveGame();
    }),
  );
  button(ptBR.moments_escolher_depois, closePanel);
}
function gardenReward(npc) {
  if (npc.id !== 'yume' || !state.lariMet || gardenCount() !== 3 || state.side.gardenDone) return false;
  state.side.gardenDone = true;
  state.points++;
  grant('Poção de cura', 2);
  moment(ptBR.moments_um_jardim_de_bolso, ptBR.moments_talento_pocoes);
  openDialogue([
    {
      name: 'Yume',
      img: 'yume-expr-happy',
      text: ptBR.moments_voces_levaram_o_jardim_daqui,
    },
    {
      name: 'Lari',
      img: 'lari-expr-happy',
      text: ptBR.moments_na_volta_mel_parava_em,
    },
    {
      name: 'Yume',
      img: 'yume-expr-happy',
      text: ptBR.moments_entao_levem_estas_pocoes_e,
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
    return toast(ptBR.moments_afaste_se_dos_inimigos_para);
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
  const message = partners310[state.activeChar]?.bond || (mel
    ? ptBR.moments_mel_encostou_o_focinho_na
    : ptBR.moments_a_coruja_fechou_os_olhos);
  toast(message + (gain > 0 ? '  +' + Math.ceil(gain) + ptBR.moments_de_energia : ''), 2100);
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
