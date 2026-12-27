'use strict';
const textures = {};
function surface(index, x, y, w, h) {
  textures[index] ??= ctx.createPattern(IMG['tiles' + index], 'repeat');
  ctx.save();
  ctx.translate(-runtime.camX, -runtime.camY);
  ctx.fillStyle = textures[index];
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}
function isNight() {
  return state.playSeconds % 480 > 310;
}
function atmosphere() {
  const t = runtime.time,
    k = state.area,
    a = areaDef();
  if (a.room) return;
  const cave = ['mina', 'cripta', 'subsolo', 'galerias', 'caverna'].includes(k);
  ctx.fillStyle = isNight() ? '#13134455' : cave ? '#20153535' : state.won ? '#ffca6910' : '#11223a09';
  ctx.fillRect(0, 0, VW, VH);
  const rain = ['rota', 'porto', 'costa', 'noctel'].includes(k) && !state.won;
  const fog = ['pantano', 'vale', 'cinzas'].includes(k);
  if (fog)
    for (let i = 0; i < 4; i++) {
      const x = ((i * 278 + t * 24) % 1400) - 220,
        y = i * 154;
      const g = ctx.createRadialGradient(x, y, 6, x, y, 290);
      g.addColorStop(0, '#d3ecff42');
      g.addColorStop(1, '#cce0ff00');
      ctx.fillStyle = g;
      ctx.fillRect(x - 290, y - 290, 580, 580);
    }
  if (options.particles && !runtime.economy)
    for (let i = 0; i < (rain ? 80 : 26); i++) {
      const x = (i * 283 + t * (rain ? 170 : 24) + Math.sin(i + t) * 12 + VW) % VW,
        y = (i * 97 + t * (rain ? 490 : 16)) % VH;
      ctx.fillStyle = rain
        ? '#c8edff9c'
        : state.won
          ? '#ffadcf'
          : cave
            ? '#ddd3dc99'
            : isNight()
              ? '#fff190'
              : '#f8df7788';
      if (rain) {
        ctx.fillRect(x, y, 1, 6);
        ctx.fillRect(x - 1, y - 5, 1, 5);
      } else ctx.fillRect(x, y, 3 + 2 * Math.sin(t + i), 3);
    }
  const p = echoes[k];
  if (p && !state.secrets[k] && Math.hypot(p[0] - state.x, p[1] - state.y) < 330) {
    const x = p[0] - runtime.camX,
      y = p[1] - runtime.camY;
    drawSprite(IMG.glowflower, x, y, 38, 45);
    label('✦ Q', x, y - 50);
  }
}
function label(text, x, y, color = '#fff1ba') {
  ctx.save();
  ctx.font = 'bold 15px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#191229';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}
function hazards() {
  for (const e of runtime.enemies) {
    if (e.dead || e.mode !== 'preparo') continue;
    for (const z of e.zones) {
      const x = z.x - runtime.camX,
        y = z.y - runtime.camY;
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, z.r, 0, Math.PI * 2);
      if (z.hole) {
        ctx.moveTo(x + z.hole, y);
        ctx.arc(x, y, z.hole, 0, Math.PI * 2);
      }
      ctx.fillStyle = '#fd50475a';
      ctx.strokeStyle = '#ffefbb';
      ctx.lineWidth = 3;
      ctx.setLineDash([9, 6]);
      ctx.fill('evenodd');
      ctx.stroke();
      ctx.restore();
    }
    if (['anel', 'leque', 'raio', 'espiral', 'cruz', 'aurora', 'corrente'].includes(e.kind)) {
      const n = { anel: 8, leque: 5, raio: 1, espiral: 12, cruz: 4, aurora: 12, corrente: 5 }[e.kind];
      const spread = n === 5 ? 0.25 : (Math.PI * 2) / n,
        angle = n === 4 ? e.turn * 0.35 : n >= 8 ? e.turn * 0.43 : e.aim;
      ctx.save();
      ctx.strokeStyle = '#ffec98';
      ctx.lineWidth = 3;
      ctx.setLineDash([9, 7]);
      for (let i = 0; i < n; i++) {
        let a = angle + (i - (n - 1) / 2) * spread;
        ctx.beginPath();
        ctx.moveTo(e.x - runtime.camX, e.y - runtime.camY);
        ctx.lineTo(e.x - runtime.camX + Math.cos(a) * 340, e.y - runtime.camY + Math.sin(a) * 340);
        ctx.stroke();
      }
      ctx.restore();
    }
    label('! ' + e.kind, e.x - runtime.camX, e.y - runtime.camY - e.r * 2 - 25);
  }
  const r = runtime.root;
  if (r?.life > 0) drawSprite(IMG['forest-fern'], r.x - runtime.camX, r.y - runtime.camY, 94, 62);
}
function tracker() {
  const a = areaDef(),
    mm = $('minimap'),
    m = mm.getContext('2d'),
    sx = mm.width / a.w,
    sy = mm.height / a.h;
  m.fillStyle = '#132039';
  m.fillRect(0, 0, mm.width, mm.height);
  for (const o of a.obstacles) {
    if ((o.gate && state.doorOpen) || (o.gateFlag && state.side[o.gateFlag])) continue;
    m.fillStyle = a.waters?.includes(o) ? '#2d6991' : '#455269';
    m.fillRect(o.x * sx, o.y * sy, Math.max(2, o.w * sx), Math.max(2, o.h * sy));
  }
  const dot = (p, color, w = 4) => {
    if (p) {
      m.fillStyle = color;
      m.fillRect(p.x * sx - w / 2, p.y * sy - w / 2, w, w);
    }
  };
  for (let e of runtime.enemies) if (!e.dead) dot(e, '#f06164', patterns[e.type] ? 7 : 3);
  for (let n of areaNPCs()) dot(n, '#ffd46e');
  for (let p of [a.portal, a.portal2, ...(a.exits || [])]) dot(p, '#78eeef', 6);
  for (let k of ['sites', 'flowers', 'torches', 'chests'])
    a[k]?.forEach((p, i) => {
      if (!flagList(k).includes(i) && p.kind !== 'sign') dot(p, k === 'chests' ? '#ff9d66' : '#d3ff7b');
    });
  dot(a.campfire, '#ffaa55', 5);
  if (knows('faro') && echoes[state.area] && !state.secrets[state.area]) {
    let [x, y] = echoes[state.area];
    dot({ x, y }, '#fe9ceb', 6);
  }
  const marker=fieldMarker();
  if(marker)dot(marker.p,'#ff994b',8);
  for(const q of fieldRoutes)if(fieldStage(q)===2&&q.origin.area===state.area)dot(fieldOwner(q),'#ff994b',8);
  dot(state, '#171427', 10);
  dot(state, 'white', 7);
}

// A borda usa a mesma malha do terreno e não adiciona colisão.
function fringe(a) {
  if (a.room) return;
  const cx = runtime.camX,
    cy = runtime.camY;
  for (let w of a.waters || []) {
    if (w.x + w.w < cx || w.y + w.h < cy || w.x > cx + VW || w.y > cy + VH) continue;
    const x = w.x - cx,
      y = w.y - cy;
    for (let [ox, oy, dx, dy] of [
      [0, 0, w.w, 0],
      [0, w.h, w.w, 0],
      [0, 0, 0, w.h],
      [w.w, 0, 0, w.h],
    ]) {
      const px = w.x + ox + (dx ? dx / 2 : ox ? 1 : -1),
        py = w.y + oy + (dy ? dy / 2 : oy ? 1 : -1);
      if (a.waters.some((o) => o !== w && px >= o.x && px < o.x + o.w && py >= o.y && py < o.y + o.h))
        continue;
      const color = a.tile === 6 ? '#f8eab3' : a.tile === 15 ? '#71894a' : '#275f65';
      ctx.fillStyle = color;
      ctx.fillRect(x + ox - 2, y + oy - 2, dx || 6, dy || 6);
      for (let i = 0; i < (dx || dy); i += 12) {
        const v = 3 + Math.round(3 * Math.sin(i * 93 + x + cx));
        ctx.fillStyle = a.tile === 15 ? '#74945d' : '#9be5cd';
        ctx.fillRect(x + ox + (dx ? i : 0), y + oy + (dy ? i : 0), dx ? 9 : v, dy ? 9 : v);
      }
    }
  }
}
// Marcador fora da câmera, calculado a partir dos mesmos estados do diário.
function waypoint() {
  const a = areaDef(),
    k = state.area;
  const npc = (id) => a.npcs?.find((n) => n.id === id),
    out = (id) => a.exits?.find((e) => e.to === id);
  const nearest = (points) => points.sort((u, v) => distance(state, u) - distance(state, v))[0];
  const site = (kind) =>
    nearest(a.sites?.filter((p, i) => p.kind === kind && !flagList('sites').includes(i)) || []);
  if (a.expedition) return tideTarget();
  if (a.room) return a.npcs[0];
  if (state.won) return;
  if (k === 'village') {
    if (state.quest === 'talk-yume') return npc('yume');
    if (state.quest === 'flowers')
      return nearest(a.flowers.filter((_, i) => !flagList('flowers').includes(i)));
    if (state.quest === 'talk-tatsuya') return npc('tatsuya');
    return state.lariMet ? a.portal : a.portal2;
  }
  if (k === 'campos')
    return !state.lariMet
      ? npc('lari')
      : state.lariQuest === 'slimes'
        ? nearest(runtime.enemies.filter((e) => !e.dead && e.type === 'slimeRoxo'))
        : a.portal;
  if (k === 'forest')
    return nearest(a.torches.filter((_, i) => !flagList('torches').includes(i))) || a.portal;
  if (k === 'templepath') return site('rune') || a.portal;
  if (k === 'temple' && !state.doorOpen)
    return a.sites.find((p) => p.color === ['amber', 'blue', 'green'][state.crystalSeq.length]);
  if (k === 'mina' && !state.side.minaGate) return site('mech');
  if ((k === 'observatorio' && !state.side.obsGate) || (k === 'bosque' && !state.side.bosqueSecret))
    return site('lantern');
  if (k === 'auralis') return out(state.side.sylwen ? 'subsolo' : 'jardins');
  if (k === 'miralume' && !state.hasMap && !state.side.cartoQuest) return npc('cartografo');
  if (orders[k] && !state.side[k])
    return a.sites.find((p) => p.num === Number(orders[k][String(state.side['seq' + k] || '').length]));
  for (const id of Object.keys(cast))
    if (npc(id) && !state.side[id] && !(id === 'nerion' && state.choices.tide)) return npc(id);
  if (runtime.boss && !runtime.boss.dead) return runtime.boss;
  if (chapters[k]) return campaignExit(a);
  return out(
    {
      temple: 'cripta',
      cripta: 'vale',
      vale: 'miralume',
      miralume: 'rota',
      rota: 'lago',
      lago: 'mina',
      mina: 'galerias',
      galerias: 'montanhas',
      montanhas: 'ponte',
      ponte: 'observatorio',
      observatorio: 'auralis',
    }[k],
  );
}
function compass() {
  if (runtime.arena || runtime.dialogue || runtime.paused || runtime.over) return;
  const p = waypoint();
  if (!p) return;
  const x = p.x - runtime.camX,
    y = p.y - runtime.camY;
  if (x >= 0 && x < VW && y >= 0 && y < VH) return;
  const u = x - VW / 2,
    v = y - VH / 2,
    s = Math.min((VW / 2 - 32) / Math.abs(u), (VH / 2 - 45) / Math.abs(v));
  ctx.save();
  ctx.translate(VW / 2 + u * s, VH / 2 + v * s);
  ctx.rotate(Math.atan2(v, u));
  ctx.strokeStyle = '#382032';
  ctx.lineWidth = 4;
  ctx.fillStyle = '#ffdd73';
  ctx.beginPath();
  ctx.moveTo(13, 0);
  ctx.lineTo(-10, -11);
  ctx.lineTo(-5, 0);
  ctx.lineTo(-10, 11);
  ctx.closePath();
  ctx.stroke();
  ctx.fill();
  ctx.restore();
}
function harborLights() {
  const k = state.area,
    rescue = state.choices.tide === 'resgate';
  if (!state.choices.tide || !(k === 'porto' || (state.won && k === 'village'))) return;
  for (let i = 0; i < 7; i++) {
    const x = (k === 'porto' ? 230 + i * 240 : 510 + i * 130) - runtime.camX;
    const y = (k === 'porto' ? 1040 : 850) - runtime.camY;
    if (rescue && k === 'porto')
      drawSprite(IMG.land10, x, y + 75 + Math.round(Math.sin(runtime.time * 2 + i) * 4), 101, 93);
    drawSprite(IMG['flantern-' + (Math.floor(runtime.time * 3 + i) % 4)] || IMG['flantern-0'], x, y, 46, 63);
    if (!rescue && k === 'porto') drawSprite(IMG['m2-barrel'], x, y + 52, 52, 58);
  }
  if (k === 'village' && rescue)
    for (let i = 0; i < 5; i++)
      drawSprite(IMG.extra9, 605 + i * 140 - runtime.camX, 901 - runtime.camY, 145, 104);
}

// Os limites de caminho ficam presos ao chão. Cada faixa se liga à vizinha
// do mesmo material, preservando a largura inteira das pontes.
function drawPathTile(a, p) {
  if (p.tile !== 2 || p.w !== 160 || !a.expedition) return surface(p.tile, p.x, p.y, p.w, p.h);
  if (!p.contour) {
    const has = (dx, dy) =>
      a.patches.some((q) => q.tile === p.tile && q.x === p.x + dx * 160 && q.y === p.y + dy * 160);
    const [l, r, u, d] = [has(-1, 0), has(1, 0), has(0, -1), has(0, 1)];
    const contour = new Path2D();
    for (let i = 0; i < 160; i += 5) {
      const wave = Math.round(3 * Math.sin((p.x + i) / 41) + 1.7 * Math.cos((p.x + i) / 19)) * 3;
      const edge = 4 * Math.round(1.5 * Math.sin((p.x + i) * 0.3));
      const x = i - 80;
      const rad = Math.round(Math.sqrt(Math.max(0, 56 * 56 - x * x)));
      let top = u && Math.abs(x) < 46 ? 0 : 80 - rad + edge;
      let bot = d && Math.abs(x) < 46 ? 160 : 80 + rad + edge;
      if (x < 0 ? l : r) {
        top = Math.min(top, 34 + wave + edge);
        bot = Math.max(bot, 126 + wave - edge);
      }
      if (top < bot) contour.rect(p.x + i, p.y + top, 5, bot - top);
    }
    p.contour = contour;
  }
  ctx.save();
  ctx.translate(-runtime.camX, -runtime.camY);
  textures[2] ??= ctx.createPattern(IMG.tiles2, 'repeat');
  ctx.fillStyle = textures[2];
  ctx.fill(p.contour);
  ctx.restore();
}

function riverBank(a, w, sx, sy) {
  const salt = state.area === 'avesso';
  w.banks ??= [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ].filter(([dx, dy]) => !a.waters.some((q) => q.x === w.x + 160 * dx && q.y === w.y + 160 * dy));
  for (const [dx, dy] of w.banks) {
    const x = dx === 1 ? sx + 160 : sx,
      y = dy === 1 ? sy + 160 : sy;
    for (let i = 0; i < 160; i += 8) {
      const depth = 5 + Math.round(3 * Math.sin((w.x + w.y + i) * 0.114));
      const at = (start, len, col) => {
        ctx.fillStyle = col;
        ctx.fillRect(
          x + (dx ? -dx * start : i),
          y + (dy ? -dy * start : i),
          dx ? -dx * len : 8,
          dy ? -dy * len : 8,
        );
      };
      at(0, depth + 10, '#0a536c83');
      at(0, depth, salt ? '#b68b67' : '#48662e');
      at(depth, 3, salt ? '#f1ead5' : '#9abd53');
      if (Math.cos(i * 0.15 + runtime.time * 2) > 0) at(depth + 6, 2, '#e9ffffab');
    }
  }
}
