'use strict';
// Rastro curto de apoios no chão, no espaço do mapa. Cada herói tem
// uma assinatura de corrida. O relógio fica parado junto com a simulação.
function imprint309(m) {
  if (!options.particles || !options.motion || !skyPower()) return;
  const track = (m.footprints ??= []);
  if (track.length >= 4) track.shift();
  const side = m.time > 0.5 ? 1 : -1;
  const vertical = state.dir === 'up' || state.dir === 'down';
  track.push({
    x: m.x + (vertical ? 8 : 0) * side,
    y: m.y + (vertical ? 0 : 3) * side,
    start: runtime.time,
    side,
  });
}
function footfalls309() {
  const m = runtime.heroMotion;
  if (
    !m?.footprints ||
    m.area !== state.area ||
    m.hero !== state.activeChar ||
    !skyPower() ||
    !options.motion ||
    !options.particles
  )
    return;
  ctx.save();
  for (const f of m.footprints) {
    const u = (runtime.time - f.start) / 0.42;
    if (u < 0 || u >= 1) continue;
    const x = Math.round(f.x - runtime.camX),
      y = Math.round(f.y - runtime.camY);
    ctx.globalAlpha = 0.87 * (1 - u * u);
    ctx.fillStyle = ensemble308.accent(m.hero);
    for (let j = -1; j <= 1; j++) {
      const dx = x + Math.round(j * (6 + u * 15)),
        dy = y - Math.round((j === 0 ? 21 : 13) * u);
      if (m.hero === 'julia') {
        if (!j) flame309(ctx, dx, dy, u, 1);
        else ctx.fillRect(dx, dy, 3, 4);
      } else if (m.hero === 'alice' || m.hero === 'lia') {
        const lean = j || f.side;
        ctx.fillRect(dx, dy, 5, 3);
        ctx.fillRect(dx + lean * 3, dy - 2, 4, 3);
      } else if (m.hero === 'luccas') {
        ctx.fillRect(dx, dy, 2, 6);
        ctx.fillRect(dx - f.side * 2, dy + 4, 2, 3);
      } else {
        const a = m.hero === 'dani' ? 3 : 4;
        ctx.fillRect(dx - a, dy, a * 2 + 2, 2);
        ctx.fillRect(dx, dy - a, 2, a * 2 + 2);
      }
    }
  }
  ctx.restore();
}

const woods309 = new Set([
  'forest',
  'bosque',
  'campos',
  'vale',
  'jardins',
  'village',
  'templepath',
  'ilha',
  'miralume',
  'santuario',
]);
function canopy309(s, a) {
  if (!skyPower() || !options.weather || s.inside || s.rain > 0.26) return;
  const t = options.motion ? runtime.time : 0;
  ctx.save();
  if (woods309.has(state.area)) {
    // As clareiras seguem o mundo com uma leve paralaxe da copa.
    const light = ctx.createLinearGradient(0, 0, 0, VH);
    light.addColorStop(0, s.night > 0.48 ? '#8ac8ff' : '#fff8b2');
    light.addColorStop(1, '#ffdfa000');
    ctx.fillStyle = light;
    const offset = (runtime.camX * 0.63 + runtime.camY * 0.26) % 501;
    for (let j = 0; j < 5; j++) {
      const x = Math.round(j * 501 - offset + 19 * Math.sin(0.4 * t + j));
      for (const [dx, w, alpha] of [
        [0, 99, 0.075],
        [24, 30, 0.086],
        [69, 9, 0.12],
        [112, 21, 0.11],
        [155, 6, 0.095],
      ]) {
        const u = x + dx;
        ctx.globalAlpha = alpha * (1 + s.gold * 0.33);
        ctx.beginPath();
        ctx.moveTo(u, 0);
        ctx.lineTo(u + w, 0);
        ctx.lineTo(u + w - 221, VH);
        ctx.lineTo(u - 245, VH);
        ctx.closePath();
        ctx.fill();
      }
    }
    if (options.motion && options.particles) {
      for (let i = 0; i < 7; i++) {
        const f = t * (1.14 + i * 0.044) + i * 3;
        const x = Math.round((i * 391 + 90 + Math.sin(f) * 34 - runtime.camX * 0.87 + VW * 10) % VW);
        const y = Math.round((i * 243 + 45 + Math.cos(0.71 * f) * 21 - runtime.camY * 0.86 + VH * 12) % VH);
        if (Math.hypot(x + runtime.camX - state.x, y + runtime.camY - state.y) < 98) continue;
        const wing = Math.round(3 + 2 * Math.sin(f * 8));
        ctx.globalAlpha = 0.9;
        for (const k of [-1, 1]) {
          ctx.fillStyle = s.night > 0.45 ? '#6acbfa' : i % 2 ? '#ffd356' : '#ff88b0';
          ctx.fillRect(x + (k < 0 ? -wing : 2), y - 3, wing, 4);
          ctx.fillStyle = '#fff9ce';
          ctx.fillRect(x + (k < 0 ? -wing : wing), y - 4, 2, 2);
          ctx.fillRect(x + (k < 0 ? -2 : 2), y + 1, 2, 2);
        }
        ctx.fillStyle = '#402048';
        ctx.fillRect(x, y - 1, 2, 5);
      }
    }
  }
  if (a.campfire && options.motion && options.particles) {
    const x = a.campfire.x - runtime.camX,
      y = a.campfire.y - runtime.camY;
    for (let j = 0; j < 9; j++) {
      const u = (t * 0.68 + j * 0.317) % 1;
      ctx.globalAlpha = 1 - u;
      ctx.fillStyle = j % 2 ? '#ff9554' : '#ffef8e';
      ctx.fillRect(Math.round(x + 14 * Math.sin(j + t * 3) + u * 16), Math.round(y - 26 - 93 * u), 3, 5);
    }
  }
  ctx.restore();
}
function moonlight309(w, x, y, t) {
  const s = skyState();
  if (s.night < 0.2 || w.w < 125 || w.h < 100 || !options.weather) return;
  const clock = options.motion ? t : 0;
  ctx.save();
  for (let i = 0; i < 32; i++) {
    const theta = i * 19 + clock * 1.7;
    const u = x + w.w * 0.55 + Math.sin(theta) * w.w * 0.105;
    const v = y + 10 + ((w.h - 24) * i) / 32;
    ctx.globalAlpha = s.night * (0.18 + 0.32 * Math.abs(Math.cos(theta)));
    ctx.fillStyle = i % 2 ? '#f7d6ff' : '#84edff';
    ctx.fillRect(Math.round(u), Math.round(v), Math.floor(w.w * (0.07 + 0.06 * Math.cos(theta))), 2);
    if (i % 6 === 0 && Math.sin(theta) > 0.25) {
      ctx.fillStyle = '#fff7c9';
      ctx.fillRect(Math.round(u), Math.round(v) - 4, 2, 10);
    }
  }
  ctx.restore();
}
