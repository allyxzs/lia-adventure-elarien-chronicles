'use strict';

function fieldStage(route) {
  const stage = state.side['oficio_' + route.id];
  return [1, 2, 3].includes(stage) ? stage : 0;
}
function fieldOwner(route) {
  return AREAS[route.origin.area].npcs.find((n) => n.id === route.owner);
}
function fieldStep(route) {
  const step = fieldStage(route);
  if (step === 2) return fieldOwner(route);
  return step === 1 ? route.target : route.origin;
}
function fieldLog() {
  panel(ptBR.field_rotas_de_oficio, true);
  el(
    'p',
    ptBR.field_procure_as_marcas_de_cobre,
  );
  for (const q of fieldRoutes) {
    const s = fieldStage(q),
      site = fieldStep(q),
      a = s === 1 ? q.target.area : q.origin.area;
    const box = el('article', '');
    el('h3', (s === 3 ? '✓ ' : s ? '◆ ' : '◇ ') + q.title, box);
    el('p', s >= 2 ? q.end : q.note, box);
    if (s < 3) {
      const place = AREAS[a];
      const where =
        (site.y < place.h * 0.38 ? 'norte' : site.y > place.h * 0.62 ? 'sul' : 'centro') +
        (site.x < place.w * 0.41 ? ptBR.field_a_oeste : site.x > place.w * 0.59 ? ptBR.field_a_leste : '');
      el('p', s + 1 + '/3 • ' + place.name + ' • ' + where + ' • ' + (site.title || site.name), box);
      if (s === 1) el('small', q.clue, box);
    }
    el('p', q.rewards.join(' + ') + (q.shortcut ? ptBR.field_atalho_entre_as_paradas : ''), box);
  }
}

function fieldFinish(q, stage) {
  if (fieldStage(q) !== stage - 1) return;
  state.side['oficio_' + q.id] = stage;
  if (stage === 3) {
    for (const item of q.rewards) grant(item);
    gainXp(60);
    sfx.level();
  } else sfx.torch();
  saveGame();
  updateHUD();
}
function fieldReport(n) {
  const q = fieldRoutes.find((r) => fieldStage(r) === 2 && r.owner === n.id);
  if (!q) return false;
  fieldFinish(q, 3);
  panel(q.title);
  el('h2', n.name + ptBR.field_entrega_concluida);
  el('p', q.end);
  el('p', q.rewards.join(' + ') + (q.shortcut ? ptBR.field_volte_ao_primeiro_objeto_para : ''));
  button(ptBR.field_conversar, () => {
    closePanel();
    plotTalk(n);
  });
  button(ptBR.field_continuar, closePanel);
  return true;
}
function fieldSurvey(q) {
  const stage = fieldStage(q);
  panel(q.title);
  if (stage === 3) {
    const to = state.area === q.origin.area ? q.target : q.origin;
    el('p', ptBR.field_travessia + AREAS[to.area].name);
    const unsafe = runtime.enemies.some((e) => !e.dead && distance(e, state) < 280);
    button(
      unsafe ? ptBR.field_afaste_os_inimigos_primeiro : ptBR.field_usar_atalho,
      () => {
        if (!state.discovered.includes(to.area)) return;
        closePanel();
        enterArea(to.area, { x: to.x, y: to.y + 18 });
      },
      page,
      unsafe || !state.discovered.includes(to.area),
    );
    return;
  }
  if (stage === 0) {
    el('p', q.note);
    el('h3', q.target.title + ' • ' + AREAS[q.target.area].name);
    button(ptBR.field_seguir_pista, () => {
      fieldFinish(q, 1);
      closePanel();
      toast(ptBR.field_pista_anotada_em_diario_rotas);
    });
    return;
  }
  if (stage !== 1) return;
  el('h2', q.target.title);
  const view = el('canvas', '');
  view.width = 240;
  view.height = 86;
  view.style.width = 'min(100%,240px)';
  const art = view.getContext('2d');
  art.imageSmoothingEnabled = false;
  function icon(key, x) {
    const sprite = IMG[key],
      r = Math.min(72 / sprite.height, 72 / sprite.width);
    art.drawImage(
      sprite,
      Math.round(x - (sprite.width * r) / 2),
      Math.round(80 - sprite.height * r),
      Math.round(sprite.width * r),
      Math.round(sprite.height * r),
    );
  }
  icon(q.target.img, 120);
  el('p', q.clue);
  if (
    (q.hero && q.hero !== state.activeChar) ||
    (q.perched != null && q.perched !== (runtime.owlMode === 'head'))
  ) {
    el('p', ptBR.field_volte_ao_mapa_para_ajustar);
    button(ptBR.field_voltar, closePanel);
    return;
  }
  function solved() {
    fieldFinish(q, 2);
    panel(q.title);
    el('p', q.end);
    el('h3', ptBR.field_procure + fieldOwner(q).name + ' • ' + AREAS[q.origin.area].name);
    button(ptBR.field_voltar, closePanel);
  }
  const status = el('h3', ''),
    controls = el('div', '');
  if (q.puzzle) {
    const drums = q.puzzle === 'drums',
      names = drums ? [ptBR.field_lua, ptBR.field_estrela, ptBR.field_sol] : [ptBR.field_apagada, ptBR.field_acesa];
    const board = [0, 0, 0];
    function draw() {
      art.clearRect(0, 0, 240, 86);
      for (let j = 0; j < 3; j++) {
        const k = board[j];
        icon(
          drums
            ? ['crystal-blue-on', 'crystal-green-on', 'crystal-amber-on'][k]
            : 'crystal-amber-' + (k ? 'on' : 'off'),
          40 + j * 80,
        );
      }
      status.textContent = board.map((i) => names[i]).join(' • ');
      if (board.join('') === (drums ? '222' : '101')) solved();
    }
    for (const [i, label] of [ptBR.field_esquerda, ptBR.field_centro, ptBR.field_direita].entries())
      button(
        label,
        () => {
          const linked = (i + 1) % 3;
          board[i] = (board[i] + 1) % names.length;
          board[linked] = (board[linked] + 1) % names.length;
          sfx.water();
          draw();
        },
        controls,
      );
    el('p', ptBR.field_a_vizinha_e_a_proxima);
    button(ptBR.field_recomecar, () => {
      board.fill(0);
      draw();
    });
    draw();
    return;
  }
  let progress = 0;
  for (const [i, label] of q.steps.entries()) {
    button(
      label,
      () => {
        if (q.solution[progress] !== i) {
          progress = 0;
          status.textContent = ptBR.field_a_criatura_recuou_tente_de;
          return;
        }
        sfx.water();
        progress++;
        if (progress === q.solution.length) solved();
        else status.textContent = ptBR.field_acertou + progress + ' / ' + q.solution.length;
      },
      controls,
    );
  }
}

function fieldMarker() {
  if (runtime.arena) return;
  for (const q of fieldRoutes) {
    const s = fieldStage(q),
      here = state.area;
    if (s === 2 || (s === 3 && !q.shortcut)) continue;
    const p =
      here === q.origin.area && s !== 1 ? q.origin : here === q.target.area && s > 0 ? q.target : null;
    if (p) return { q, p, s };
  }
}

function queueField(fila) {
  const marker = fieldMarker();
  if (!marker) return;
  const { p, s } = marker,
    x = p.x - runtime.camX,
    y = p.y - runtime.camY;
  if (x < -55 || x > VW + 55 || y < 0 || y > VH + 110) return;
  const frame = IMG[s === 3 ? 'land2' : p.img];
  const float = s === 1 && ['beasts2', 'beasts5'].includes(p.img) ? Math.sin(runtime.time * 4) * 6 + 9 : 0;
  groundShadow(x, y, 21, 4, 0.25);
  fila.push({
    k: p.y,
    f: () => {
      const h = Math.min(74, (80 * frame.height) / frame.width);
      drawSprite(frame, x, y - float, (frame.width * h) / frame.height, h);
      const near = distance(state, p) < 85;
      label(
        near ? 'E • ' + (s === 3 ? ptBR.field_atalho : p.title) : s === 3 ? '↔' : '◆',
        x,
        y - h - 19 - float,
        '#ffcc86',
      );
    },
  });
}
