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
    panel('Arena');
    button('Retomar', closePanel);
    button('Abandonar o circuito', () => {
      closePanel();
      finishTrial();
    });
    return;
  }
  panel('Jornada', true);
  el('h2', areaDef().name);
  el('p', goal());
  el(
    'p',
    'Arquivo ' +
      slot +
      ' • ' +
      Math.floor(state.playSeconds / 60) +
      ' min • ' +
      state.coins +
      ' moedas • ' +
      (isNight() ? 'Noite' : 'Dia'),
  );
  button('Expedição • ' + completion() + '%', ledger);
  button('Salvar agora', () => {
    el('p', saveGame() ? 'Jornada gravada.' : 'Armazenamento indisponível. Exporte o arquivo.');
  });
  button('Exportar JSON', exportSave);
  button('Retomar', closePanel);
  button('Voltar à entrada', () => {
    closePanel();
    enterArea(state.area);
  });
  button('Título', () => {
    if (saveGame() || confirm('Falha ao salvar. Sair mesmo assim?')) {
      closePanel();
      showTitle();
    }
  });
  if (state.won) {
    button('Arenas', arenaMenu);
    button('Rever créditos', credits);
    button('Novo Jogo +' + (state.cycle + 1), () => slotsMenu('plus'));
  }
}
function slotsMenu(mode = 'load') {
  panel(mode === 'new' ? 'Nova jornada' : mode === 'plus' ? 'Novo Jogo+' : 'Arquivos');
  if (mode === 'new') difficultyButtons();
  if (mode === 'plus')
    el(
      'p',
      'Os níveis, talentos e equipamentos seguem com você. Escolha outro arquivo. Os inimigos ganham 32% de vida e poder por ciclo.',
    );
  for (let n = 1; n <= 3; n++) {
    const d = readSave(n),
      p = d?.state,
      back = recovered;
    let row = el('article', '');
    el('h3', 'Arquivo ' + n + (back ? ' • cópia recuperada' : ''), row);
    el(
      'p',
      p
        ? AREAS[p.area].name +
            ' • Nv ' +
            p.level +
            ' • ' +
            Math.floor(p.playSeconds / 60) +
            ' min' +
            (p.won ? ' • Epílogo' : '')
        : 'Sem jornada válida',
      row,
    );
    button(
      mode === 'load' ? 'Continuar' : 'Começar',
      () => {
        if (p && mode !== 'load' && !confirm('Substituir o arquivo ' + n + '?')) return;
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
          'Exportar',
          () => {
            slot = n;
            exportSave();
          },
          row,
        );
      button(
        'Importar',
        () => {
          let f = document.createElement('input');
          f.type = 'file';
          f.accept = '.json';
          f.onchange = async () => {
            try {
              if (f.files[0].size > 1500000) throw Error();
              const raw = await f.files[0].text();
              validateSave(raw);
              if (p && !confirm('Substituir o arquivo ' + n + '?')) return;
              slot = n;
              commitSave(raw);
              slotsMenu();
            } catch {
              el('p', 'Importação recusada. Confira o JSON ou o espaço disponível.', row);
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
  panel('Mochila', true);
  el('p', state.coins + ' moedas • ' + effects.map((k, i) => k + ' ' + stats()[i]).join('  ·  '));
  let list = Object.keys(ITEMS).filter((k) => state.inv[k] > 0);
  if (sortMode) list.sort((a, b) => a.localeCompare(b, 'pt-BR'));
  if (!list.some((k) => ITEMS[k].category === category)) category = '';
  for (let c of new Set(['', ...list.map((k) => ITEMS[k].category)]))
    button(c || 'Tudo', () => {
      category = c;
      inventory();
    }).classList.toggle('on', c === category);
  button(sortMode ? 'Por tipo' : 'A–Z', () => {
    sortMode = !sortMode;
    inventory();
  });
  const grid = el('div', '', page, 'grid');
  for (const k of list) {
    const d = ITEMS[k],
      cat = d.category;
    if (category && cat !== category) continue;
    const card = itemCard(k, grid);
    if (d.effect) {
      const active = state.equip[cat] === k;
      if (!active) el('small', 'Atual • ' + bonus(cat), card);
      button(
        active ? 'Retirar' : 'Equipar',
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
        'Usar',
        () => {
          consume(k);
          inventory();
        },
        card,
      );
  }
}
function itemCard(k, grid) {
  const d = ITEMS[k],
    box = el('article', '', grid);
  box.append(crop(IMG['icons' + d.icon], 0, 0, 40, 40));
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
      'Noctel era o jardim do reino. A rainha escondia mudas no forro do vestido para atravessar as muralhas.',
    );
  }
  if (n.service === 'bless') {
    runtime.hitCd = 12;
    return speak(n, 'Leve esta proteção de vidro. Por doze segundos, a dor se esquecerá de você.');
  }
  panel(n.name + ' • ' + state.coins + ' moedas');
  if (n.service === 'inn') {
    el('p', 'Um quarto quentinho para as duas e um canto de palha para Mel.');
    button(
      'Dormir até de manhã • 8 moedas',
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
  if (n.id === 'room3' && state.won) button('Arenas da Guilda', arenaMenu);
  if (n.service === 'potions') page.append(crop(IMG.emotion2, 0, 0, 115, 115));
  if (n.service === 'potions')
    el(
      'p',
      'Lysera • A névoa anda entrando nos pulmões dos meninos. Leve chá para o brejo. Preparei um frasco com as últimas folhas.',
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
  if (forge) el('p', 'Aprimore cada modelo até três vezes. O reforço vale para todas as cópias.');
  const grid = el('div', '', page, 'grid');
  for (const k of stock) {
    const d = ITEMS[k],
      card = itemCard(k, grid),
      lv = state.upgrades[k] || 0,
      price = forge ? 40 * (lv + 1) : d.price;
    button(
      (forge ? 'Reforçar ' : 'Comprar ') + price,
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
        'Vender +' + sell,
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
  panel('Talentos', true);
  el('h3', state.points + ' pontos • um por nível e por guardião');
  el(
    'p',
    'Convergência • acerte quatro golpes, depois troque de heroína com T para unir Mel e a coruja. A marca dura enquanto você estiver na área.',
  );
  const grid = el('div', '', page, 'grid');
  for (let [i, [id, [name, effect, need]]] of Object.entries(SKILLS).entries()) {
    if (i === 6) el('h3', 'Lari • Feiticeira Dourada', grid).style.gridColumn = '1 / -1';
    const card = el('article', '', grid);
    el('h4', (i < 6 ? 'Lia' : 'Lari') + ' · ' + name, card);
    el('p', effect, card);
    const lock = need && !knows(need);
    button(
      knows(id) ? 'Aprendido' : lock ? 'Requer ' + need : 'Aprender • 1',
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
  panel('Diário', true);
  button('Rotas de ofício', fieldLog);
  button('Expedição • ' + completion() + '%', ledger);
  el('h2', 'A Semente de Elarien');
  el('p', goal());
  const acts = [
    'As flores desaparecidas',
    'Os segredos da floresta',
    'Os três faróis',
    'O mistério de Auralis',
    'A queda da aurora',
    'O coração de Elarien',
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
      'Ovelhas em perigo • afaste os três slimes roxos nos Campos',
      state.lariMet,
      state.lariQuest === 'done',
      '30 moedas',
    ],
    [
      'Mirante do Vale • leia a placa a nordeste e volte a Miralume',
      state.side.cartoQuest || state.hasMap,
      state.hasMap,
      'Mapa Regional',
    ],
    [
      'A lâmina de Bram • leve dois fragmentos à forja de Miralume',
      state.discovered.includes('miralume'),
      state.side.ferreiroDone,
      '+4 força',
    ],
    [
      'Filhote perdido • na caverna ao norte da Rota do Rio',
      state.side.lostQuest || state.side.lostAchado,
      state.side.lostEntregue,
      'Pérola do Rio',
    ],
    [
      'Ferramentas • traga a caixa do sudeste da mina às Galerias',
      state.side.mineiroQuest || state.side.mineiroDone,
      state.side.mineiroDone,
      '45 moedas',
    ],
  ])
    if (visible) el('p', (complete ? '✓ ' : '◆ ') + title + ' • ' + prize);
  el(
    'p',
    'Ecos ' +
      Object.keys(state.secrets).length +
      '/32 • Procure a flor luminosa com Q. Minimapa verde para objetivos, azul para saídas, laranja para baús e fogueiras.',
  );
  for (const [i, [area, , name, title, hint, test, end]] of jobs.entries()) {
    if (i >= 31 && !state.won) continue;
    const s = state.contracts[i],
      card = el('article', '');
    el(
      'h4',
      (s === 'feita' ? '✓ ' : s ? '◆ ' : '◇ ') + title + ' • ' + name + ' em ' + AREAS[area].name,
      card,
    );
    el(
      'p',
      (s === 'feita'
        ? end
        : s && test(state)
          ? 'Volte para receber sua recompensa.'
          : s
            ? hint
            : 'Fale com ' + name + '.') +
        ' • ' +
        gift(i) +
        ' + ' +
        (18 + i) +
        ' moedas',
      card,
    );
  }
}
function bestiary() {
  panel('Bestiário', true);
  const goals = [
    ['Duas guardiãs', state.lariMet],
    ['Luz do reino', state.side.greatGate],
    ['Aurora', state.won],
    ['Todas as vozes', Object.keys(state.secrets).length === 32],
    ['O último pedido', jobs.every((_, i) => state.contracts[i] === 'feita')],
  ];
  for (const [n, v] of goals) el('p', (v ? '★ ' : '☆ ') + n);
  const grid = el('div', '', page, 'grid');
  for (let [k, v] of Object.entries(state.kills)) {
    const e = ENEMY_DEFS[k];
    if (!e) continue;
    let c = el('article', '', grid),
      im = IMG[e.art] || IMG[k + '-idle'] || IMG[k + '-idle-0'];
    if (im) c.append(crop(im, 0, 0, im.width, im.height));
    el('h4', e.name + ' ×' + v, c);
    el('p', e.style + ' • Vulnerável a ' + (e.weak === 'lia' ? 'aço' : 'ouro'), c);
  }
}
function choice() {
  panel('A maré de Nerion');
  page.append(crop(IMG.emotion3, 0, 0, 115, 115));
  el('p', cast.nerion[3]);
  for (const [k, v] of [
    ['resgate', 'Guiar os barcos • receber bálsamos'],
    ['luz', 'Guardar a luz • reforçar a espada'],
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
  panel('Créditos');
  el('h2', state.choices.tide === 'resgate' ? 'A mesa comprida' : 'Sete janelas');
  el('p', 'Lia Adventure 3.0.2 • Elarien Reforged');
  el(
    'p',
    'A costura da manhã • roteiro aprovado pelo autor. Arte e trilhas adicionais criadas com assistência de IA.',
  );
  el(
    'p',
    'Criação, arte, personagens e história original de Allyson Santos Lima (allyxzs) • © TOTTENHAMSTUDIOS',
  );
  el(
    'p',
    'Você abriu o pós-jogo. Procure Nina Luz na vila, Azim em Auralis e Nuno no porto. Novos guardiões aguardam na ilha e na caverna.',
  );
  button('Voltar à vila', () => {
    closePanel();
    enterArea('village');
  });
  button('Ficar aqui', closePanel);
}
function worldMap() {
  if (runtime.arena) return pause();
  panel('Mapa', true);
  const ids = [...Object.keys(echoes), ...Object.keys(AREAS).filter((k) => AREAS[k].expedition)],
    seen = (k) => state.discovered.includes(k);
  el(
    'p',
    ids.filter(seen).length +
      '/' +
      ids.length +
      ' • Sua região em dourado. ! indica pedidos. ✦ marca ecos encontrados. ' +
      (state.hasMap
        ? 'Viaje para uma região visitada fora de combate.'
        : 'Obtenha o mapa do Cartógrafo em Miralume para viajar.'),
  );
  const c = el('canvas', '', page, 'chart');
  c.width = 704;
  c.height = 80 * Math.ceil(ids.length / 8);
  const m = c.getContext('2d');
  m.imageSmoothingEnabled = false;
  const xy = (i) => [46 + 87 * (Math.floor(i / 8) % 2 ? 7 - (i % 8) : i % 8), 45 + 75 * Math.floor(i / 8)];
  for (let i = 0; i < ids.length; i++) {
    const k = ids[i],
      a = AREAS[k],
      [x, y] = xy(i);
    for (let ex of [a.portal, a.portal2, ...(a.exits || [])]) {
      if (!ex || !ids.includes(ex.to)) continue;
      const [u, v] = xy(ids.indexOf(ex.to));
      m.strokeStyle = seen(k) && seen(ex.to) ? '#e8ce92' : '#4f4560';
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
      cur = k === (areaDef().room ? areaDef().exits[0].to : state.area);
    m.fillStyle = cur ? '#ffc558' : '#463650';
    m.fillRect(x - 26, y - 27, 52, 54);
    if (seen(k)) {
      m.drawImage(IMG['tiles' + (a.tile ?? 0)], x - 22, y - 23, 44, 46);
      const symbol = [
        'map-windmill',
        'm2-barn',
        'forest-pine',
        't4-arch',
        't4-temple',
        't5-ruin1',
        'forest-willow',
        'm2-house-blue',
        'm2-bridge',
        'beasts24',
        'land9',
        'flantern-0',
        'land15',
        't5-stairs-wide',
        't4-rock5',
        'beasts14',
        'land2',
        'extra12',
        'extra4',
        'land1',
        'land3',
        'land4',
        'land5',
        'land6',
        'land7',
        'land10',
        'land11',
        'land10',
        'land11',
        'land12',
        'land13',
        'land14',
        'flantern-0',
        'tide8',
      ][i];
      m.drawImage(IMG[symbol], x - 19, y - 24, 38, 36);
    }
    m.fillStyle = '#191529';
    m.fillRect(x - 17, y + 7, 34, 19);
    m.fillStyle = cur ? 'gold' : 'white';
    m.font = 'bold 15px sans-serif';
    m.textAlign = 'center';
    m.fillText(seen(k) ? i + 1 : '?', x, y + 22);
  });
  for (const [i, k] of ids.entries())
    if (seen(k)) {
      const a = AREAS[k],
        hint = a.npcs?.some((n) => n.job != null && (!n.post || state.won) && !state.contracts[n.job]);
      button(
        i + 1 + ' ' + a.name + (hint ? ' !' : '') + (state.secrets[k] ? ' ✦' : ''),
        () => {
          closePanel();
          enterArea(k);
        },
        page,
        k === state.area || !state.hasMap || runtime.enemies.some((e) => !e.dead && distance(e, state) < 280),
      );
    }
}
function settings() {
  panel('Ajustes', true);
  difficultyButtons();
  for (let [k, name, max, min] of [
    ['music', 'Música', 100, 0],
    ['fx', 'Efeitos', 100, 0],
    ['ambient', 'Ambiente', 100, 0],
    ['scale', 'Escala', 145, 85],
    ['speed', 'Diálogo • intervalo em ms', 60, 0],
  ]) {
    let label = el('label', name),
      r = el('input', '', label);
    r.type = 'range';
    r.min = min;
    r.max = max;
    r.value = options[k];
    r.oninput = () => {
      options[k] = +r.value;
      applyOptions();
    };
    r.onchange = saveGame;
  }
  for (let k of ['shake', 'particles', 'flashes'])
    button(
      { shake: 'Tremor', particles: 'Partículas', flashes: 'Flashes' }[k] + (options[k] ? ' ✓' : ' ×'),
      () => {
        options[k] = !options[k];
        saveGame();
        settings();
      },
    );
  el('p', 'Selecione uma ação e pressione uma tecla livre. Esc cancela.');
  for (let [code, action] of Object.entries(bindings))
    button(commands[action] + ' · ' + (options.keys[action] || code), (ev) => {
      remap = action;
      ev.currentTarget.textContent = 'Aguardando tecla…';
    });
  button('Restaurar teclas', () => {
    options.keys = {};
    settings();
    saveGame();
  });
}
$('close').onclick = closePanel;
