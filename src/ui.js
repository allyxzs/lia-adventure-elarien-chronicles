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
    panel('Arena');
    button('Retomar', closePanel);
    button('Abandonar o circuito', () => {
      closePanel();
      finishTrial();
    });
    return;
  }
  panel('Jornada', true);
  const ribbon = el('div', '', page, 'journey-banner');
  for(const who of state.lariMet ? ['lia-expr-happy','lari-expr-smile'] : ['lia-expr-happy','owl']) {
    const portrait=IMG[who];
    if (portrait) ribbon.append(crop(portrait,0,0,portrait.width,portrait.height));
  }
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
      weatherLabel(),
  );
  button('Expedição • ' + completion() + '%', ledger);
  const ally=state.activeChar==='lari'?'Mel':'a coruja';
  const recovery=Math.max(0,Math.ceil((state.side.bondReady||0)-state.playSeconds));
  const danger=runtime.enemies.some(e=>!e.dead&&distance(state,e)<275);
  button(danger?'Carinho • afaste-se dos inimigos':'Acariciar '+ally+(recovery?' · energia em '+recovery+' s':''),bondAction,page,danger||runtime.affection>0);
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
  warmTerrain();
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
    page.className = 'folios';
    let row = el('article', '', page, 'folio');
    const stamp = p ? IMG[p.activeChar === 'lari' ? 'lari-expr-smile' : 'lia-expr-normal'] : IMG['flora' + [0,2,6][n - 1]];
    if (stamp) row.append(crop(stamp, 0, 0, stamp.width, stamp.height));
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
        : 'Espaço livre',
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
  const search=el('input','',page,'lookup');
  search.type='search';search.placeholder='Buscar na mochila…';
  search.setAttribute('aria-label','Buscar na mochila');
  const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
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
  const count=el('small','');
  const grid = el('div', '', page, 'grid');
  search.oninput=()=>{
    let visible=0;
    for(const card of grid.children){
      card.hidden=!fold(card.textContent).includes(fold(search.value.trim()));
      if(!card.hidden)visible++;
    }
    count.textContent=visible?visible+(visible===1?' item':' itens'):'Nenhum item encontrado.';
  };
  for (const k of list) {
    const d = ITEMS[k],
      cat = d.category;
    if (category && cat !== category) continue;
    const card = itemCard(k, grid);
    if (d.effect) {
      const active = state.equip[cat] === k;
      const change=d.power+(state.upgrades[k]||0)-bonus(cat);
      if (!active) el('small',(state.equip[cat]||'Sem equipamento')+'  →  '+(change>=0?'+':'')+change+' '+d.effect,card,change>0?'better':'');
      else el('small','◆ Em uso',card,'better');
      if (runtime.newGear?.has(k)){
        card.querySelector('h4').prepend('Novo · ');
        runtime.newGear.delete(k);
      }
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
  search.oninput();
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
    if (i === 0) el('h3', 'Lia • Espada e natureza', grid).style.gridColumn = '1 / -1';
    if (i === 6) el('h3', 'Lari • Feiticeira Dourada', grid).style.gridColumn = '1 / -1';
    const card = el('article', '', grid);
    el('h4', (i < 6 ? 'Lia' : 'Lari') + ' · ' + name, card);
    el('p', effect, card);
    const lock = need && !knows(need);
    if(knows(id))card.classList.add('learned');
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
  button('Um jardim de bolso · '+(state.side.gardenDone?'✓':gardenCount()+'/3'),gardenJournal);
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
  el('p', 'Lia Adventure 3.0.4 • Elarien Chronicles');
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
  const colors = ['#85b052', '#4fa984', '#7282a8', '#c69762', '#ac7364', '#9874b3'];
  // A mesma malha arredondada constrói as costas, os bancos de areia e a espuma.
  for (let y = 0; y < c.height; y += 4)
    for (let x = 0; x < c.width; x += 4) {
      let d = 1e6,
        zone = 0;
      for (let i = 0; i < points.length; i++) {
        const dx = x - points[i][0],
          dy = y - points[i][1],
          dist = dx * dx + dy * dy * 1.12;
        if (dist < d) {
          d = dist;
          zone = region(i);
        }
      }
      const wave =
        Math.sin(x * 0.105 + y * 0.036) * 4 + Math.cos(y * 0.17) * 3 + Math.sin(x * 0.4 + y * 0.46) * 2;
      const h = Math.sqrt(d) + wave;
      m.fillStyle =
        h < 40
          ? colors[zone]
          : h < 45
            ? '#e5c490'
            : h < 48
              ? '#a2e1c8'
              : h < 55
                ? '#418d93'
                : h < 65
                  ? '#2b737f'
                  : wave > 7
                    ? '#2a6173'
                    : '#184961';
      m.fillRect(x, y, 4, 4);
      if (h < 37 && wave < -4) {
        m.fillStyle = '#10273744';
        m.fillRect(x, y, 4, 4);
      }
    }
  m.textAlign = 'center';
  m.fillStyle = '#ffdc93';
  m.font = 'bold 18px Georgia';
  m.fillText('E L A R I E N', 120, 47);
  m.drawImage(IMG.flora15, 12, 18, 42, 42);
  for(const [i,x,y] of [[0,23,210],[6,343,348],[8,163,84],[13,343,30],[10,809,54],[9,656,413]]){
    m.drawImage(IMG['flora'+i],x,y,30,30);
  }
  m.font = 'bold 13px sans-serif';
  for (const [name, x, y] of [
    ['PÔR DO SOL', 91, 193],
    ['BRUMAS', 330, 445],
    ['VENTOS', 231, 88],
    ['AURALIS', 451, 26],
    ['LUNAMAR', 747, 34],
    ['AURORA', 700, 438],
  ]) {
    m.fillStyle = '#123343';
    m.fillRect(x - 50, y - 15, 100, 21);
    m.fillStyle = '#ffe4a6';
    m.fillText(name, x, y);
  }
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
      cur = k === here;
    m.fillStyle = cur ? '#ffcf4f' : seen(k) ? '#18303f' : '#18303f88';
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
      const icon = IMG[symbol],
        scale = 38 / Math.max(icon.width, icon.height);
      const w = Math.round(icon.width * scale),
        h = Math.round(icon.height * scale);
      m.drawImage(icon, x - Math.round(w / 2), y - 6 - Math.round(h / 2), w, h);
    }
    m.fillStyle = '#191529';
    m.fillRect(x - 17, y + 7, 34, 19);
    m.fillStyle = cur ? 'gold' : 'white';
    m.font = 'bold 15px sans-serif';
    m.textAlign = 'center';
    m.fillText(seen(k) ? i + 1 : '?', x, y + 22);
    const flag = markers(k).trim();
    if (flag) {
      const w = m.measureText(flag).width + 8;
      m.fillStyle = '#281e33';
      m.fillRect(x + 18 - w, y - 34, w, 17);
      m.fillStyle = '#fff189';
      m.fillText(flag, x + 18 - w / 2, y - 20);
    }
  });
  const hint = el('p', '◆ Rota de ofício  •  Selecione um local para consultar o trajeto.');
  const detail = el('article', '');
  const choices = el('div', '', page, 'destinations');
  function select(k) {
    detail.replaceChildren();
    const a = AREAS[k],
      near = runtime.enemies.some((e) => !e.dead && distance(e, state) < 280);
    const neighbors = [a.portal, a.portal2, ...(a.exits || [])].filter(
      (ex) => ex && ids.includes(ex.to) && seen(ex.to),
    );
    el('h3', a.name + markers(k) + (here === k ? ' • Você está aqui' : ''), detail);
    el(
      'small',
      'Conexões conhecidas • ' +
        (neighbors.map((e) => AREAS[e.to].name).join(' · ') || 'Explore os arredores'),
      detail,
    );
    const info=[];
    if(a.campfire)info.push('Fogueira');
    if(camps[k] && state.lariMet) info.push(planted(k)?'Canteiro florido':'Semente de Yume');
    if(a.npcs?.some(n=>n.service))info.push('Serviços');
    const boss = k==='temple' ? {type:'bossanc'} : a.trial && state.won ? {type:a.trial} : a.bossSpawn;
    if(boss)info.push((state.defeated[boss.type]||k==='temple'&&state.bossDead)?'Guardião vencido':'Guardião');
    if(info.length)el('small',info.join('  ·  '),detail);
    if (k !== here)
      button(
        near ? 'Inimigo próximo' : state.hasMap ? 'Viajar' : 'Mapa necessário',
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
      hint.textContent = 'Região desconhecida • Visite a pé para registrar no mapa.';
      return;
    }
    hint.textContent = '◆ Rota de ofício  •  Selecione um local para consultar o trajeto.';
    select(ids[i]);
    detail.scrollIntoView({ block: 'nearest' });
  };
}
function settings() {
  panel('Ajustes', true);
  difficultyButtons();
  el('h3','Detalhes do cenário');
  for(const [value,label] of [['eco','Economia'],['balanced','Equilibrado'],['max','Máximo']]){
    const b=button(label,()=>{options.quality=value;saveGame();settings()});
    b.classList.toggle('on',value===options.quality);
    b.setAttribute('aria-pressed',String(value===options.quality));
  }
  el('small',{eco:'Reduz efeitos opcionais e partículas.',balanced:'Adapta os efeitos à duração dos quadros.',max:'Mantém os efeitos habilitados mesmo nas cenas mais pesadas.'}[options.quality]);
  el('h3','Som e leitura');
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
  el('h3','Acessibilidade e efeitos');
  const toggles=['contrast','motion','shake','particles','flashes','weather','moments','hitstop'];
  if(navigator.vibrate)toggles.push('touchPulse');
  for (let k of toggles)
    button(
      { motion:'Câmera suave e movimento',weather:'Clima',moments:'Faixas de descoberta',hitstop:'Pausa de impacto',touchPulse:'Vibração ao tocar', contrast: 'Alto contraste', shake: 'Tremor', particles: 'Partículas', flashes: 'Flashes' }[k] +
        (options[k] ? ' ✓' : ' ×'),
      () => {
        options[k] = !options[k];
        applyOptions();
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
