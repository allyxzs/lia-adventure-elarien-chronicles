'use strict';
const PLAYER_BOX = { l: 12, r: 12, t: 6, bo: 4 }; // pés da Lia (o sprite tem ~26px de largura nos pés)
function enemyBox(e) {
  const s = e.r * 0.55;
  return { l: s, r: s, t: s, bo: s };
}
function collides(x, y, b) {
  const a = areaDef();
  b = b || { l: 0, r: 0, t: 0, bo: 0 };
  if (x - b.l < 24 || y - b.t < 24 || x + b.r > a.w - 24 || y + b.bo > a.h - 24) return true;
  for (const o of a.obstacles) {
    if (o.gate && state.doorOpen) continue;
    if (o.gateFlag && state.side && state.side[o.gateFlag]) continue;
    if (x + b.r > o.x && x - b.l < o.x + o.w && y + b.bo > o.y && y - b.t < o.y + o.h) return true;
  }
  return false;
}
function moveEntity(e, dx, dy, b) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 7));
  for (let i = 0; i < n; i++) {
    if (dx && !collides(e.x + dx / n, e.y, b)) e.x += dx / n;
    if (dy && !collides(e.x, e.y + dy / n, b)) e.y += dy / n;
  }
}

function clearLine(a, b) {
  // Recorte do segmento nos dois eixos. Uma fresta de um pixel já bloqueia o disparo.
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const minX = Math.min(a.x, b.x),
    maxX = Math.max(a.x, b.x),
    minY = Math.min(a.y, b.y),
    maxY = Math.max(a.y, b.y);
  for (const o of areaDef().obstacles) {
    if (maxX <= o.x || minX >= o.x + o.w || maxY <= o.y || minY >= o.y + o.h) continue;
    if ((o.gate && state.doorOpen) || (o.gateFlag && state.side[o.gateFlag])) continue;
    if (!dx || !dy) return false;
    const x1 = (o.x - a.x) / dx,
      x2 = (o.x + o.w - a.x) / dx;
    const y1 = (o.y - a.y) / dy,
      y2 = (o.y + o.h - a.y) / dy;
    if (Math.max(Math.min(x1, x2), Math.min(y1, y2)) < Math.min(Math.max(x1, x2), Math.max(y1, y2)))
      return false;
  }
  return true;
}
function safePoint(x, y, box = PLAYER_BOX) {
  const a = areaDef();
  x = Math.max(48, Math.min(x, a.w - 48));
  y = Math.max(48, Math.min(y, a.h - 48));
  if (!collides(x, y, box)) return { x, y };
  for (let r = 8; r < Math.max(a.w, a.h); r += 8)
    for (let t = -r; t <= r; t += 8)
      for (const [u, v] of [
        [t, r],
        [t, -r],
        [r, t],
        [-r, t],
      ])
        if (!collides(x + u, y + v, box)) return { x: x + u, y: y + v };
  throw Error(ptBR.physics_area_sem_entrada + a.name);
}
