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
  const nx = e.x + dx;
  if (!collides(nx, e.y, b)) e.x = nx;
  const ny = e.y + dy;
  if (!collides(e.x, ny, b)) e.y = ny;
}

function clearLine(a, b) {
  const n = Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) / 9);
  for (let i = 1; i < n; i++)
    if (collides(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n)) return false;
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
  throw Error('Área sem entrada ' + a.name);
}
