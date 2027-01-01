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
  return state.playSeconds % 480 >= 310;
}
function atmosphere() {
  const t = runtime.time,
    k = state.area,
    a = areaDef();
  const sky = skyState();
  skyTint(sky);
  skyAir(sky);
  canopy309(sky,a);
  if (a.room) return;
  if (sky.fog > 0 && skyPower()) {
    ctx.save();
    ctx.globalAlpha = sky.fog;
    for (let i = 0; i < 4; i++) {
      const x = ((i * 278 + (options.motion === false ? 0 : t) * 24) % 1400) - 220,
        y = i * 154;
      const g = ctx.createRadialGradient(x, y, 6, x, y, 290);
      g.addColorStop(0, '#d3ecff42');
      g.addColorStop(1, '#cce0ff00');
      ctx.fillStyle = g;
      ctx.fillRect(x - 290, y - 290, 580, 580);
    }
    ctx.restore();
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
  if(runtime.cleanPhoto)return;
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
      ctx.fillStyle = '#fd504736';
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
    if (e.type !== 'bossanc') label('! ' + e.kind, e.x - runtime.camX, e.y - runtime.camY - e.r * 2 - 25);
  }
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
  for (let n of areaNPCs()) {
    if (n.service) dot(n, '#422341', 8);
    dot(n, n.service ? '#fff8ca' : '#ffd46e', n.service ? 5 : 4);
  }
  if (state.secrets[state.area] && echoes[state.area]) {
    const [x, y] = echoes[state.area];
    dot({ x, y }, '#644774', 9);
    dot({ x, y }, '#fedffe', 5);
  }
  for (let p of [a.portal, a.portal2, ...(a.exits || [])]) dot(p, '#78eeef', 6);
  for (let k of ['sites', 'flowers', 'torches', 'chests'])
    a[k]?.forEach((p, i) => {
      if (!flagList(k).includes(i) && p.kind !== 'sign') dot(p, k === 'chests' ? '#ff9d66' : '#d3ff7b');
    });
  dot(a.campfire, '#ffaa55', 5);
  const next=waypoint();
  if(next){dot(next,'#172738',9);dot(next,'#87ff91',7);dot(next,'#183427',3);}
  if (knows('faro') && echoes[state.area] && !state.secrets[state.area]) {
    let [x, y] = echoes[state.area];
    dot({ x, y }, '#fe9ceb', 6);
  }
  const marker = fieldMarker();
  if (marker) dot(marker.p, '#ff994b', 8);
  for (const q of fieldRoutes)
    if (fieldStage(q) === 2 && q.origin.area === state.area) dot(fieldOwner(q), '#ff994b', 8);
  dot(state, '#171427', 10);
  dot(state, 'white', 7);
  m.save();
  m.translate(Math.round(state.x * sx), Math.round(state.y * sy));
  m.rotate({ left: Math.PI, right: 0, up: -Math.PI / 2, down: Math.PI / 2 }[state.dir] || 0);
  m.fillStyle = '#ffffff';
  m.strokeStyle = '#151327';
  m.lineWidth = 1.5;
  m.beginPath();
  m.moveTo(5, -4);
  m.lineTo(12, 0);
  m.lineTo(5, 4);
  m.closePath();
  m.fill();
  m.stroke();
  m.restore();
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

// Enfeites baixos ou suspensos. Nenhum obstáculo novo na malha de colisão.
const roomTrim = [
  ['m2-planter', 'm2-flowers-yellow', '#8b3837'],
  ['m2-daisies', 'forest-mush', '#396759'],
  ['m2-barrel', 't4-rock1', '#79402a'],
  ['land3', 'land2', '#593565'],
  ['crystal-blue-on', 'crystal-amber-on', '#396589'],
  ['m2-pumpkins', 'm2-barrel', '#994a32'],
  ['land8', 'land10', '#28647c'],
  ['land9', 'extra6', '#6a4551'],
  ['land0', 'm2-pinkbush', '#812753'],
  ['forest-fern', 'forest-pine', '#335950'],
];
function floorTrim(a) {
  if (!a.room) return;
  const [left, right, tint] = roomTrim[Number(state.area.slice(4))];
  const floor = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x - runtime.camX, y - runtime.camY, w, h);
  };
  floor(348, 136, 264, 323, '#39213c');
  floor(352, 140, 256, 315, '#e1b579');
  floor(355, 143, 250, 309, tint);
  floor(361, 149, 238, 297, '#d6a964');
  floor(364, 152, 232, 291, tint);
  for (let x = 357; x < 604; x += 11) floor(x, 459, 6, x % 3 ? 8 : 12, '#d6a964');
  for (let y = 160; y < 443; y += 31)
    for (const x of [370, 583]) {
      floor(x + 2, y, 3, 10, '#efc588');
      floor(x, y + 4, 7, 3, '#efc588');
    }
  for (const [key, x] of [
    [left, 307],
    [right, 653],
  ]) {
    const img = IMG[key],
      h = Math.min(104, (76 * img.height) / img.width);
    drawSprite(img, x - runtime.camX, 156 - runtime.camY, (h * img.width) / img.height, h);
  }
}

// Pano recortado em fileiras de dois pixels, preso ao fio no topo.
function pennants(x, y, w, n, colors) {
  const tick = runtime.time;
  for (let u = 0; u < w; u += 2) {
    const curve = Math.sin((Math.PI * u) / w);
    ctx.fillStyle = '#503638';
    ctx.fillRect(x + u, y + Math.floor(curve * 21), 2, 3);
  }
  for (let i = 1; i <= n; i++) {
    const pct = i / (n + 1),
      px = Math.round(x + pct * w),
      py = Math.round(y + 21 * Math.sin(Math.PI * pct));
    const wave =
      !options.motion||!skyPower()?0:Math.sin(tick*2.3-i*.76)*.6+breeze311.gust(px+runtime.camX,py+runtime.camY)*.39;
    for (let r = 0; r < 14; r++) {
      const size = 10 - Math.max(0, r - 4),
        dx = Math.round(wave * r * 0.48);
      ctx.fillStyle = '#492d42';
      ctx.fillRect(px - size + dx - 1, py + r * 2, 2 * size + 2, 2);
      ctx.fillStyle = r < 2 || r === 6 ? '#ffd989' : colors[i % colors.length];
      ctx.fillRect(px - size + dx, py + r * 2, 2 * size, 2);
      ctx.fillStyle = '#48173744';
      ctx.fillRect(px - size + dx, py + r * 2, 3, 2);
    }
  }
}
function townSilk() {
  const cx = runtime.camX,
    cy = runtime.camY;
  if (state.area === 'village') pennants(825 - cx, 345 - cy, 260, 8, ['#dc465f', '#27858d', '#dc9132']);
  if (state.area === 'campos') pennants(1098 - cx, 476 - cy, 407, 11, ['#588d41', '#ec8c44']);
  if (state.area === 'auralis') pennants(1011 - cx, 714 - cy, 291, 10, ['#6c478d', '#bf355f', '#d58f3e']);
  if (state.area === 'porto') pennants(337 - cx, 354 - cy, 530, 13, ['#3f579e', '#28c5ad', '#aa3944']);
}

// Reflexos ondulados do céu e da margem sobre cada plano de água.
function tideSurface(w, x, y, t) {
  if (!skyPower()) return;
  skyRipples(w, x, y, t);
  moonlight309(w,x,y,t);
  const night = isNight();
  const stride = w.w < 200 ? 40 : 25;
  const glow = night ? '#b7bcfe66' : '#e6fff855';
  for (let i = 0; i < Math.floor(w.h / stride); i++) {
    const v = i * stride + 5,
      sy = y + v;
    if (sy < 0 || sy > VH) continue;
    const line = Math.floor(w.w * (0.45 + 0.12 * Math.sin(0.1 * v + t * 1.7)));
    const span = Math.floor(w.w * (0.08 + 0.06 * Math.sin(0.36 * v + t * 1.9)));
    ctx.fillStyle = glow;
    ctx.fillRect(x + line, sy, span, 2);
    ctx.fillStyle = '#85ecf035';
    ctx.fillRect(x + line - 8, sy + 4, Math.round(span * 1.3), 3);
  }
  if (state.area === 'lago' && w.w >= 500) {
    const px = w.x < 1000 ? x + 88 : x + w.w - 88,
      py = y + 152,
      willow = IMG['forest-willow'];
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(1, -1);
    ctx.globalAlpha = 0.33;
    for (let i = 0; i < 26; i++) {
      const d = Math.round(6 * Math.sin(2 * t - 0.6 * i));
      ctx.drawImage(
        willow,
        0,
        (willow.height * (25 - i)) / 26,
        willow.width,
        willow.height / 26,
        d - 96,
        -i * 4 - 4,
        192,
        4,
      );
    }
    ctx.restore();
    drawSprite(IMG['m2-rocks'], px, py + 6, 114, 59);
    drawSprite(willow, px, py, 192, 181);
    for (const [dx, dy, kind] of [
      [-21, 97, 'lily'],
      [30, 143, 'lotus'],
      [-12, 310, 'lily'],
      [58, 465, 'lotus'],
      [-20, 628, 'lotus'],
    ]) {
      drawSprite(IMG['forest-' + kind], px + dx, py + dy + Math.sin(t * 1.7 + dy) * 3, 72, 43);
    }
  }
}

function regionLight(a) {
  if (!skyPower()) return;
  const sky = skyState();
  const glow = (wx, wy, width, cold = false) => {
    const x = Math.round(wx - runtime.camX),
      y = Math.round(wy - runtime.camY);
    if (x < -width || y < -width || x > VW + width || y > VH + width) return;
    const phase = options.motion === false ? 0 : Math.sin(runtime.time * 5 + wx) * 3;
    const r = width + phase;
    const tint = ctx.createRadialGradient(x, y, 0, x, y, r);
    tint.addColorStop(0, cold ? '#93fff987' : '#fff2ad95');
    tint.addColorStop(0.3, cold ? '#65b5ff30' : '#ffb34446');
    tint.addColorStop(1, '#ffedc500');
    ctx.fillStyle = tint;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  if(state.activeChar==="julia" && (runtime.swing || runtime.ward>0 || runtime.charging!=null))glow(state.x,state.y-38,runtime.swing?.skill?155:83);
  if (a.campfire) glow(a.campfire.x, a.campfire.y - 32, 116);
  for (const i of flagList('torches')) {
    const p = a.torches?.[i];
    if (p) glow(p.x, p.y - 32, 99);
  }
  for (const p of a.sites || []) {
    if (p.kind === 'crystal' && flagList('crystalsOn').includes(p.color))
      glow(p.x, p.y - 28, 90, p.color !== 'amber');
  }
  if (sky.cave) {
    ctx.save();
    ctx.globalAlpha = 0.42;
    glow(state.x, state.y - 28, 164, true);
    ctx.restore();
  }
  if (a.room) glow(480, 128, 185);

  const t = runtime.time;
  for (const p of a.props) {
    const crystal = p.img.startsWith('crystal') || p.img === 'extra15' || p.img === 'land15';
    if (p.img === 't5-brazier' || p.img === 'forest-lanternpost') {
      glow(p.x + p.w / 2, p.y + p.h * 0.24, 104);
      continue;
    }
    if (!crystal && p.img === 'glowflower' && sky.restored > 0.2) {
      glow(p.x + p.w / 2, p.y + p.h / 2, 70 * sky.restored, true);
      continue;
    }
    if (!crystal && !p.img.includes('-lamp') && !p.img.startsWith('flantern')) continue;
    const x = p.x + p.w / 2 - runtime.camX,
      y = p.y + (crystal ? p.h * 0.45 : p.h * 0.23) - runtime.camY;
    if (x < -100 || y < -100 || x > VW + 100 || y > VH + 100) continue;
    const r =
      (crystal ? 90 + sky.restored * 46 : 48 + sky.night * 52) +
      (options.motion === false ? 0 : 4 * Math.sin(t * 3 + p.x));
    const l = ctx.createRadialGradient(x, y, 0, x, y, r);
    l.addColorStop(0, crystal ? '#67d8ff70' : '#ffe391a0');
    l.addColorStop(0.33, crystal ? '#5188f533' : '#ffbd4d33');
    l.addColorStop(1, '#ffffad00');
    ctx.fillStyle = l;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  if (!options.particles || options.motion === false || sky.rain > 0.28) return;
  const rose = ['village', 'jardins', 'auralis', 'coracao'].includes(state.area);
  const green = ['campos', 'forest', 'vale', 'lago', 'varzea'].includes(state.area);
  if (!rose && !green) return;
  for (let i = 0; i < 18; i++) {
    const f = t * (0.85 + (i % 3) * 0.15) + i;
    const x = Math.floor(
      (17 * VW + i * 149 + t * 25 + sky.windTime * 44 + Math.sin(f * 1.8) * 26 - runtime.camX * 0.5) % VW,
    );
    const y = Math.floor((12 * VH + i * 173 + t * 45 + Math.cos(f) * 12 - runtime.camY * 0.5) % VH);
    const width = 2 + Math.floor(Math.abs(Math.cos(f)) * 5);
    ctx.fillStyle = rose ? '#ad465f' : '#698243';
    ctx.fillRect(x, y, width, 4);
    ctx.fillStyle = rose ? '#ffc6b4' : '#ccdb68';
    ctx.fillRect(x + 2, y - 2, width, 3);
  }
}
