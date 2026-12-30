'use strict';

// O relógio já faz parte dos saves. O clima nunca altera as regras de travessia.
const skyCaverns = new Set(['mina', 'galerias', 'caverna', 'cripta', 'subsolo']);
const skyVaults = new Set(['temple', 'biblioteca', 'palacio', 'fortaleza', 'coracao']);
const skyCoast = new Set(['porto', 'costa', 'noctel', 'avesso']);
const skyMist = new Set(['pantano', 'vale', 'cinzas', 'varzea']);
const skyRain = new Set([
  'rota',
  'lago',
  'miralume',
  'ilha',
  'campos',
  'forest',
  'village',
  'bosque',
  'jardins',
]);
const skyHealing = {
  forest: 'seed',
  templepath: 'seed',
  temple: 'seed',
  cripta: 'seed',
  vale: 'water',
  rota: 'water',
  lago: 'water',
  miralume: 'water',
  ilha: 'water',
  mina: 'rock',
  galerias: 'rock',
  caverna: 'rock',
  montanhas: 'wind',
  ponte: 'wind',
  observatorio: 'wind',
};
function skyEase(n) {
  const u = Math.max(0, Math.min(1, n));
  return u * u * (3 - 2 * u);
}
function skyPower() {
  return options.quality === 'eco' || runtime.economy ? 0 : options.quality === 'max' ? 2 : 1;
}
function skyState() {
  const k = state.area,
    t = state.playSeconds;
  // A troca de área ou de opção invalida a leitura anterior.
  const healing = skyHealing[k];
  const healed = state.won || (healing === 'seed' ? state.seed : !!state.beacons[healing]);
  const enabled = options.weather !== false;
  let s = runtime.sky;
  if (!s || s.area !== k) {
    const cave = skyCaverns.has(k),
      inside = cave || areaDef().room || skyVaults.has(k);
    s = runtime.sky = { area: k, cave, inside, restored: healed ? 1 : 0, windTime: 0 };
  }
  if (s.clock === t && s.enabled === enabled && s.healed === healed) return s;
  s.clock = t;
  s.enabled = enabled;
  s.healed = healed;
  const h = (s.hour = t % 480);
  s.night = skyEase((h - 280) / 68) * (1 - skyEase((h - 424) / 56));
  s.gold =
    1 - skyEase(h / 64) + skyEase((h - 205) / 55) * (1 - skyEase((h - 260) / 66)) + skyEase((h - 427) / 53);
  const ocean = skyCoast.has(k);
  const cloud = (1 + Math.sin(t * 0.055 + k.length * 1.7)) / 2;
  s.rain =
    !enabled || s.inside
      ? 0
      : (ocean
          ? 0.24 + 0.76 * cloud
          : k === 'rota'
            ? 0.24 + 0.56 * cloud
            : skyRain.has(k)
              ? 0.42 * skyEase((cloud - 0.72) / 0.28)
              : 0) *
        (1 - s.restored * (ocean ? 1 : 0.78));
  s.fog = enabled && skyMist.has(k) ? (0.48 + 0.45 * cloud) * (1 - s.restored * 0.7) : 0;
  s.wind = s.inside
    ? 0
    : k === 'ponte'
      ? runtime.time % 7 < 2.6
        ? 1
        : 0.2
      : 0.17 + 0.08 * Math.sin(t * 1.5) + 0.12 * cloud + s.rain * 0.45 + (k === 'montanhas' ? 0.56 : 0);
  return s;
}
function tickWeather(dt) {
  const s = skyState();
  s.restored += ((s.healed ? 1 : 0) - s.restored) * (1 - Math.exp(-dt * 0.42));
  s.windTime += dt * s.wind;
  if ((s.nextMix ?? 0) <= state.playSeconds) {
    s.nextMix = state.playSeconds + 0.2;
    if (typeof mixLandscape === 'function') mixLandscape(s);
  }
}
function weatherLabel() {
  const s = skyState();
  const period =
    s.hour < 46 || s.hour > 451 ? ptBR.weather_aurora : s.hour < 228 ? ptBR.weather_dia : s.hour < 311 ? ptBR.weather_entardecer : ptBR.weather_noite;
  const condition = s.cave
    ? ptBR.weather_subsolo
    : s.inside
      ? ptBR.weather_interior
      : s.rain > 0.82
        ? ptBR.weather_tempestade
        : s.rain > 0.55
          ? ptBR.weather_chuva_forte
          : s.rain > 0.11
            ? ptBR.weather_garoa
            : s.fog > 0.25
              ? ptBR.weather_nevoa
              : s.wind > 0.63
                ? ptBR.weather_vento_forte
                : ptBR.weather_ceu_aberto;
  return period + ' · ' + condition;
}
function weatherFrame(p) {
  const phase = p.x * 0.017 + p.y * 0.023;
  const wind = p.img.includes('tree') || p.img.startsWith('windmill') || p.img.includes('chimney');
  const time =
    options.motion === false ? runtime.time * 0.65 : runtime.time + (wind ? skyState().windTime * 0.8 : 0);
  return Math.floor(time * (p.fps || 4) + Math.abs(phase)) % p.anim.length;
}
const swayingPlants = /flower|daisies|fern|grass|wheat|planter|bush|lily|lotus/;
function windBloom(p, img, x, y) {
  if (p.rot || !skyPower() || options.motion === false || !swayingPlants.test(p.img)) return false;
  // A folhagem se abre no contato e volta à posição à medida que o grupo passa.
  const delta = p.x + p.w * 0.5 - state.x;
  const distance = Math.hypot(delta, p.base - state.y);
  const bend = Math.max(0, 1 - distance / (32 + p.w * 0.4)) * Math.min(1, Math.max(-1, delta / 10));
  const sway = Math.sin(runtime.time * 2 + p.x * 0.035 + p.y * 0.018) * (1 + 4 * skyState().wind)
    + bend * Math.min(11, p.h * 0.25);
  if (p.img === 'forest-lily' || p.img === 'forest-lotus') {
    ctx.drawImage(img, Math.round(x), Math.round(y + sway), p.w, p.h);
    return true;
  }
  // Tiras inteiras deixam a raiz fixa mesmo quando há vento forte.
  for (let i = 0; i < 5; i++) {
    const top = Math.round((img.height * i) / 5),
      start = Math.round((p.h * i) / 5);
    ctx.drawImage(
      img,
      0,
      top,
      img.width,
      Math.round((img.height * (i + 1)) / 5) - top,
      Math.round(x + sway * (1 - i / 4)),
      Math.round(y) + start,
      p.w,
      Math.round((p.h * (i + 1)) / 5) - start,
    );
  }
  return true;
}
const shadowSheets = new WeakMap();
const castsShadow =
  /house|barn|forge|shop|guild|blacksmith|temple|windmill|tree|cherry|pine|willow|columns|colpair|lamp|^map-well/;
function weatherGround(a) {
  if (!skyPower()) return;
  const s = skyState();
  if (s.inside) return;
  // Projeção da silhueta de cada prédio ou copa. A máscara é reutilizada por imagem.
  const slope = Math.cos(Math.PI * Math.min(1, s.hour / 310)) * (0.15 + 0.25 * s.gold);
  ctx.save();
  ctx.globalAlpha = (0.16 + 0.05 * s.gold) * (1 - 0.57 * s.night) * (1 - 0.72 * s.rain);
  for (const p of a.props || []) {
    if (p.flat || !castsShadow.test(p.img)) continue;
    const x = Math.round(p.x - runtime.camX),
      y = Math.round(p.base - runtime.camY);
    if (x + p.w + 160 < 0 || x > VW + 160 || y < -140 || y > VH + 10) continue;
    const img = IMG[p.img];
    if (!img) continue;
    let mask = shadowSheets.get(img);
    if (!mask) {
      mask = document.createElement('canvas');
      mask.width = Math.min(150, img.width);
      mask.height = Math.min(112, img.height);
      const g = mask.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.drawImage(img, 0, 0, mask.width, mask.height);
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = '#181638';
      g.fillRect(0, 0, mask.width, mask.height);
      shadowSheets.set(img, mask);
    }
    ctx.save();
    ctx.transform(1, 0, slope, -(0.16 + s.gold * 0.17), x, y - 3);
    ctx.drawImage(mask, 0, -p.h, p.w, p.h);
    ctx.restore();
  }
  ctx.restore();
}
function skyTint(s) {
  const fill = (color, alpha) => {
    if (alpha < 0.002) return;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, VW, VH);
  };
  ctx.save();
  if (s.inside) {
    fill(s.cave ? '#20133a' : '#ffb155', s.cave ? 0.23 - 0.11 * s.restored : 0.06);
  } else {
    fill('#11223a', 0.035 + 0.12 * s.rain);
    fill(s.hour > 160 && s.hour < 400 ? '#f36a43' : '#ffcf60', s.gold * 0.135);
    fill('#111443', s.night * 0.34);
    if (s.restored) fill('#ffd880', 0.075 * s.restored);
  }
  if (skyPower()) {
    const edge = ctx.createRadialGradient(VW / 2, VH * 0.49, 92, VW / 2, VH * 0.49, VW * 0.61);
    edge.addColorStop(0, '#17133200');
    edge.addColorStop(1, '#131029');
    fill(edge, s.cave ? 0.36 : s.inside ? 0.22 : 0.09 + 0.12 * s.night);
    if (!s.inside && s.gold > 0.03) {
      const west = s.hour < 150 || s.hour > 410;
      const tint = ctx.createLinearGradient(west ? 0 : VW, 0, west ? VW : 0, VH);
      tint.addColorStop(0, '#fff5ad');
      tint.addColorStop(0.46, '#ffb76300');
      fill(tint, s.gold * 0.23);
    }
  }
  ctx.restore();
}
// Arcos de espuma e anéis de chuva sobre a água, limitados às margens reais.
function skyRipples(w, x, y, t) {
  const s = skyState();
  if (!options.particles || options.motion === false || w.w < 64 || w.h < 56) return;
  const strength = state.area === 'rota' && !s.healed ? 0.12 : 1;
  const n = Math.min(25, Math.ceil((w.w * w.h) / 26000)) * (skyPower() === 2 ? 2 : 1);
  ctx.save();
  ctx.fillStyle = '#d3ffff';
  for (let i = 0; i < n; i++) {
    const wave = t * (0.3 + s.rain * 1.5) + (i * 0.76 + w.x * 0.035 + w.y * 0.047);
    const f = wave % 1,
      seed = Math.floor(wave) + i * 19;
    const px = Math.round(x + 21 + ((seed * 79 + 11) % (w.w - 42)));
    const py = Math.round(y + 18 + ((seed * 113 + 7) % (w.h - 36)));
    if (px < -22 || px > VW + 22 || py < -16 || py > VH + 16) continue;
    const r = 2 + Math.round(f * 12),
      d = 1 + Math.round(f * 4);
    ctx.globalAlpha = (0.42 + s.rain * 0.22) * (1 - f) * strength;
    ctx.fillRect(px - r, py - d, 2 * r, 2);
    ctx.fillRect(px - r + 2, py + d, 2 * r - 3, 2);
    ctx.fillRect(px - r - 3, py - 1, 3, 2);
    ctx.fillRect(px + r, py - 1, 3, 2);
  }
  ctx.restore();
}
function skyAir(s) {
  if (!options.particles || options.motion === false || !skyPower()) return;
  const t = runtime.time;
  ctx.save();
  if (s.rain > 0.02) {
    const n = Math.round(((skyPower() === 2 ? 230 : 152) * s.rain * VW) / 960);
    ctx.fillStyle = '#defbff';
    for (let i = 0; i < n; i++) {
      const z = 0.7 + (i % 5) * 0.1,
        dx = Math.round(1 + s.wind * 2);
      const x = Math.round((i * 281 + ((i * i * 277) % 929) + t * z * 125 + VW) % VW),
        y = Math.round((i * 101 + ((i * i * 149) % 491) + t * z * 466) % VH);
      ctx.globalAlpha = (i % 3 ? 0.42 : 0.58) * Math.min(1, s.rain * 5);
      ctx.fillRect(x, y, 2, 6);
      ctx.fillRect(x - dx, y - 6, 2, 6);
      if (s.rain > 0.64) ctx.fillRect(x - dx * 2, y - 12, 2, 6);
    }
    // Brilho moderado das nuvens ao longe. Nunca um clarão de tela inteira.
    if (options.flashes && s.rain > 0.82 && t % 14 < 0.8) {
      const g = ctx.createLinearGradient(0, 0, 0, VH * 0.43);
      g.addColorStop(0, '#bbefff');
      g.addColorStop(1, '#a9ddff00');
      ctx.fillStyle = g;
      ctx.globalAlpha = 0.22 * Math.sin((Math.PI * (t % 14)) / 0.8);
      ctx.fillRect(0, 0, VW, VH * 0.43);
    }
  }
  ctx.globalAlpha = 1;
  if (options.weather !== false && !s.inside && s.rain < 0.45 &&
      (skyRain.has(s.area) || s.area === 'templepath' || s.area === 'ponte')) {
    // Folhas em planos diferentes. A rajada da ponte acelera a deriva horizontal.
    for (let i = 0; i < (skyPower() === 2 ? 8 : 4); i++) {
      const phase = t * (1.4 + (i % 3) * 0.38) + i * 1.73;
      const x = Math.round((i * 327 + t * 18 + s.windTime * (65 + i * 6) + Math.cos(phase) * 16 + VW) % (VW + 24)) - 12;
      const y = Math.round((i * 137 + t * (20 + i % 4 * 5) + Math.sin(phase) * 23 + VH) % (VH + 24)) - 12;
      const flip = Math.cos(phase) < 0 ? -2 : 2;
      ctx.globalAlpha = (0.82 - 0.36 * s.night) * (0.4 + 0.6 * Math.abs(Math.sin(phase)));
      ctx.fillStyle = s.healed ? '#c14d66' : '#73592d';
      ctx.fillRect(x - 3, y, 7, 4);
      ctx.fillStyle = s.healed ? '#ffc7c8' : i % 2 ? '#bede59' : '#ffcf69';
      ctx.fillRect(x - 3, y, 5, 2);
      ctx.fillRect(x + flip - 1, y - 2, 4, 2);
    }
  }
  if (s.rain < 0.38) {
    const n = skyPower() === 2 ? 42 : 24;
    for (let i = 0; i < n; i++) {
      const phase = t * (1 + (i % 3) * 0.35) + i * 1.3;
      const x = Math.round(
          (i * 283 + t * (s.inside ? 6 : 17) + s.windTime * 23 + Math.sin(phase) * 11 + VW) % VW,
        ),
        y = Math.round((i * 97 + t * (s.inside ? 5 : 12) + Math.cos(phase) * 7 + VH) % VH);
      const fly = !s.inside && s.night > 0.23;
      ctx.globalAlpha = 0.42 + Math.sin(phase) * 0.34;
      if (fly) {
        ctx.fillStyle = '#ffd86655';
        ctx.fillRect(x - 3, y - 3, 9, 9);
      }
      ctx.fillStyle = fly ? '#fffa91' : s.cave ? '#bfdefc' : s.healed ? '#ffcdb8' : '#ffed93';
      ctx.fillRect(x, y, fly ? 3 : 2, fly ? 3 : 2);
    }
  }
  ctx.restore();
}
