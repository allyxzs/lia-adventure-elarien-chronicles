'use strict';
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function placeActors() {
  runtime.flow = [];
  const a = areaDef(),
    used = [
      ...(a.exits || []),
      ...(a.sites || []),
      ...(a.chests || []),
      a.campfire,
      a.portal,
      a.portal2,
      ...(a.flowers || []),
    ].filter(Boolean);
  for (const n of a.npcs || []) {
    n.home ??= { x: n.x, y: n.y };
    const origin = n.home;
    let p = safePoint(origin.x, origin.y);
    for (let j = 0; j < 65 && used.some((u) => distance(p, u) < 106); j++)
      p = safePoint(
        origin.x + Math.cos(j * 2.4) * 25 * Math.sqrt(j + 1),
        origin.y + Math.sin(j * 2.4) * 25 * Math.sqrt(j + 1),
      );
    Object.assign(n, p, { baseX: p.x, baseY: p.y, dir: 'down', walk: false, busy: null });
    used.push(n);
  }
  for (let e of runtime.enemies) {
    const d = ENEMY_DEFS[e.type],
      m = (1 + state.cycle * 0.32) * difficulty().hp;
    e.maxHp = e.hp = Math.round(d.hp * m);
    e.dmg = Math.round(d.dmg * (1 + state.cycle * 0.32) * difficulty().damage);
    Object.assign(e, safePoint(e.x, e.y, enemyBox(e)));
    Object.assign(e, {
      home: { x: e.x, y: e.y },
      style: d.style,
      phaseNo: 1,
      mode: 'patrulha',
      turn: 0,
      wait: 0,
      step: 0,
    });
  }
}
function walkNPCs(dt) {
  const actors = areaNPCs(),
    night = isNight();
  for (const n of actors) {
    const near = distance(n, state) < 112;
    const t = runtime.time + (n.face ?? n.baseX % 23);
    n.walk = false;
    n.busy = null;
    if (near) {
      n.dir =
        Math.abs(state.y - n.y) > Math.abs(state.x - n.x)
          ? state.y > n.y
            ? 'down'
            : 'up'
          : state.x > n.x
            ? 'right'
            : 'left';
      continue;
    }
    const watch = ['tatsuya', 'kael', 'guarda'].includes(n.id);
    const shop = n.service || n.id === 'ferreiroM' || n.id === 'comercianteM';
    const work =
      n.service === 'forge' || n.id === 'ferreiroM'
        ? 'forge'
        : n.service === 'potions'
          ? 'brew'
          : shop || n.id === 'sylwen'
            ? 'notes'
            : n.id === 'lari' || n.id === 'yume'
              ? 'garden'
              : null;
    if (night && !watch) {
      n.busy = 'rest';
      continue;
    }
    if (work && (shop || t % 13 > 8)) {
      n.busy = work;
      continue;
    }
    if (n.id === 'filhote' || (!watch && t % 11 > 8)) continue;
    const phase = Math.floor(t / (watch ? 3.8 : 5)) % 4;
    const offset = (
      watch
        ? [
            [35, 0],
            [20, 32],
            [-35, 0],
            [0, -30],
          ]
        : [
            [20, -14],
            [0, 19],
            [-21, 9],
            [0, 0],
          ]
    )[phase];
    const dx = n.baseX + offset[0] - n.x,
      dy = n.baseY + offset[1] - n.y;
    const d = Math.hypot(dx, dy);
    if (d < 2) continue;
    const factor = Math.min(1, ((watch ? 28 : 17) * dt) / d);
    const q = { x: n.x + dx * factor, y: n.y + dy * factor };
    if (areaDef().chests?.some((c) => distance(q, c) < 104)) continue;
    if (collides(q.x, q.y, PLAYER_BOX) || actors.some((o) => o !== n && distance(o, q) < 81)) continue;
    n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    Object.assign(n, q, { walk: true });
  }
}
function skipBossIntro() {
  const b = runtime.bossIntro;
  if (!b || b.dead || b !== runtime.boss || b.mode !== 'alerta' || b.wait <= 0) return false;
  // O balão de ação do cenário já anuncia uma interação. A introdução
  // continua pulável quando não há outro alvo ao alcance.
  if (nearestInteractable()) return false;
  runtime.bossIntro = null;
  b.wait = 0;
  return true;
}
function ready(e) {
  if (e.type === 'bordador') return state.side.mirrorA && state.side.mirrorB;
  if (e.type === 'bossanc') return state.doorOpen;
  if (e.type === 'quartzboss') return state.side.minaGate;
  if (e.type === 'griffinboss') return state.side.obsGate;
  if (e.type === 'vael') return state.side.vaelthar;
  return true;
}
function dodge() {
  if (runtime.dashCd > 0 || state.energy < 16) return toast(ptBR.encounters_esquiva_espere_ou_recupere_energia);
  cancelSwing();
  runtime.evade = 0.27;
  state.energy -= 16;
  flowEffect('poeira', state, '#adc4df', 0.23);
  sfx.dash();
  runtime.dashCd = 0.72;
  runtime.hitCd = Math.max(0.34, runtime.hitCd);
  if (state.activeChar === 'lia' && knows('raiz')) runtime.root = { x: state.x, y: state.y, life: 2 };
  if (state.activeChar === 'lari' && knows('reflexo'))
    for (let b of runtime.bullets)
      if (!b.ally && distance(b, state) < 140 && clearLine(state, b)) {
        b.ally = true;
        b.hero = 'lari';
        b.vx *= -1;
        b.vy *= -1;
      }
  const [x, y] = heading();
  runtime.dash = { x, y, life: 0.17 };
}
function heading(dir = state.dir) {
  return { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir];
}
function tickSkills(dt) {
  tickFlow(dt);
  if (runtime.arena?.advance) {
    runtime.arena.advance -= dt;
    if (runtime.arena.advance <= 0) {
      delete runtime.arena.advance;
      nextWave();
    }
  }
  for (let k of [
    'counter',
    'evade',
    'ward',
    'duet',
    'hurt',
    'skillCd',
    'dashCd',
    'slow',
    'fury',
    'comboT',
    'swapCd',
    'gesture',
  ])
    runtime[k] = Math.max(0, (runtime[k] || 0) - dt);
  if (runtime.dash?.life > 0) {
    const d = runtime.dash;
    const travel = 660 * Math.min(d.life, dt);
    d.life -= dt;
    moveEntity(state, d.x * travel, d.y * travel, PLAYER_BOX);
    burst(state.x, state.y - 8, '#cdeeee', 2);
  }
  if (runtime.root?.life > 0) {
    const r = runtime.root;
    r.life -= dt;
    for (let e of runtime.enemies) if (!e.dead && distance(e, r) < 78 && !patterns[e.type]) e.stun = 0.6;
  }
  walkNPCs(dt);
  tickEcho(dt);
  if (state.playSeconds - lastSave >= 20) {
    lastSave = state.playSeconds;
    saveGame();
  }
}
function fire(source, angle, speed, dmg, ally = false, life = 2.6) {
  runtime.bullets.push({
    x: source.x,
    y: source.y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    life,
    dmg,
    ally,
    hit: new Set(),
    type: source.type,
    hero: ally ? state.activeChar : null,
  });
  return runtime.bullets.at(-1);
}
function projectileTick(dt) {
  for (let b of runtime.bullets) {
    if (runtime.over || !runtime.bullets.length) return;
    const steps = Math.max(1, Math.ceil((Math.hypot(b.vx, b.vy) * dt) / 6));
    const end = { x: b.x + b.vx * dt, y: b.y + b.vy * dt };
    const touchesWall = !clearLine(b, end);
    for (let i = 0; i < steps && b.life > 0; i++) {
      const ox = b.x,
        oy = b.y;
      b.x += (b.vx * dt) / steps;
      b.y += (b.vy * dt) / steps;
      b.life -= dt / steps;
      if (collides(b.x, b.y) || (touchesWall && !clearLine({ x: ox, y: oy }, b))) {
        b.life = 0;
        break;
      }
      if (b.ally) {
        for (let e of runtime.enemies)
          if (!e.dead && ready(e) && !b.hit.has(e) && distance(e, b) < e.r + 10 && clearLine(b, e)) {
            damageEnemy(e, b.dmg, b);
            if (b.chain) prismLeap(b, e);
            b.hit.add(e);
            if (b.charged) {
              burst(b.x, b.y - 20, '#ffbd4f', 14);
              for (const other of runtime.enemies) {
                if (other.dead || b.hit.has(other) || distance(b, other) > 100 || !clearLine(b, other))
                  continue;
                damageEnemy(other, b.dmg * 0.4, b);
                b.hit.add(other);
              }
              b.life = 0;
              break;
            }
            if (!knows('eco')) {
              b.life = 0;
              break;
            }
          }
      } else if (runtime.echo?.hp && distance(runtime.echo, b) < 25) {
        const a = runtime.echo;
        b.life = 0;
        a.hit = 0.32;
        a.hp--;
        if (!a.hp) a.life = 0.85;
        burst(a.x, a.y - 22, '#93ffff', 6);
      } else if (distance(state, b) < 23 && clearLine(state, b)) {
        hurtPlayer(b.dmg, true);
        b.life = 0;
      }
    }
  }
  runtime.bullets = runtime.bullets.filter((b) => b.life > 0);
}
function steer(e, x, y, speed, dt) {
  if (!patterns[e.type]) {
    // Repulsão local só afeta a navegação, nunca a mira de um ataque anunciado.
    const scale = Math.max(1, Math.hypot(x, y));
    x /= scale;
    y /= scale;
    for (const other of runtime.enemies) {
      if (other === e || other.dead) continue;
      const d = distance(e, other),
        space = e.r + other.r + 10;
      if (d >= space) continue;
      const f = 1.55 * (1 - d / space);
      x += f * (d ? (e.x - other.x) / d : Math.cos(e.phase));
      y += f * (d ? (e.y - other.y) / d : Math.sin(e.phase));
    }
  }
  const angle = Math.atan2(y, x),
    v = dt * speed,
    box = enemyBox(e);
  for (let turn of [0, 0.65, -0.65, 1.25, -1.25, 1.6, -1.6]) {
    const off = turn * (e.turnSide || 1);
    const dx = Math.cos(angle + off) * v,
      dy = Math.sin(angle + off) * v;
    if (!collides(e.x + dx, e.y + dy, box)) {
      if (turn < 0) e.turnSide = -(e.turnSide || 1);
      e.x += dx;
      e.y += dy;
      e.moving = true;
      e.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      e.dir8 = dir8Of(dx, dy);
      return;
    }
  }
}
function zone(x, y, r, hole = 0) {
  return { x, y, r, hole };
}
function telegraph(e, kind) {
  e.kind = kind;
  e.longOpening = false;
  e.rush = null;
  if (patterns[e.type]) sfx.warning();
  e.mode = 'preparo';
  e.wait = (kind === 'mordida' ? 0.38 : 0.83) * difficulty().warning;
  e.prepT = e.wait;
  const { x, y } = state;
  e.aim = Math.atan2(y - e.y, x - e.x);
  e.face = Math.abs(x - e.x) > Math.abs(y - e.y) ? (x > e.x ? 'right' : 'left') : y > e.y ? 'down' : 'up';
  e.dir8 = dir8Of(x - e.x, y - e.y);
  e.zones = [];
  const z = (r, h = 0) => zone(e.x, e.y, r, h);
  switch (kind) {
    case 'costura':
    case 'renda': {
      const cross = kind === 'renda';
      e.wait = e.prepT = 1.25 * difficulty().warning;
      for (let i = -4; i <= 4; i++) {
        e.zones.push(zone(x + i * 69, y + i * 42, 46));
        if (cross && i !== 0) e.zones.push(zone(x - i * 69, y + i * 42, 46));
      }
      break;
    }
    case 'mordida':
      e.zones = [z(e.r + 52)];
      break;
    case 'abalo':
    case 'escudo':
      e.zones = [z(175)];
      break;
    case 'raízes':
      e.zones = [zone(x, y, 72), zone(x + 118, y, 58), zone(x - 118, y, 58)];
      break;
    case 'queda':
      e.zones = [zone(x, y, 78), zone(x, y - 130, 70), zone(x, y + 130, 70)];
      break;
    case 'onda':
      e.zones = [-2, -1, 0, 1, 2].map((i) => zone(x + i * 114, y, 66));
      break;
    case 'corrente':
      e.zones = [-2, -1, 0, 1, 2].map((i) => zone(x, y + i * 115, 66));
      break;
    case 'eclipse':
      e.zones = [z(310, 92)];
      break;
    case 'eco':
      e.zones = [zone(x, y, 92), zone(e.x * 2 - x, e.y * 2 - y, 92)];
      break;
    case 'aurora':
      e.zones = [z(200, 76), zone(x, y, 54)];
      break;
    case 'teia':
      e.zones = [zone(x, y, 76), zone(x - 80, y + 65, 42), zone(x + 80, y - 65, 42)];
      break;
    case 'carga':
    case 'bote':
    case 'salto':
      prepareRush(e);
      break;
    case 'cruz':
      e.zones = [z(105)];
      break;
    default:
      regionalZones(e);
  }
  if (e.type === 'trunk') e.wait = e.prepT = 1.06 * difficulty().warning;
  e.warningDuration = e.wait;
  // As poses de raiz e de disparo consultam estes relógios no templo.
  if (e.type === 'bossanc' && (kind === 'raízes' || kind === 'espinheiro')) e.rootT = e.wait;
  if (e.type === 'spirit') e.shootT = e.wait;
}
function release(e) {
  const k = e.kind,
    shoot = (n, span, offset = e.aim) => {
      for (let i = 0; i < n; i++) fire(e, offset + (i - (n - 1) / 2) * span, 205 + e.phaseNo * 17, e.dmg);
    };
  // Uma mesma área pode conter vários círculos sobrepostos. Um só contato
  // impede que a sobreposição atravesse barreiras ou conte duas esquivas.
  let contact = false;
  if (!e.rush)
    for (const z of e.zones) {
      const d = distance(z, state);
      if (!contact && d <= z.r && d >= z.hole && clearLine(e, state)) {
        contact = true;
        const before = state.hp;
        hurtPlayer(e.dmg, k !== 'mordida');
        if (state.hp < before && ['raízes', 'corrente', 'teia', 'espinheiro'].includes(k)) runtime.slow = 1.8;
      }
      burst(z.x, z.y, flowTints[e.type] || '#ffab71', 10);
    }
  if (e.longOpening) beep(95, 0.18, 'triangle', 0.13);
  if (runtime.over) return;
  if (k === 'leque' || k === 'corrente') shoot(5, 0.25);
  if (k === 'raio') shoot(1, 0);
  if (k === 'cruz') shoot(4, Math.PI / 2, e.turn * 0.35);
  if (['espiral', 'anel', 'aurora'].includes(k))
    shoot(k === 'anel' ? 8 : 12, (Math.PI * 2) / (k === 'anel' ? 8 : 12), e.turn * 0.43);
  if (k === 'eco') {
    const target = safePoint(2 * state.x - e.x, 2 * state.y - e.y, enemyBox(e));
    if (clearLine(state, target)) Object.assign(e, target);
  }
  e.mode = 'golpe';
  e.rootT = e.shootT = 0;
  e.wait = 0.32;
  e.atkT = e.atkDur = k === 'salto' ? 0.5 : 0.36;
  e.atkCd = 1;
  e.turn++;
  e.prepT = 0;
  e.zones = [];
}
function think(e, dt) {
  const d = distance(e, state),
    boss = patterns[e.type],
    visible = d < 610 && clearLine(e, state);
  if (e.rush && !['golpe', 'preparo'].includes(e.mode)) {
    e.rush = null;
    e.hopHeight = 0;
  }
  e.wait -= dt;
  e.moving = false;
  if (!ready(e)) return;
  if (boss) {
    if (runtime.bossIntro === e && (e.wait <= 0 || e.mode !== 'alerta')) runtime.bossIntro = null;
    const phase = 1 + Math.min(boss.length - 4, Math.floor((1 - e.hp / e.maxHp) * (boss.length - 3)));
    if (e.phaseNo !== phase) {
      e.phaseNo = phase;
      e.enraged = true;
      e.phaseFlash = 0.7;
      e.rush = null;
      flowEffect('onda', e, flowTints[e.type] || '#dfa7ff', 0.55);
      e.prepT = 0;
      e.mode = 'alerta';
      e.wait = 0.7;
      e.zones = [];
      e.turn = 0;
      burst(e.x, e.y, '#d6aeff', 20);
      toast(e.name + ptBR.encounters_fase + phase);
    }
  }
  if (e.rootT) e.rootT = e.mode === 'preparo' ? e.wait : 0;
  if (e.shootT) e.shootT = e.mode === 'preparo' ? e.wait : 0;
  if (e.mode === 'preparo') {
    e.prepT = e.wait;
    if (e.wait <= 0) release(e);
    return;
  }
  if (e.mode === 'golpe') {
    if (e.rush) stepRush(e, dt);
    if (e.wait <= 0) {
      e.mode = 'recuperação';
      e.wait = boss ? 1.06 : e.kind === 'carga' ? 1.45 : 0.66;
      if (e.longOpening) e.wait += 0.46;
      if (e.style === 'voo' || e.style === 'teia') e.withdraw = 0.42;
    }
    return;
  }
  if (e.mode === 'recuperação' && e.wait > 0) return;
  if (!boss && (distance(e, e.home) > 460 || (e.mode === 'retorno' && distance(e, e.home) > 90))) {
    e.mode = 'retorno';
    e.last = null;
    e.seen = false;
    steer(e, e.home.x - e.x, e.home.y - e.y, Math.max(78, e.speed), dt);
    return;
  }
  if (visible && d < (boss ? 540 : 335)) {
    e.last = { x: state.x, y: state.y };
    e.search = 2.2;
  } else e.search = (e.search || 0) - dt;
  if (!e.last || e.search <= 0) {
    if (boss) {
      e.mode = 'repouso';
      if (distance(e, e.home) > 72) steer(e, e.home.x - e.x, e.home.y - e.y, e.speed, dt);
      return;
    }
    e.seen = false;
    e.step += dt;
    e.mode = e.step % 6 < 2 ? 'repouso' : 'patrulha';
    if (e.mode === 'patrulha') {
      let x = e.home.x + 75 * Math.cos(e.step * 0.65 + e.phase) - e.x,
        y = e.home.y + 64 * Math.sin(e.step * 0.65) - e.y;
      if (Math.hypot(x, y) > 12) steer(e, x, y, 40, dt);
    }
    return;
  }
  if (!e.seen) {
    e.seen = true;
    e.mode = 'alerta';
    e.wait = boss ? 1.25 : 0.34;
    if (boss) {
      sfx.boss();
      runtime.bossIntro = e;
    }
    return;
  }
  if (e.mode === 'alerta' && e.wait > 0) return;
  let dx = e.last.x - e.x,
    dy = e.last.y - e.y;
  if (!visible) {
    e.mode = 'investiga';
    steer(e, dx, dy, e.speed, dt);
    return;
  }
  if (e.withdraw > 0) {
    e.mode = 'recuo';
    e.withdraw = Math.max(0, e.withdraw - dt);
    const side = e.turn % 2 ? 1 : -1;
    if (e.style === 'teia') steer(e, -dx * 0.25 - dy * side, -dy * 0.25 + dx * side, e.speed, dt);
    else steer(e, -dx, -dy, e.speed * 1.7, dt);
    return;
  }
  if (e.style === 'guarda' && distance(e, e.home) > 240) {
    steer(e, e.home.x - e.x, e.home.y - e.y, e.speed, dt);
    return;
  }
  if (((e.style === 'magia' && d < 125) || (e.style === 'voo' && e.atkCd > 0)) && e.wait > -0.45) {
    e.mode = 'recuo';
    steer(e, -dx, -dy, e.speed * 1.6, dt);
    return;
  }
  const jumping = ['slime', 'slimeRoxo', 'mushjump', 'glassfrog'].includes(e.type);
  if (
    d <
      (boss
        ? 345
        : ['carga', 'teia'].includes(e.style)
          ? 220
          : e.style === 'magia'
            ? 290
            : e.style === 'voo'
              ? 180
              : jumping
                ? 117
                : e.type === 'trunk'
                  ? 130
                  : e.r + 42) &&
    e.atkCd <= 0
  ) {
    let kind = boss
      ? boss[2 + e.phaseNo]
      : e.style === 'magia'
        ? 'raio'
        : e.style === 'voo'
          ? 'bote'
          : e.style === 'guarda'
            ? 'abalo'
            : 'mordida';
    if (['teia', 'carga'].includes(e.style)) kind = e.style;
    if (boss && e.turn % 3 === 2) kind = boss[3];
    if (boss) kind = regionStrike(e, kind);
    if (jumping) kind = 'salto';
    if (e.type === 'trunk' && e.turn % 2) kind = 'raízes';
    if (kind === 'escudo' && d > 165) kind = 'leque';
    if (
      !boss &&
      runtime.enemies.some(
        (o) => o !== e && !o.dead && o.mode === 'preparo' && o.wait > 0.16 && distance(e, o) < 98,
      )
    ) {
      e.mode = 'alerta';
      e.wait = 0.17;
      return;
    }
    telegraph(e, kind);
    return;
  }
  e.mode = 'perseguição';
  if (e.style === 'teia' || e.type === 'spirit' || e.type === 'lumespirit') {
    const sidestep =
      e.style === 'teia' ? (e.turn % 2 ? 0.82 : -0.82) : Math.sin(runtime.time * 3 + e.phase) * 0.86;
    dx -= dy * sidestep;
    dy += (state.x - e.x) * sidestep;
  }
  if (e.style === 'alcateia' && d > 105) {
    const side = Math.sin(e.phase) > 0 ? 1 : -1;
    dx += dy * side * 0.72;
    dy -= (state.x - e.x) * side * 0.72;
  }
  steer(e, dx, dy, e.speed * (e.enraged ? 1.25 : 1), dt);
}

// A projeção de um aliado pode absorver dois disparos. O NPC permanece no seu mapa.
function summonEcho() {
  const s = state.side,
    flags = [s.sylwen, s.kael, s.brew, state.choices.tide, s.aelora, state.won];
  const known = flags.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
  if (!known.length || runtime.echo) return;
  const face = known[(runtime.nextEcho || 0) % known.length];
  runtime.nextEcho = (runtime.nextEcho || 0) + 1;
  runtime.echo = {
    ...safePoint(state.x + 50, state.y - 16),
    face,
    hp: 2,
    life: 5,
    hit: 0,
    cast: 0,
    delay: 0.5,
  };
}
function tickEcho(dt) {
  const a = runtime.echo;
  if (!a) return;
  a.life -= dt;
  if (a.life <= 0) {
    runtime.echo = null;
    return;
  }
  if (!a.hp) return;
  a.hit -= dt;
  a.delay -= dt;
  a.cast -= dt;
  const target = runtime.enemies
    .filter((e) => !e.dead && ready(e) && distance(e, a) < 425 && clearLine(a, e))
    .sort((u, v) => distance(a, u) - distance(a, v))[0];
  if (!target) return;
  a.left = target.x < a.x;
  const angle = Math.atan2(target.y - a.y, target.x - a.x);
  if (distance(a, target) > 120)
    moveEntity(a, Math.cos(angle) * dt * 112, Math.sin(angle) * dt * 112, PLAYER_BOX);
  if (a.delay <= 0 && a.hit <= 0) {
    a.cast = 0.38;
    a.delay = 1.55;
    fire(a, angle, 360, 8 + state.level, true, 1.25);
    burst(a.x, a.y - 30, '#93ffff', 5);
  }
}
