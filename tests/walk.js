// Executado pelo Playwright na página do jogo. A malha considera a caixa real dos pés.
function findPath(p, radius = 41) {
  const step = 12,
    w = Math.ceil(areaDef().w / step),
    h = Math.ceil(areaDef().h / step);
  const point = (i) => ({ x: (i % w) * step, y: Math.floor(i / w) * step });
  const start = Math.round(state.y / step) * w + Math.round(state.x / step);
  const q = [start],
    prev = new Int32Array(w * h).fill(-1);
  prev[start] = start;
  for (let head = 0; head < q.length; head++) {
    let i = q[head],
      v = point(i);
    if (distance(v, p) <= radius) {
      const path = [];
      while (i !== start) {
        path.push(point(i));
        i = prev[i];
      }
      return path.reverse();
    }
    for (let n of [i - w, i + w, i + 1, i - 1]) {
      if (prev[n] !== -1) continue;
      let x = (n % w) * step,
        y = Math.floor(n / w) * step;
      if (collides(x, y, { l: 16, r: 16, t: 10, bo: 8 })) {
        prev[n] = -2;
        continue;
      }
      prev[n] = i;
      q.push(n);
    }
  }
  return null;
}
function diagnostics() {
  let issues = [],
    types = new Set(),
    names = new Set(),
    maps = [];
  for (const [k, a] of Object.entries(AREAS)) {
    enterArea(k);
    for (const o of a.obstacles) {
      if (o.gateFlag) state.side[o.gateFlag] = true;
      if (o.gate) state.doorOpen = true;
    }
    if (collides(a.spawn.x, a.spawn.y, PLAYER_BOX)) issues.push([k, 'spawn']);
    for (const ex of [a.portal, a.portal2, ...(a.exits || [])].filter(Boolean)) {
      if (!AREAS[ex.to]) issues.push([k, 'destino', ex.to]);
      else if (ex.sx != null) {
        state.area = ex.to;
        if (collides(ex.sx, ex.sy, PLAYER_BOX)) issues.push([k, 'destino obstruído', ex.to, ex.sx, ex.sy]);
        state.area = k;
      }
    }
    for (const n of a.npcs || []) {
      if (names.has(n.id)) issues.push(['duplicado', n.id]);
      names.add(n.id);
    }
    for (const e of runtime.enemies) {
      types.add(e.type);
      if (collides(e.x, e.y, enemyBox(e))) issues.push([k, 'inimigo', e.name]);
    }
    for (const p of [
      a.portal,
      a.portal2,
      a.campfire,
      ...(a.exits || []),
      ...(a.npcs || []),
      ...(a.sites || []),
      ...(a.flowers || []),
      ...(a.torches || []),
      ...(a.chests || []),
      ...runtime.enemies,
    ].filter(Boolean)) {
      if (!findPath(p, 50)) issues.push([k, p.id || p.to || p.kind || p.type || 'ponto', p.x, p.y]);
      if (p.item && !ITEMS[p.item]) issues.push([k, 'item', p.item]);
    }
    if (echoes[k] && !findPath({ x: echoes[k][0], y: echoes[k][1] }, 155)) issues.push([k, 'eco']);
    for (let i = 0; i < 10; i++) {
      update(0.04);
      render();
    }
    maps.push({
      key: k,
      name: a.name,
      room: a.room,
      people: a.npcs?.map((n) => n.name),
      exits: [a.portal, a.portal2, ...(a.exits || [])].filter(Boolean).map((e) => e.to),
      boss: a.bossSpawn?.type || a.trial || runtime.boss?.type,
    });
  }
  return { issues, maps, types: [...types], names: names.size };
}
function journey(alternative = false) {
  let log = [],
    ticks = 0;
  const check = (v, why) => {
    if (!v)
      throw Error(
        why +
          ' • ' +
          state.area +
          ' ' +
          Math.round(state.x) +
          ',' +
          Math.round(state.y) +
          ' • ' +
          goal() +
          ' • ' +
          JSON.stringify(nearestInteractable()),
      );
  };
  const talk = () => {
    while (runtime.dialogue) advanceDialogue();
  };
  function frame() {
    talk();
    update(0.04);
    ticks++;
    if (ticks % 25 === 0) render();
    if (runtime.over) throw Error('Derrota • ' + state.area + ' • ' + runtime.boss?.hp);
    if (state.hp < state.maxHp * 0.46 && state.potions) action('heal');
  }
  function strike() {
    if (runtime.atkCd <= 0) {
      action('attack');
      action('attack', true);
    }
  }
  function walk(p, r = 28) {
    check(p, 'alvo ausente');
    for (let n = 0; n < 14 && distance(p, state) > r; n++) {
      const path = findPath(p, r - 8);
      check(path, 'sem rota a ' + JSON.stringify([p.x, p.y]));
      for (let v of path.flatMap((v) => [v, v, v])) {
        const dx = v.x - state.x,
          dy = v.y - state.y;
        if (Math.hypot(dx, dy) > 32) break;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 4) continue;
        Object.assign(keys, { left: dx < -4, right: dx > 4, up: dy < -4, down: dy > 4 });
        frame();
        if (runtime.enemies.some((e) => !e.dead && distance(e, state) < 110)) strike();
        if (distance(p, state) <= r) break;
      }
    }
    resetKeys();
    check(distance(p, state) < r + 3, 'longe do alvo ' + p.x + ',' + p.y);
  }
  function use(p, r) {
    walk(p, r);
    action('interact');
    talk();
    if (runtime.resting) action('interact');
  }
  const npc = (id) =>
    use(
      areaDef().npcs.find((n) => n.id === id),
      44,
    );
  function go(id) {
    const a = areaDef();
    use(
      [a.portal, a.portal2, ...(a.exits || [])].find((e) => e?.to === id),
      44,
    );
    check(state.area === id, 'não entrou em ' + id);
    log.push(id);
    if (areaDef().campfire && distance(areaDef().campfire, state) < 400) use(areaDef().campfire, 48);
  }
  function fight() {
    let e = runtime.boss;
    check(e, 'chefe ausente');
    for (let i = 0; i < 2700 && !e.dead; i++) {
      const dx = e.x - state.x,
        dy = e.y - state.y,
        d = distance(e, state);
      if (d > 116 || !clearLine(e, state)) {
        walk(e, 80);
        continue;
      }
      let horizontal = Math.abs(dx) > Math.abs(dy);
      if (runtime.atkCd <= 0) {
        const k = horizontal ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
        keys[k] = true;
        frame();
        resetKeys();
        strike();
      }
      if (e.mode === 'preparo' && e.wait < 0.22 && runtime.dashCd <= 0 && state.energy >= 16) action('dodge');
      if (runtime.skillCd <= 0 && state.energy > 40) action('owl');
      frame();
    }
    check(e.dead, 'chefe vivo');
    resetKeys();
    if (e.type === 'vael') {
      talk();
      check(tab === 'Créditos', 'sem créditos');
      closePanel();
      return;
    }
    for (let i = 0; i < 83; i++) frame();
    talk();
    check(state.defeated[e.type], e.type);
  }
  function solve() {
    for (let n of orders[state.area]) {
      let s = areaDef().sites.find((p) => p.num == n);
      walk(s);
      if (['pantano', 'santuario'].includes(state.area)) action('owl');
      else action('interact');
      talk();
    }
    check(state.side[state.area], 'selos');
  }
  talk();
  npc('yume');
  for (let f of areaDef().flowers) use(f, 47);
  check(state.flowers === 3, 'flores');
  npc('tatsuya');
  go('campos');
  npc('lari');
  action('swap');
  check(state.activeChar === 'lari', 'troca');
  action('owl');
  go('village');
  action('swap');
  go('forest');
  for (let t of areaDef().torches) {
    walk(t, 55);
    while (runtime.skillCd > 0 || state.energy < 20) frame();
    action('owl');
    talk();
  }
  check(state.torches === 3, 'tochas');
  go('templepath');
  for (let s of areaDef().sites.filter((s) => s.kind === 'rune')) use(s);
  go('temple');
  for (let c of ['amber', 'blue', 'green']) use(areaDef().sites.find((s) => s.color === c));
  check(state.doorOpen, 'porta');
  fight();
  check(state.seed, 'semente');
  go('cripta');
  go('vale');
  use(areaDef().sites.find((s) => s.flag === 'cartoVista'));
  go('bosque');
  fight();
  go('vale');
  go('miralume');
  npc('cartografo');
  check(state.hasMap, 'mapa');
  go('rota');
  go('caverna');
  npc('filhote');
  go('rota');
  npc('pescadora');
  go('lago');
  use(areaDef().sites.find((s) => s.flag === 'ilhaOpen'));
  go('ilha');
  go('lago');
  fight();
  go('mina');
  use(areaDef().sites.find((s) => s.flag === 'minaGate'));
  fight();
  go('galerias');
  go('montanhas');
  go('ponte');
  go('observatorio');
  for (let s of areaDef().sites.filter((s) => s.kind === 'lantern')) use(s);
  fight();
  go('auralis');
  go('jardins');
  solve();
  go('biblioteca');
  solve();
  npc('sylwen');
  go('auralis');
  go('subsolo');
  solve();
  fight();
  go('noctel');
  npc('kael');
  fight();
  go('cinzas');
  fight();
  go('pantano');
  action('swap');
  solve();
  action('swap');
  fight();
  go('porto');
  npc('nerion');
  check(tab === 'A maré de Nerion', 'escolha');
  page.querySelectorAll('button')[Number(alternative)].click();
  go('costa');
  fight();
  go('fortaleza');
  solve();
  fight();
  go('santuario');
  npc('aelora');
  solve();
  fight();
  go('eclipse');
  fight();
  go('palacio');
  solve();
  fight();
  go('coracao');
  npc('vaelthar');
  fight();
  check(state.won && !runtime.paused, 'pós-jogo');
  for (const sceneKey of ['fio', 'sino', 'lista', 'margem', 'jardim'])
    check(state.side['scene_' + sceneKey], sceneKey);
  check(state.choices.ending === (alternative ? 'janelas' : 'mesa'), 'epílogo');
  go('palacio');
  // Ensaio isolado. Acesso direto a cada ambiente após os créditos.
  // Dentro de cada mapa, usa a colisão, os comandos e os alvos reais.
  function revisit() {
    function arrive(k) {
      enterArea(k);
      if (state.activeChar !== 'lia') {
        for (let i = 0; i < 22 && runtime.swapCd > 0; i++) frame();
        action('swap');
      }
      if (areaDef().campfire && state.hp < state.maxHp * 0.7) use(areaDef().campfire, 48);
    }
    function battle(e) {
      for (let i = 0; i < 2700 && !e.dead; i++) {
        if (distance(state, e) > 96 || !clearLine(state, e)) walk(e, 64);
        if (e.dead) break;
        const dx = e.x - state.x,
          dy = e.y - state.y;
        if (runtime.atkCd <= 0) {
          const key = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
          keys[key] = true;
          frame();
          resetKeys();
          strike();
        }
        if (e.mode === 'preparo' && e.wait < 0.22 && runtime.dashCd <= 0 && state.energy >= 16)
          action('dodge');
        if (runtime.skillCd <= 0 && state.energy > 40) action('owl');
        frame();
      }
      check(e.dead, e.type);
      talk();
    }
    if (alternative) {
      // Aceita antes de coletar as memórias. Reabre o save antes de cobrar.
      for (const [i, [k]] of jobs.entries()) {
        arrive(k);
        npc('job' + i);
        check(state.contracts[i] === 'ativa', 'aceite ' + i);
      }
      startGame(true);
      check(Object.keys(state.contracts).length === 34, 'pedidos após recarga');
    }
    window.collect = () => {
      arrive('campos');
      for (const e of runtime.enemies) if (e.type === 'slimeRoxo' && !e.dead) battle(e);
      for (const [k, a] of Object.entries(AREAS)) {
        if (!a.chests?.length) continue;
        arrive(k);
        for (const [i, c] of a.chests.entries()) {
          if (!flagList('chests').includes(i)) use(c, 49);
          check(flagList('chests').includes(i), 'baú ' + i);
        }
      }
      arrive('miralume');
      npc('ferreiroM');
      for (const [i, [x, y]] of roomPoints.entries()) {
        arrive('room' + i);
        walk({ x, y }, 112);
        action('owl');
        talk();
        check(state.side['sealRoom' + i], 'selo ' + i);
      }
      arrive('auralis');
      npc('curadora');
      for (let i = 0; i < 3; i++) page.querySelectorAll('button')[i].click();
      closePanel();
      arrive('lago');
      use({ x: 411, y: 1053 }, 44);
      window.visitShop = () => {
        closePanel();
        arrive('room1');
        npc('room1');
      };
      return records();
    };
    for (const [k, [x, y]] of Object.entries(echoes)) {
      arrive(k);
      if (areaDef().trial) fight();
      for (const s of areaDef().sites || []) {
        if (
          s.item === 'Caixa de Ferramentas' ||
          ['criptaSecret', 'ponteRota', 'galeriaPonte'].includes(s.flag) ||
          (s.kind === 'lantern' && k === 'bosque')
        )
          use(s);
      }
      if (k === 'galerias') npc('mineiro');
      for (const e of runtime.enemies) {
        if (['boar', 'book', 'fraggolem'].includes(e.type) && !state.kills[e.type]) battle(e);
      }
      if (state.secrets[k]) continue;
      if (['campos', 'ponte', 'noctel', 'pantano', 'palacio'].includes(k)) {
        for (let i = 0; i < 22 && runtime.swapCd > 0; i++) frame();
        action('swap');
      }
      walk({ x, y }, 130);
      action('owl');
      talk();
      check(state.secrets[k], 'eco de ' + k);
    }
    arrive('room8');
    npc('room8');
    arrive('room1');
    npc('room1');
    Array.from(page.querySelectorAll('article'))
      .find((c) => c.textContent.includes('Orvalho'))
      .querySelector('button')
      .click();
    closePanel();
    const deliveries = Array.from(jobs.entries());
    if (alternative) deliveries.reverse();
    for (const [i, [k]] of deliveries) {
      arrive(k);
      if (!alternative) npc('job' + i);
      check(state.contracts[i] === 'ativa', 'ativação ' + i);
      npc('job' + i);
      check(state.contracts[i] === 'feita', 'entrega ' + i);
      const coins = state.coins,
        amount = state.inv[gift(i)];
      npc('job' + i);
      check(state.coins === coins && state.inv[gift(i)] === amount, 'duplicação ' + i);
    }
    // Equipa as recompensas que ganhou na jornada antes da prova de três ondas.
    category = '';
    inventory();
    for (const cat of ['Espada', 'Armadura', 'Amuleto', 'Anel', 'Relíquia']) {
      const best = gear.filter((k) => ITEMS[k].category === cat && state.inv[k]).pop();
      check(best, 'sem equipamento de ' + cat);
      if (state.equip[cat] !== best) {
        Array.from(page.querySelectorAll('article'))
          .find((c) => c.querySelector('h4').textContent.startsWith(best + ' ×'))
          .querySelector('button')
          .click();
      }
      check(state.equip[cat] === best, 'equipar ' + best);
    }
    closePanel();
    for (const [i, circuit] of circuits.entries()) {
      arrive('room3');
      arenaMenu();
      page.querySelectorAll('article button')[i].click();
      const counts = JSON.stringify(state.kills);
      for (let j = 0; j < 14 && runtime.arena; j++) {
        const e = runtime.enemies.find((e) => !e.dead);
        if (e) battle(e);
        else for (let n = 0; n < 27; n++) frame();
      }
      check(!runtime.arena && state.side['trial' + i] && state.inv[gear[circuit[3]]], 'arena ' + i);
      check(JSON.stringify(state.kills) === counts, 'arena alterou o bestiário');
    }
    return [
      Object.keys(state.secrets).length,
      Object.keys(state.contracts).length,
      Object.keys(state.defeated).length,
      circuits.map((_, i) => state.side['trial' + i]),
    ];
  }
  window.revisit = revisit;
  window.coast = () => {
    const changeHero = (name) => {
      if (state.activeChar !== name) {
        for (let i = 0; i < 22 && runtime.swapCd > 0; i++) frame();
        action('swap');
      }
    };
    const activate = (i, name) => {
      if (name) changeHero(name);
      const target = shore[state.area][i];
      walk(target, 55);
      action(name ? 'owl' : 'interact');
      talk();
      check(state.side[target.key === 'sluice' ? 'highTide' : target.key], target.key);
    };
    enterArea('lago');
    go('varzea');
    npc('iara');
    activate(1, 'lari');
    activate(0);
    activate(2, 'lia');
    go('vale');
    enterArea('porto');
    go('avesso');
    npc('dario');
    activate(0, 'lia');
    activate(1, 'lari');
    changeHero('lia');
    fight();
    go('porto');
    return readSave().state.defeated.bordador;
  };
  return { log, ticks, level: state.level, seconds: state.playSeconds, bosses: Object.keys(state.defeated) };
}
// Casos isolados com estados controlados, separados da travessia.
function invariants() {
  function check(v, label) {
    if (!v) throw Error(label);
  }
  startGame();
  options.speed = 0;
  const skip = () => {
    while (runtime.dialogue) advanceDialogue();
  };
  skip();
  const v = areaDef();
  state.hp -= 50;
  const drinks = state.potions;
  action('heal');
  const healed = readSave().state;
  check(
    healed.hp === state.maxHp - 10 &&
      healed.potions === drinks - 1 &&
      healed.inv['Poção de cura'] === drinks - 1,
    'cura rápida',
  );
  grant('Poção de cura');
  consume('Poção de cura');
  check(state.hp === state.maxHp && state.potions === drinks - 1, 'cura na mochila');
  Object.assign(state, v.flowers[0]);
  interact();
  check(!state.flowers, 'colheita prematura');
  Object.assign(state, v.chests[0]);
  interact();
  const coins = state.coins;
  interact();
  check(coins === state.coins, 'baú duplicado');
  const copy = JSON.parse(encodeSave());
  delete copy.version;
  delete copy.state.skills;
  copy.state.bossDead = true;
  check(validateSave(JSON.stringify(copy)).state.seed, 'entrega da Semente');
  for (const id of Object.keys(AREAS)) {
    enterArea(id);
    if (id === 'auralis')
      check(exitLockReason(AREAS.auralis.exits.find((e) => e.to === 'subsolo')), 'portão precoce');
    const before = runtime.enemies.length;
    if (before) {
      const e = runtime.enemies[0];
      const t = state.coins;
      if (clearLine(state, e) && ready(e)) {
        damageEnemy(e, e.hp * 12);
        const after = state.coins;
        damageEnemy(e, 100);
        check(after === state.coins && after > t, 'espólio duplicado');
      }
    }
    skip();
  }
  enterArea('temple');
  check(!clearLine({ x: 1152, y: 570 }, { x: 1152, y: 490 }), 'porta sem colisão');
  fire({ x: 1152, y: 570 }, -Math.PI / 2, 350, 1);
  for (let i = 0; i < 8; i++) projectileTick(0.04);
  check(!runtime.bullets.length, 'tiro atravessou porta');
  const old = runtime.boss.hp;
  damageEnemy(runtime.boss, 1000);
  check(old === runtime.boss.hp, 'guardião fora da arena');
  enterArea('campos');
  state.lariMet = true;
  swapChar();
  attack();
  check(!runtime.bullets.some(e=>e.ally),'disparo prematuro');
  for(let i=0;i<5;i++)update(.04);
  check(
    runtime.bullets.some((e) => e.ally),
    'magia',
  );
  enterArea('forest');
  check(!runtime.bullets.length && petActive(), 'transição');
  const en = state.energy;
  dodge();
  check(runtime.dash && state.energy < en, 'esquiva');
  const pts = state.points;
  skills();
  page.querySelector('.grid button').click();
  check(knows('corte') && state.points === pts - 1, 'talento');
  closePanel();
  grant(gear[0]);
  category = '';
  inventory();
  page.querySelector('.grid button').click();
  check(bonus('Espada') > 0, 'equipamento');
  closePanel();
  saveGame();
  const saved = readSave();
  check(
    saved.state.activeChar === 'lari' &&
      saved.state.equip.Espada === gear[0] &&
      saved.state.skills.includes('corte'),
    'gravação',
  );
  enterArea('village');
  runtime.hitCd = 0;
  hurtPlayer(100000);
  check(runtime.over && readSave().state.hp > 0, 'morte apagou arquivo');
  $('btn-end-restart').click();
  check(playing() && state.hp === state.maxHp, 'retomada');
  for (let dir of ['up', 'left', 'right', 'down'])
    for (let f = 0; f < 4; f++) {
      check(
        IMG['lari-attack-' + dir + '-' + f] &&
          IMG['lari-walk-' + dir + '-' + f] &&
          IMG['sheep-atk-' + dir + '-' + f],
        'quadro ausente ' + dir,
      );
      for (let mode of ['idle', 'walk', 'run']) check(frameFor(mode, dir, f)?.width, 'movimento');
    }
  for (let [i, type] of artOrder.entries()) {
    const img = IMG[ENEMY_DEFS[type].art];
    check(img?.width && img.height, type);
    if (i < 36) check(IMG['lunges' + i]?.width, 'ataque ' + type);
  }
  return true;
}
