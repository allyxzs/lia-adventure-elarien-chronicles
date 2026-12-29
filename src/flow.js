'use strict';

// Efeitos pertencem à arena atual. Somente a simulação avança o relógio.
function flowEffect(kind, p, tint, life, other) {
  const effects = (runtime.flow ??= []);
  if (effects.length >= (runtime.economy ? 10 : 32)) effects.shift();
  effects.push({ kind, x: p.x, y: p.y, tint, life, duration: life, tx: other?.x, ty: other?.y });
}
function tickFlow(dt) {
  const list = runtime.flow;
  if (!list) return;
  let n = 0;
  for (const mark of list) if ((mark.life -= dt) > 0) list[n++] = mark;
  list.length = n;
}
function cutCurtain() {
  let cut = false;
  for (const b of runtime.bullets) {
    if (b.ally || b.life <= 0 || distance(b, state) > 102 || !clearLine(b, state)) continue;
    b.life = 0;
    cut = true;
    flowEffect('estilhaço', b, '#9bf6fd', 0.25);
  }
  flowEffect('círculo', state, '#82ebff', 0.25);
  if (cut) beep(1060, 0.1, 'triangle', 0.08);
}
function prismLeap(b, source) {
  b.chain = false;
  let target,
    reach = 146;
  for (const e of runtime.enemies) {
    if (e === source || e.dead || !ready(e) || b.hit.has(e)) continue;
    const d = distance(source, e);
    if (d < reach && clearLine(source, e)) {
      reach = d;
      target = e;
    }
  }
  if (!target) return;
  b.hit.add(target);
  damageEnemy(target, b.dmg * 0.48, { x: source.x, y: source.y, hero: b.hero });
  flowEffect('prisma', source, '#ffd862', 0.32, target);
  beep(940, 0.15, 'sine', 0.1);
}

// A segunda ação de cada ciclo de fúria intercala um padrão regional.
// Vaelthar reapresenta as aberturas dos antigos guardiões ao longo das fases.
const flowBossMove = {
  bossanc: 'espinheiro',
  tideboss: 'ressaca',
  quartzboss: 'fratura',
  griffinboss: 'tesoura',
};
const flowTints = { bossanc: '#a4ef82', tideboss: '#68efff', quartzboss: '#ef92ff', griffinboss: '#fded92' };
function regionStrike(e, fallback) {
  if (e.phaseNo < 2 || e.turn % 3 !== 1) return fallback;
  if (e.type === 'vael')
    return ['espinheiro', 'ressaca', 'fratura', 'tesoura'][((e.turn - 1) / 3 + e.phaseNo - 2) % 4];
  return flowBossMove[e.type] || fallback;
}
function regionalZones(e) {
  const { x, y } = state;
  switch (e.kind) {
    case 'espinheiro': {
      e.zones.push(zone(e.x, e.y, 64));
      const spin = e.turn % 2 ? 0 : Math.PI / 4;
      for (let i = 0; i < 4; i++) {
        const t = spin + (i * Math.PI) / 2;
        e.zones.push(zone(e.x + Math.cos(t) * 135, e.y + Math.sin(t) * 135, 72));
      }
      break;
    }
    case 'ressaca':
      e.zones.push(zone(e.x, e.y, 252, 97));
      break;
    case 'fratura':
      for (let i = -3; i <= 3; i++) e.zones.push(zone(x + i * 73, y + i * (e.turn % 2 ? 58 : -58), 54));
      break;
    case 'tesoura': {
      const angle = e.aim + Math.PI / 2,
        u = Math.cos(angle),
        v = Math.sin(angle);
      for (let i = -3; i <= 3; i++)
        for (const side of [-1, 1]) {
          const width = side * (53 + Math.abs(i) * 18);
          e.zones.push(zone(x + i * 90 * u - width * v, y + i * 90 * v + width * u, 56));
        }
      break;
    }
    default:
      return;
  }
  e.wait = e.prepT = 1.16 * difficulty().warning;
  e.longOpening = true;
}

// O rastro anunciado termina antes do primeiro obstáculo. A trajetória
// fica travada até o impacto e não pode perseguir quem saiu da linha.
function prepareRush(e) {
  const hop = e.kind === 'salto',
    max = hop ? Math.min(90, distance(e, state)) : 240;
  const dx = Math.cos(e.aim),
    dy = Math.sin(e.aim),
    box = enemyBox(e);
  let travel = 0;
  for (let i = 1; i <= Math.ceil(max / 4); i++) {
    const d = Math.min(i * 4, max);
    if (collides(e.x + d * dx, e.y + d * dy, box)) break;
    travel = d;
  }
  const end = { x: e.x + dx * travel, y: e.y + dy * travel };
  e.rush = { x: e.x, y: e.y, dx, dy, travel, elapsed: 0, hit: false, hop };
  if (hop) {
    e.zones.push(zone(end.x, end.y, e.r + 32));
    e.wait = e.prepT = 0.44 * difficulty().warning;
  } else {
    const n = Math.max(1, Math.ceil(travel / 46));
    for (let i = 0; i <= n; i++)
      e.zones.push(zone(e.x + (dx * travel * i) / n, e.y + (dy * travel * i) / n, 42));
    e.longOpening = travel < max;
  }
}
function stepRush(e, dt) {
  const r = e.rush;
  const u = Math.min(1, (r.elapsed += dt) / 0.22);
  const dx = r.x + r.dx * r.travel * u - e.x,
    dy = r.y + r.dy * r.travel * u - e.y;
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 5)),
    box = enemyBox(e);
  for (let i = 0; i < n; i++) {
    if (collides(e.x + dx / n, e.y + dy / n, box)) break;
    e.x += dx / n;
    e.y += dy / n;
    if (!r.hop && !r.hit && distance(e, state) <= 42 && clearLine(e, state)) {
      r.hit = true;
      hurtPlayer(e.dmg, false);
    }
  }
  e.hopHeight = r.hop && options.motion !== false ? Math.round(25 * Math.sin(Math.PI * u)) : 0;
  if (u < 1) return;
  if (r.hop && distance(e, state) <= e.r + 32 && clearLine(e, state)) hurtPlayer(e.dmg, false);
  flowEffect('poeira', e, r.hop ? '#bbc47b' : '#f7d38a', 0.25);
  e.rush = null;
}

function flowSpark(x, y, r, tint) {
  x = Math.round(x);
  y = Math.round(y);
  r = Math.max(2, Math.round(r));
  ctx.fillStyle = tint;
  ctx.fillRect(x - 2, y - r, 4, r * 2);
  ctx.fillRect(x - r, y - 2, 2 * r, 4);
  ctx.fillStyle = '#fffce2';
  ctx.fillRect(x - 1, y - r + 2, 2, 2 * r - 4);
  ctx.fillRect(x - 3, y - 1, 6, 2);
}

function drawFlowGround() {
  ctx.save();
  for (const e of runtime.enemies) {
    if (e.dead) continue;
    const x = e.x - runtime.camX,
      y = e.y - runtime.camY;
    if (x < -400 || y < -400 || x > VW + 400 || y > VH + 400) continue;
    if (e.phaseNo > 1 && e.seen && options.particles && !runtime.economy) {
      const tint = flowTints[e.type] || '#ecafee';
      for (let i = 0; i < 8; i++) {
        const t = (i * Math.PI) / 4 + (options.motion === false ? 0 : runtime.time * 0.75);
        const radius = e.r * 1.6 + 12 * Math.cos(4 * t);
        flowSpark(x + Math.cos(t) * radius, y + 16 + Math.sin(t) * radius * 0.46, 4, tint);
      }
    }
    if (e.mode === 'preparo') {
      // Os dentes convergem para o limite da área de perigo.
      const remain = Math.max(0, e.wait) / Math.max(0.01, e.warningDuration || 1);
      for (const z of e.zones) {
        const u = z.x - runtime.camX,
          v = z.y - runtime.camY;
        const r = z.r + Math.round(12 * remain);
        ctx.fillStyle = '#441e32';
        for (let s = -1; s <= 1; s += 2) {
          ctx.fillRect(Math.round(u + s * r) - 4, Math.round(v) - 5, 8, 10);
          ctx.fillRect(Math.round(u) - 5, Math.round(v + s * r) - 4, 10, 8);
        }
        ctx.fillStyle = '#ffe8ab';
        for (let s = -1; s <= 1; s += 2) {
          ctx.fillRect(Math.round(u + s * r) - 2, Math.round(v) - 3, 4, 6);
          ctx.fillRect(Math.round(u) - 3, Math.round(v + s * r) - 2, 6, 4);
        }
      }
    }
  }
  ctx.restore();
}
function drawFlow() {
  const motion = options.motion !== false;
  const rich = options.particles && !runtime.economy;
  ctx.save();
  for (const e of runtime.enemies) {
    if (e.dead || e.mode !== 'preparo') continue;
    const x = Math.round(e.x - runtime.camX),
      y = Math.round(e.y - runtime.camY + e.r + 8);
    const fill = 1 - Math.max(0, e.wait) / (e.warningDuration || 1);
    ctx.fillStyle = '#261b31';
    ctx.fillRect(x - 26, y - 2, 52, 8);
    ctx.fillStyle = '#ffdd94';
    for (let i = 0; i < 8; i++) if (i / 8 <= fill) ctx.fillRect(x - 23 + 6 * i, y, 5, 4);
  }
  if (runtime.ward > 0 || runtime.counter > 0) {
    const color = runtime.ward > 0 ? '#ffcc42' : '#78ffb3';
    for (let i = 0; i < 6; i++) {
      const t = (i * Math.PI) / 3 + (motion ? runtime.time * 2 : 0);
      flowSpark(
        state.x - runtime.camX + Math.cos(t) * 44,
        state.y - runtime.camY - 42 + Math.sin(t) * 51,
        6,
        color,
      );
    }
  }
  if (rich)
    for (const b of runtime.bullets) {
      for (let i = 1; i <= 3; i++) {
        const r = 4 - i;
        const x = Math.round(b.x - b.vx * 0.014 * i - runtime.camX);
        const y = Math.round(b.y - b.vy * 0.014 * i - runtime.camY - 28);
        ctx.fillStyle = b.ally ? '#ffe26d' : '#ff6a63';
        ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
    }
  for (const fx of runtime.flow || []) {
    const t = 1 - fx.life / fx.duration,
      x = fx.x - runtime.camX,
      y = fx.y - runtime.camY;
    const k = fx.kind;
    ctx.globalAlpha = Math.min(1, 2 - 2 * t) * (options.flashes ? 1 : 0.64);
    if (k === 'prisma') {
      const xx = fx.tx - runtime.camX,
        yy = fx.ty - runtime.camY;
      for (let i = 0; i <= 24; i++) {
        const p = i / 24;
        const u = x + (xx - x) * p,
          v = y + (yy - y) * p - 32 - Math.sin(p * Math.PI) * 24;
        if (i % 6 === 0) flowSpark(u, v, 7, fx.tint);
        else {
          ctx.fillStyle = fx.tint;
          ctx.fillRect(Math.round(u) - 2, Math.round(v) - 2, 4, 4);
        }
      }
    } else if (k === 'impacto' || k === 'crítico' || k === 'estilhaço') {
      flowSpark(x, y - 28, Math.max(3, (k === 'crítico' ? 22 : 12) * (1 - t)), fx.tint);
      if (rich && motion)
        for (let i = 0; i < 5; i++) {
          const a = (i * 2 * Math.PI) / 5 - 0.8,
            r = 10 + t * 43;
          flowSpark(x + Math.cos(a) * r, y - 28 + Math.sin(a) * r, 6 - 4 * t, fx.tint);
        }
    } else if (k === 'erro') {
      label(fx.tint, x, y - 110 - (motion ? t * 11 : 0), '#fff4ce');
    } else {
      const count = rich ? 32 : 16;
      const r =
        (k === 'círculo' ? 105 : k === 'queda' ? 120 : k === 'poeira' ? 35 : 58) *
        (motion ? 0.45 + t * 0.55 : 1);
      for (let i = 0; i < count; i++) {
        const a = (i * 2 * Math.PI) / count;
        const u = x + Math.cos(a) * r,
          v = y + Math.sin(a) * r * (k === 'proteção' ? 1 : 0.48) - (k === 'poeira' ? 0 : 33);
        if (i % 4 === 0) flowSpark(u, v, 6, fx.tint);
        else {
          ctx.fillStyle = fx.tint;
          ctx.fillRect(Math.round(u) - 2, Math.round(v) - 2, 5, 4);
        }
      }
    }
  }
  ctx.restore();
}
