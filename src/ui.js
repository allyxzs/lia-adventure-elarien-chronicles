'use strict';
const modal = $('panel'),
  page = $('page'),
  controls = $('tabs');
let tab = '',
  remap = '',
  category = '',
  sortMode = false,
  merchant = null;
function el(tag, text, parent = page, cl = '') {
  let e = document.createElement(tag);
  e.textContent = text;
  e.className = cl;
  parent.append(e);
  return e;
}
function button(label, action, parent = page, disabled = false) {
  const b = el('button', label, parent);
  b.type = 'button';
  b.disabled = disabled;
  b.onclick = action;
  return b;
}
function closePanel() {
  if (tab === 'Créditos') {
    state.side.credits = false;
    saveGame();
  }
  remap = tab = '';
  modal.classList.add('hidden');
  runtime.paused = false;
  resetKeys();
  updateHUD();
  updateObjective();
  mix();
}
function panel(title, menu = false) {
  const y = title === tab ? page.scrollTop : 0;
  remap = '';
  tab = title;
  page.className = '';
  modal.dataset.section = title;
  resetKeys();
  runtime.paused = runtime.started;
  mix();
  modal.classList.remove('hidden');
  controls.replaceChildren();
  page.replaceChildren();
  $('panel-name').textContent = title;
  if (menu)
    for (let [name, f] of Object.entries({
      Jornada: pause,
      Mochila: inventory,
      Diário: journal,
      Mapa: worldMap,
      Talentos: skills,
      Bestiário: bestiary,
      Ajustes: settings,
    })) {
      const b = button(name, f, controls);
      b.classList.toggle('on', title === name);
    }
  requestAnimationFrame(() => (page.scrollTop = y));
}
function pause() {
  if (runtime.arena) {
    panel(ptBR.ui_arena);
    button(ptBR.ui_retomar, closePanel);button(ptBR.ui_grupo,groupMenu);button(ptBR.ui_modo_foto,photoMenu);
    button(ptBR.ui_abandonar_o_circuito, () => {
      closePanel();
      finishTrial();
    });
    return;
  }
  panel(ptBR.ui_jornada, true);
  button(ptBR.ui_grupo,groupMenu);button(ptBR.ui_modo_foto,photoMenu);
  const ribbon = el('div', '', page, 'journey-banner');
  if(state.lariMet){
    ribbon.classList.add('six');
    for(const id of Object.keys(party)){
      const c=el('canvas','',ribbon,id===state.activeChar?'current':'');
      c.width=c.height=64;c.title=party[id][0];
      c.style.borderColor=ensemble308.accent(id);
      c.getContext('2d').drawImage(ensemble308.portrait(id,id===state.activeChar?'happy':'neutral'),0,0);
    }
  }else for(const who of ['lia-expr-happy','owl']) {
    const portrait=IMG[who];
    if (portrait) ribbon.append(crop(portrait,0,0,portrait.width,portrait.height));
  }
  el('h2', areaDef().name);
  el('p', goal());
  el(
    'p',
    ptBR.ui_arquivo +
      slot +
      ' • ' +
      Math.floor(state.playSeconds / 60) +
      ptBR.ui_min +
      state.coins +
      ptBR.ui_moedas +
      weatherLabel(),
  );
  button(ptBR.ui_expedicao + completion() + '%', ledger);
  const ally=state.activeChar==='lia'?ptBR.ui_a_coruja:partners310[state.activeChar].name;
  const recovery=Math.max(0,Math.ceil((state.side.bondReady||0)-state.playSeconds));
  const danger=runtime.enemies.some(e=>!e.dead&&distance(state,e)<275);
  button(danger?ptBR.ui_carinho_afaste_se_dos_inimigos:ptBR.ui_acariciar+ally+(recovery?ptBR.ui_energia_em+recovery+' s':''),bondAction,page,danger||runtime.affection>0);
  if(travelers[state.activeChar])button(ptBR.partner_track+ally,guide310);
  button(ptBR.ui_salvar_agora, () => {
    el('p', saveGame() ? ptBR.ui_jornada_gravada : ptBR.ui_armazenamento_indisponivel_exporte_o_arquivo);
  });
  button(ptBR.ui_exportar_json, exportSave);
  button(ptBR.ui_retomar, closePanel);
  button(ptBR.ui_voltar_a_entrada, () => {
    closePanel();
    enterArea(state.area);
  });
  button(ptBR.ui_titulo, () => {
    if (saveGame() || confirm(ptBR.ui_falha_ao_salvar_sair_mesmo)) {
      closePanel();
      showTitle();
    }
  });
  if (state.won) {
    button(ptBR.ui_arenas, arenaMenu);
    button(ptBR.ui_rever_creditos, credits);
    button(ptBR.ui_novo_jogo + (state.cycle + 1), () => slotsMenu('plus'));
  }
}
function slotsMenu(mode = 'load') {
  warmTerrain();
  panel(mode === 'new' ? ptBR.ui_nova_jornada : mode === 'plus' ? ptBR.ui_novo_jogo_2 : ptBR.ui_arquivos);
  if (mode === 'new') difficultyButtons();
  if (mode === 'plus')
    el(
      'p',
      ptBR.ui_os_niveis_talentos_e_equipamentos,
    );
  for (let n = 1; n <= 3; n++) {
    const d = readSave(n),
      p = d?.state,
      back = recovered;
    page.className = 'folios';
    let row = el('article', '', page, 'folio');
    const stamp = p ? party[p.activeChar]?ensemble308.portrait(p.activeChar,'neutral',outfit310(p.activeChar,p)):IMG[p.activeChar+ptBR.ui_face]||IMG[p.activeChar === 'lari' ? 'lari-expr-smile' : 'lia-expr-normal'] : IMG['flora' + [0,2,6][n - 1]];
    if (stamp) row.append(crop(stamp, 0, 0, stamp.width, stamp.height));
    el('h3', ptBR.ui_arquivo + n + (back ? ptBR.ui_copia_recuperada : ''), row);
    el(
      'p',
      p
        ? AREAS[p.area].name +
            ptBR.ui_nv +
            p.level +
            ' • ' +
            Math.floor(p.playSeconds / 60) +
            ptBR.ui_min_2 +
            (p.won ? ptBR.ui_epilogo : '')
        : ptBR.ui_espaco_livre,
      row,
    );
    button(
      mode === 'load' ? ptBR.ui_continuar : ptBR.ui_comecar,
      () => {
        if (p && mode !== 'load' && !confirm(ptBR.ui_substituir_o_arquivo + n + '?')) return;
        const carry = mode === 'plus' ? state : null;
        closePanel();
        slot = n;
        startGame(mode === 'load', carry);
      },
      row,
      (mode === 'load' && !p) || (mode === 'plus' && slot === n),
    );
    if (!runtime.started) {
      if (p)
        button(
          ptBR.ui_exportar,
          () => {
            slot = n;
            exportSave();
          },
          row,
        );
      button(
        ptBR.ui_importar,
        () => {
          let f = document.createElement('input');
          f.type = 'file';
          f.accept = '.json';
          f.onchange = async () => {
            try {
              if (f.files[0].size > 1500000) throw Error();
              const raw = await f.files[0].text();
              validateSave(raw);
              if (p && !confirm(ptBR.ui_substituir_o_arquivo + n + '?')) return;
              slot = n;
              commitSave(raw);
              slotsMenu();
            } catch {
              el('p', ptBR.ui_importacao_recusada_confira_o_json, row);
            }
          };
          f.click();
        },
        row,
      );
    }
  }
}
function inventory() {
  panel(ptBR.ui_mochila, true);
  el('p', state.coins + ptBR.ui_moedas + effects.map((k, i) => k + ' ' + stats()[i]).join('  ·  '));
  const search=el('input','',page,'lookup');
  search.type='search';search.placeholder=ptBR.ui_buscar_na_mochila;
  search.setAttribute('aria-label',ptBR.ui_buscar_na_mochila_2);
  const fold=s=>s.normalize(ptBR.ui_nfd).replace(/[\u0300-\u036f]/g,'').toLowerCase();
  let list = Object.keys(ITEMS).filter((k) => state.inv[k] > 0);
  if (sortMode) list.sort((a, b) => a.localeCompare(b, ptBR.ui_pt_br));
  if (!list.some((k) => ITEMS[k].category === category)) category = '';
  for (let c of new Set(['', ...list.map((k) => ITEMS[k].category)]))
    button(c || ptBR.ui_tudo, () => {
      category = c;
      inventory();
    }).classList.toggle('on', c === category);
  button(sortMode ? ptBR.ui_por_tipo : 'A–Z', () => {
    sortMode = !sortMode;
    inventory();
  });
  const count=el('small','');
  const grid = el('div', '', page, 'grid');
  search.oninput=()=>{
    let visible=0;
    for(const card of grid.children){
      card.hidden=!fold(card.textContent).includes(fold(search.value.trim()));
      if(!card.hidden)visible++;
    }
    count.textContent=visible?visible+(visible===1?ptBR.ui_item:ptBR.ui_itens):ptBR.ui_nenhum_item_encontrado;
  };
  for (const k of list) {
    const d = ITEMS[k],
      cat = d.category;
    if (category && cat !== category) continue;
    const card = itemCard(k, grid);
    if (d.effect) {
      const active = state.equip[cat] === k;
      const change=d.power+(state.upgrades[k]||0)-bonus(cat);
      if (!active) el('small',(state.equip[cat]||ptBR.ui_sem_equipamento)+'  →  '+(change>=0?'+':'')+change+' '+d.effect,card,change>0?'better':'');
      else el('small',ptBR.ui_em_uso,card,'better');
      if (runtime.newGear?.has(k)){
        card.querySelector('h4').prepend(ptBR.ui_novo);
        runtime.newGear.delete(k);
      }
      button(
        active ? ptBR.ui_retirar : ptBR.ui_equipar,
        () => {
          if (active) delete state.equip[cat];
          else state.equip[cat] = k;
          saveGame();
          inventory();
        },
        card,
      );
    } else if (cat === 'Consumo')
      button(
        ptBR.ui_usar,
        () => {
          consume(k);
          inventory();
        },
        card,
      );
  }
  search.oninput();
}
function itemCard(k, grid) {
  const d = ITEMS[k],
    box = el('article', '', grid);
  box.append(atelier305.icon(k,d));
  el('h4', k + (state.inv[k] ? ' ×' + state.inv[k] : ''), box);
  el('p', d.desc || d.rarity + ' • ' + d.effect + ' +' + (d.power + (state.upgrades[k] || 0)), box);
  return box;
}
function service(n) {
  merchant = n;
  if (n.service === 'archive') {
    state.side.solar = true;
    return speak(
      n,
      ptBR.ui_noctel_era_o_jardim_do,
    );
  }
  if (n.service === 'bless') {
    runtime.hitCd = 12;
    return speak(n, ptBR.ui_leve_esta_protecao_de_vidro);
  }
  panel(n.name + ' • ' + state.coins + ptBR.ui_moedas_2);
  if (n.service === 'inn') {
    el('p', ptBR.ui_um_quarto_quentinho_para_as);
    button(
      ptBR.ui_dormir_ate_de_manha_moedas,
      () => {
        money(-8);
        state.playSeconds += 480 - (state.playSeconds % 480);
        state.hp = state.maxHp;
        state.energy = state.maxEnergy;
        saveGame();
        closePanel();
      },
      page,
      state.coins < 8,
    );
    return;
  }
  if (n.id === 'room3' && state.won) button(ptBR.ui_arenas_da_guilda, arenaMenu);
  if (n.service === 'potions') page.append(crop(IMG.emotion2, 0, 0, 115, 115));
  if (n.service === 'potions')
    el(
      'p',
      ptBR.ui_lysera_a_nevoa_anda_entrando,
    );
  if (n.service === 'potions') brew();
  const forge = n.service === 'forge',
    stock = Object.keys(ITEMS).filter((k) => {
      const d = ITEMS[k];
      return forge
        ? d.effect && state.inv[k]
        : n.service === 'potions'
          ? d.category === 'Consumo'
          : d.effect && d.tier < 7;
    });
  if (forge) el('p', ptBR.ui_aprimore_cada_modelo_ate_tres);
  const grid = el('div', '', page, 'grid');
  for (const k of stock) {
    const d = ITEMS[k],
      card = itemCard(k, grid),
      lv = state.upgrades[k] || 0,
      price = forge ? 40 * (lv + 1) : d.price;
    button(
      (forge ? ptBR.ui_reforcar : ptBR.ui_comprar) + price,
      () => {
        if (state.coins < price) return;
        if (forge) state.upgrades[k] = lv + 1;
        else grant(k);
        money(-price);
        saveGame();
        sfx.coin();
        service(n);
      },
      card,
      price > state.coins || (forge && lv >= 3),
    );
    const qty = state.inv[k] || 0,
      sell = Math.floor(d.price * 0.32);
    if (!forge && qty > (state.equip[d.category] === k ? 1 : 0))
      button(
        ptBR.ui_vender + sell,
        () => {
          grant(k, -1);
          money(sell);
          saveGame();
          service(n);
        },
        card,
      );
  }
}
function skills() {
  panel(ptBR.ui_talentos, true);
  el('h3', state.points + ptBR.ui_pontos_um_por_nivel_e);
  el(
    'p',
    ptBR.ui_convergencia_acerte_quatro_golpes_depois,
  );
  const grid = el('div', '', page, 'grid');
  for (let [i, [id, [name, effect, need]]] of Object.entries(SKILLS).entries()) {
    if (i === 0) el('h3', ptBR.ui_lia_espada_e_natureza, grid).style.gridColumn = '1 / -1';
    if (i === 6) el('h3', ptBR.ui_lari_feiticeira_dourada, grid).style.gridColumn = '1 / -1';
    const card = el('article', '', grid);
    card.append(atelier305.icon(id,null,i));
    el('h4', (i < 6 ? 'Lia' : 'Lari') + ' · ' + name, card);
    el('p', effect, card);
    const lock = need && !knows(need);
    if(knows(id))card.classList.add('learned');
    button(
      knows(id) ? ptBR.ui_aprendido : lock ? ptBR.ui_requer + need : ptBR.ui_aprender,
      () => {
        state.points--;
        state.skills.push(id);
        saveGame();
        skills();
      },
      card,
      knows(id) || !state.points || lock || (i >= 6 && !state.lariMet),
    );
  }
}
function journal() {
  panel(ptBR.ui_diario, true);
  button(ptBR.ui_conquistas,medalPage);
  button(ptBR.ui_rotas_de_oficio, fieldLog);
  button(ptBR.ui_um_jardim_de_bolso+(state.side.gardenDone?'✓':gardenCount()+'/3'),gardenJournal);
  button(ptBR.ui_expedicao + completion() + '%', ledger);
  el('h2', ptBR.ui_a_semente_de_elarien);
  el('p', goal());
  const acts = [
    ptBR.ui_as_flores_desaparecidas,
    ptBR.ui_os_segredos_da_floresta,
    ptBR.ui_os_tres_farois,
    ptBR.ui_o_misterio_de_auralis,
    ptBR.ui_a_queda_da_aurora,
    ptBR.ui_o_coracao_de_elarien,
  ];
  const done = [
    state.talkedTatsuya,
    state.seed,
    Object.values(state.beacons).every(Boolean),
    state.defeated.spectre,
    state.defeated.sentinel,
    state.won,
  ];
  acts.forEach((name, i) => el('span', (done[i] ? '✓ ' : '◇ ') + (i + 1) + ' · ' + name + '   '));
  for (const [title, visible, complete, prize] of [
    [
      ptBR.ui_ovelhas_em_perigo_afaste_os,
      state.lariMet,
      state.lariQuest === 'done',
      ptBR.ui_moedas_3,
    ],
    [
      ptBR.ui_mirante_do_vale_leia_a,
      state.side.cartoQuest || state.hasMap,
      state.hasMap,
      ptBR.ui_mapa_regional,
    ],
    [
      ptBR.ui_a_lamina_de_bram_leve,
      state.discovered.includes('miralume'),
      state.side.ferreiroDone,
      ptBR.ui_forca,
    ],
    [
      ptBR.ui_filhote_perdido_na_caverna_ao,
      state.side.lostQuest || state.side.lostAchado,
      state.side.lostEntregue,
      ptBR.ui_perola_do_rio,
    ],
    [
      ptBR.ui_ferramentas_traga_a_caixa_do,
      state.side.mineiroQuest || state.side.mineiroDone,
      state.side.mineiroDone,
      ptBR.ui_moedas_4,
    ],
  ])
    if (visible) el('p', (complete ? '✓ ' : '◆ ') + title + ' • ' + prize);
  el(
    'p',
    ptBR.ui_ecos +
      Object.keys(state.secrets).length +
      ptBR.ui_procure_a_flor_luminosa_com,
  );
  for (const [i, [area, , name, title, hint, test, end]] of jobs.entries()) {
    if (i >= 31 && !state.won) continue;
    const s = state.contracts[i],
      card = el('article', '');
    el(
      'h4',
      (s === 'feita' ? '✓ ' : s ? '◆ ' : '◇ ') + title + ' • ' + name + ptBR.ui_em + AREAS[area].name,
      card,
    );
    el(
      'p',
      (s === 'feita'
        ? end
        : s && test(state)
          ? ptBR.ui_volte_para_receber_sua_recompensa
          : s
            ? hint
            : ptBR.ui_fale_com + name + '.') +
        ' • ' +
        gift(i) +
        ' + ' +
        (18 + i) +
        ptBR.ui_moedas_2,
      card,
    );
  }
}
function bestiary() {
  panel(ptBR.ui_bestiario, true);
  const goals = [
    [ptBR.ui_duas_guardias, state.lariMet],
    [ptBR.ui_luz_do_reino, state.side.greatGate],
    [ptBR.ui_aurora, state.won],
    [ptBR.ui_todas_as_vozes, Object.keys(state.secrets).length === 32],
    [ptBR.ui_o_ultimo_pedido, jobs.every((_, i) => state.contracts[i] === 'feita')],
  ];
  for (const [n, v] of goals) el('p', (v ? '★ ' : '☆ ') + n);
  const grid = el('div', '', page, 'grid');
  for (let [k, v] of Object.entries(state.kills)) {
    const e = ENEMY_DEFS[k];
    if (!e) continue;
    const c = el('article','',grid);
    c.append(creatures305.card(k));
    el('h4', e.name + ' ×' + v, c);
    el('p', e.style + ptBR.ui_vulneravel_a + (e.weak === 'lia' ? 'aço' : 'ouro'), c);
  }
}
function choice() {
  panel(ptBR.ui_a_mare_de_nerion);
  page.append(crop(IMG.emotion3, 0, 0, 115, 115));
  el('p', cast.nerion[3]);
  for (const [k, v] of [
    ['resgate', ptBR.ui_guiar_os_barcos_receber_balsamos],
    ['luz', ptBR.ui_guardar_a_luz_reforcar_a],
  ])
    button(v, () => {
      if (state.choices.tide) return;
      state.choices.tide = k;
      if (k === 'resgate') grant('Bálsamo rosa', 3);
      else state.atkBonus += 7;
      closePanel();
      saveGame();
    });
}
function credits() {
  panel(ptBR.ui_creditos);
  el('h2', state.choices.tide === 'resgate' ? ptBR.ui_a_mesa_comprida : ptBR.ui_sete_janelas);
  el('p', ptBR.ui_lia_adventure_elarien_chronicles);
  el(
    'p',
    ptBR.ui_a_costura_da_manha_roteiro,
  );
  el(
    'p',
    ptBR.ui_criacao_arte_personagens_e_historia,
  );
  el(
    'p',
    ptBR.ui_voce_abriu_o_pos_jogo,
  );
  button(ptBR.ui_voltar_a_vila, () => {
    closePanel();
    enterArea('village');
  });
  button(ptBR.ui_ficar_aqui, closePanel);
}
function worldMap() {
  if (runtime.arena) return pause();
  panel(ptBR.ui_mapa, true);
  const ids = [...Object.keys(echoes), ...Object.keys(AREAS).filter((k) => AREAS[k].expedition)],
    seen = (k) => state.discovered.includes(k);
  el(
    'p',
    ids.filter(seen).length +
      '/' +
      ids.length +
      ptBR.ui_sua_regiao_em_dourado_indica +
      (state.hasMap
        ? ptBR.ui_viaje_para_uma_regiao_visitada
        : ptBR.ui_obtenha_o_mapa_do_cartografo),
  );
  const c = el('canvas', '', page, 'chart');
  c.width = 852;
  c.height = 462;
  const m = c.getContext('2d');
  m.imageSmoothingEnabled = false;
  const points = [
    [63, 363],
    [78, 430],
    [133, 333],
    [114, 268],
    [180, 232],
    [216, 298],
    [293, 303],
    [349, 354],
    [420, 319],
    [499, 342],
    [545, 410],
    [274, 393],
    [408, 413],
    [475, 262],
    [395, 218],
    [309, 215],
    [258, 153],
    [315, 86],
    [408, 96],
    [463, 155],
    [511, 80],
    [541, 175],
    [596, 109],
    [661, 68],
    [735, 104],
    [779, 180],
    [697, 194],
    [635, 248],
    [592, 319],
    [663, 358],
    [731, 312],
    [795, 380],
    [564, 254],
    [796, 264],
  ];
  const xy = (i) => points[i];
  const region = (i) =>
    i < 6 ? 0 : i < 13 || i === 32 ? 1 : i < 18 ? 2 : i < 23 ? 3 : i < 28 || i === 33 ? 4 : 5;
  cartography305.background(m,points,region);
  const here = areaDef().room ? areaDef().exits[0].to : state.area;
  function markers(k) {
    if (!seen(k)) return '';
    const job = AREAS[k].npcs?.some(
      (n) => n.job != null && (!n.post || state.won) && !state.contracts[n.job],
    );
    const route = fieldRoutes.some(
      (q) => fieldStage(q) < 3 && (fieldStage(q) === 1 ? q.target : q.origin).area === k,
    );
    return (job ? ' !' : '') + (route ? ' ◆' : '') + (state.secrets[k] ? ' ✦' : '');
  }
  m.setLineDash([5, 4]);
  for (let i = 0; i < ids.length; i++) {
    const k = ids[i],
      a = AREAS[k],
      [x, y] = xy(i);
    for (let ex of [a.portal, a.portal2, ...(a.exits || [])]) {
      if (!ex || !ids.includes(ex.to)) continue;
      const [u, v] = xy(ids.indexOf(ex.to));
      m.strokeStyle = seen(k) && seen(ex.to) ? '#fff0b3' : '#282438a8';
      m.lineWidth = 3;
      m.beginPath();
      m.moveTo(x, y);
      m.lineTo(u, v);
      m.stroke();
    }
  }
  ids.forEach((k, i) => {
    const [x, y] = xy(i),
      a = AREAS[k],
      cur = k === here;
    cartography305.marker(m,i,x,y,cur,seen(k),markers(k).trim());
  });
  const hint = el('p', ptBR.ui_rota_de_oficio_cadeado_indica);
  const detail = el('article', '');
  const choices = el('div', '', page, 'destinations');
  function select(k) {
    detail.replaceChildren();
    const a = AREAS[k],
      near = runtime.enemies.some((e) => !e.dead && distance(e, state) < 280);
    const neighbors = [a.portal, a.portal2, ...(a.exits || [])].filter(
      (ex) => ex && ids.includes(ex.to) && seen(ex.to),
    );
    el('h3', a.name + markers(k) + (here === k ? ptBR.ui_voce_esta_aqui : ''), detail);
    el(
      'small',
      ptBR.ui_conexoes_conhecidas +
        (neighbors.map((e) => AREAS[e.to].name).join(' · ') || ptBR.ui_explore_os_arredores),
      detail,
    );
    const info=[];
    if(a.campfire)info.push(ptBR.ui_fogueira);
    if(camps[k] && state.lariMet) info.push(planted(k)?ptBR.ui_canteiro_florido:ptBR.ui_semente_de_yume);
    if(a.npcs?.some(n=>n.service))info.push(ptBR.ui_servicos);
    const boss = k==='temple' ? {type:'bossanc'} : a.trial && state.won ? {type:a.trial} : a.bossSpawn;
    if(boss)info.push((state.defeated[boss.type]||k==='temple'&&state.bossDead)?ptBR.ui_guardiao_vencido:ptBR.ui_guardiao);
    if(info.length)el('small',info.join('  ·  '),detail);
    if (k !== here)
      button(
        near ? ptBR.ui_inimigo_proximo : state.hasMap ? ptBR.ui_viajar : ptBR.ui_mapa_necessario,
        () => {
          if (
            !state.hasMap ||
            !seen(k) ||
            runtime.arena ||
            runtime.enemies.some((e) => !e.dead && distance(e, state) < 280)
          )
            return;
          closePanel();
          enterArea(k);
        },
        detail,
        near || !state.hasMap,
      );
  }
  select(here);
  for (const [i, k] of ids.entries())
    if (seen(k))
      button(
        i + 1 + ' ' + AREAS[k].name + markers(k),
        () => {
          select(k);
          detail.scrollIntoView({ block: 'nearest' });
        },
        choices,
      );
  c.onclick = (ev) => {
    const r = c.getBoundingClientRect(),
      x = ((ev.clientX - r.left) * c.width) / r.width,
      y = ((ev.clientY - r.top) * c.height) / r.height;
    const i = points.findIndex(([u, v]) => Math.abs(x - u) < 28 && Math.abs(y - v) < 29);
    if (i < 0) return;
    if (!seen(ids[i])) {
      hint.textContent = ptBR.ui_regiao_desconhecida_visite_a_pe;
      return;
    }
    hint.textContent = ptBR.ui_rota_de_oficio_selecione_um;
    select(ids[i]);
    detail.scrollIntoView({ block: 'nearest' });
  };
}
function settings() {
  panel(ptBR.ui_ajustes, true);
  difficultyButtons();
  el('h3',ptBR.ui_detalhes_do_cenario);
  for(const [value,label] of [['eco',ptBR.ui_economia],['balanced',ptBR.ui_equilibrado],['max',ptBR.ui_maximo]]){
    const b=button(label,()=>{options.quality=value;saveGame();settings()});
    b.classList.toggle('on',value===options.quality);
    b.setAttribute('aria-pressed',String(value===options.quality));
  }
  el('small',{eco:ptBR.ui_reduz_efeitos_opcionais_e_particulas,balanced:ptBR.ui_adapta_os_efeitos_a_duracao,max:ptBR.ui_mantem_os_efeitos_habilitados_mesmo}[options.quality]);
  el('h3',ptBR.ui_som_e_leitura);
  for (let [k, name, max, min] of [
    ['music', ptBR.ui_musica, 100, 0],
    ['fx', ptBR.ui_efeitos, 100, 0],
    ['ambient', ptBR.ui_ambiente, 100, 0],
    ['scale', ptBR.ui_escala, 145, 85],
    ['speed', ptBR.ui_dialogo_intervalo_em_ms, 60, 0],
  ]) {
    let label = el('label', name),
      r = el('input', '', label);
    r.type = 'range';
    r.min = min;
    r.max = max;
    r.value = options[k];
    const value=el('output','',label);
    const show=()=>value.textContent=r.value+(k==='speed'?' ms':'%');
    show();
    r.oninput = () => {
      show();
      options[k] = +r.value;
      applyOptions();
    };
    r.onchange = saveGame;
  }
  el('h3',ptBR.ui_acessibilidade_e_efeitos);
  const toggles=['compact','contrast','motion','shake','particles','flashes','weather','moments','hitstop'];
  if(navigator.vibrate)toggles.push('touchPulse');
  for (let k of toggles)
    button(
      { compact:ptBR.guide_compact,motion:ptBR.ui_camera_suave_e_movimento,weather:ptBR.ui_clima,moments:ptBR.ui_faixas_de_descoberta,hitstop:ptBR.ui_pausa_de_impacto,touchPulse:ptBR.ui_vibracao_ao_tocar, contrast: 'Alto contraste', shake: ptBR.ui_tremor, particles: ptBR.ui_particulas, flashes: ptBR.ui_flashes }[k] +
        (options[k] ? ' ✓' : ' ×'),
      () => {
        options[k] = !options[k];
        applyOptions();
        saveGame();
        settings();
      },
    );
  el('p', ptBR.ui_selecione_uma_acao_e_pressione);
  for (let [code, action] of Object.entries(bindings))
    button(commands[action] + ' · ' + (options.keys[action] || code), (ev) => {
      remap = action;
      ev.currentTarget.textContent = ptBR.ui_aguardando_tecla;
    });
  button(ptBR.ui_restaurar_teclas, () => {
    options.keys = {};
    settings();
    saveGame();
  });
}
$('close').onclick = closePanel;
