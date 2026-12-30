'use strict';
// O destino identifica o cenário. As chaves de navegação permanecem
// compatíveis com os mapas, a bússola e os arquivos antigos.
const landmarks309 = {
  'forest:templepath':'grove', 'templepath:forest':'grove',
  'temple:cripta':'vault','cripta:temple':'vault','cripta:forest':'vault','galerias:cripta':'vault',
  'porto:avesso':'ferry','avesso:porto':'ferry',
  'palacio:coracao':'shrine','coracao:palacio':'shrine'
};
function doorLink(a, ex) {
  return !!(a.room || AREAS[ex.to]?.room);
}
function passageKind(key, ex) {
  if (doorLink(AREAS[key], ex)) return 'door';
  const landmark=landmarks309[key+':'+ex.to];
  if(landmark)return landmark;
  if (
    [
      'lago:ilha',
      'ilha:lago',
      'templepath:temple',
      'temple:templepath',
      'auralis:subsolo',
      'subsolo:auralis',
    ].includes(key + ':' + ex.to)
  )
    return 'steps';
  return 'path';
}
function closeToDoor(ex, automatic) {
  const inside = areaDef().room,
    dy = state.y - ex.y;
  return (
    Math.abs(state.x - ex.x) <= (automatic ? 23 : 40) &&
    (inside ? dy >= (automatic ? -6 : -55) : dy >= -25 && dy <= (automatic ? -9 : 39)) &&
    clearLine(state, ex)
  );
}
function crossDoor(ex) {
  if (runtime.passage || runtime.arena || !playing() || exitLockReason(ex)) return;
  const out = !!areaDef().room;
  resetKeys();
  state.dir = out ? 'down' : 'up';
  runtime.passage = { ex, out, time: 0, arrived: false };
  runtime.moving = runtime.running = false;
  runtime.pace = 0;
  runtime.gesture = 0;
  beep(148, 0.09, 'triangle', 0.13);
  beep(96, 0.13, 'triangle', 0.1, 0.08);
}
function walkThroughDoor(dy) {
  const a = areaDef();
  if (!dy || (a.room ? dy < 0 : dy > 0) || runtime.arena || runtime.dash || runtime.swing) return false;
  const door = a.exits?.find((ex) => doorLink(a, ex) && closeToDoor(ex, true));
  if (!door) return false;
  crossDoor(door);
  return !!runtime.passage;
}
function advancePassage(dt) {
  const p = runtime.passage;
  p.time += dt;
  if (!p.arrived && p.time >= 0.24) {
    p.arrived = true;
    state.dir = p.out ? 'down' : 'up';
    enterArea(p.ex.to, { x: p.ex.sx, y: p.ex.sy });
    runtime.passage = p;
    runtime.hitCd = Math.max(runtime.hitCd, 1);
    beep(115, 0.09, 'triangle', 0.1);
  }
  if (p.time >= 0.52) {
    resetKeys();
    runtime.passage = null;
  }
}
function passageShade() {
  const p = runtime.passage;
  if (!p) return;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, (p.time - 0.07) / 0.15, (0.52 - p.time) / 0.22));
  ctx.fillStyle = '#0d1324';
  ctx.fillRect(0, 0, VW, VH);
  ctx.restore();
}
function drawMat(x, y, out) {
  const r = (dx, dy, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x + dx, y + dy, w, h);
  };
  const trim = '#ffda83';
  r(-35, -12, 70, 32, '#462639');
  r(-33, -10, 66, 28, '#983747');
  for (const dx of [-31, 29]) r(dx, -10, 2, 28, trim);
  for (const dy of [-8, 14]) r(-31, dy, 62, 2, trim);
  for (let u = -29; u <= 29; u += 4) r(u, 20, 2, 3, '#e8ae60');
  for (let i = -5; i <= 5; i++) r(i * 2, 2 + (out ? 1 : -1) * (5 - 2 * Math.abs(i)), 2, 4, trim);
}
function facadeDoor(ex, x, y) {
  // A soleira fica 30 px ao norte da posição de interação.
  const base = y - 30;
  if (state.y < ex.y - 42 && Math.abs(state.x - ex.x) < 76) return;
  const p = runtime.passage;
  const opening = p && (p.arrived ? p.out && p.ex.sx === ex.x : p.ex === ex);
  const f = opening ? Math.min(1, (p.arrived ? 0.52 - p.time : p.time) / 0.15) : 0;
  const r = (dx, dy, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x + dx, base + dy, w, h);
  };
  r(-21, -55, 42, 55, '#402137');
  r(-19, -53, 38, 53, '#975633');
  r(-16, -49, 32, 49, '#161826');
  r(-23, -56, 46, 4, '#59332a');
  r(-21, -55, 42, 2, '#f9bd60');
  const w = Math.round(15 * (1 - f));
  for (const d of [-1, 1]) {
    const u = d < 0 ? -15 : 15 - w;
    if (!w) continue;
    r(u, -47, w, 46, '#73352a');
    r(u, -46, w, 37, '#af5934');
    for (let i = 1; i < w; i += 5) r(u + i, -45, 1, 35, '#ce7840');
    r(u, -37, w, 2, '#643338');
    r(u, -14, w, 2, '#643338');
    if (w > 6) r(d < 0 ? u + w - 5 : u + 2, -27, 3, 4, '#ffe081');
  }
  r(-25, -2, 50, 6, '#6d4950');
  r(-24, -2, 48, 3, '#ebc088');
}
function stoneSteps(x, y, locked, down) {
  const r = (dx, dy, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x + dx, y + dy, w, h);
  };
  for (let i = 0; i < 4; i++) {
    const width = 29 + 3 * i,
      top = i * 8 - 14;
    r(-width, top, width * 2, 9, '#423246');
    r(1 - width, top + 1, width * 2 - 2, 6, '#947469');
    r(2 - width, top + 1, width * 2 - 4, 3, '#dac19a');
    r(-13 + 7 * i, top + 1, 2, 6, '#6b514d');
  }
  for (const d of [-1, 1]) {
    r(39 * d - 6, -23, 12, 32, '#4b394f');
    r(39 * d - 4, -20, 8, 26, '#987562');
    r(39 * d - 8, -25, 16, 6, '#f1c580');
  }
  if (locked) {
    for (let u = -36; u < 39; u += 6) {
      const dy = -18 + Math.round(11 * (1 - (u / 36) ** 2));
      r(u - 4, dy - 3, 8, 6, '#352839');
      r(u - 3, dy - 2, 6, 3, '#e9bc78');
    }
    r(-7, -11, 14, 14, '#6d3530');
    r(-5, -9, 10, 10, '#ffbf58');
    r(-1, -7, 3, 6, '#533044');
  } else
    for (let i = -4; i <= 4; i++) {
      r(2 * i, -30 + (down ? 1 : -1) * (4 - 2 * Math.abs(i)), 2, 4, '#ffe289');
    }
}
function trailSign(a, ex, x, y, locked) {
  const horizontal = Math.min(ex.x, a.w - ex.x) < Math.min(ex.y, a.h - ex.y);
  const right = ex.x > a.w / 2;
  const r = (dx, dy, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x + dx, y + dy, w, h);
  };
  r(-14, 1, 30, 5, '#24183360');
  r(-5, -54, 10, 55, '#442535');
  r(-3, -52, 5, 53, '#b5683c');
  r(-23, -46, 46, 27, '#3d2131');
  r(-21, -44, 42, 23, '#9e502f');
  r(-21, -44, 42, 3, '#efaa57');
  r(-21, -23, 42, 2, '#75322a');
  const ink = locked ? '#ffd58a' : '#fff6c4';
  if (locked) {
    r(-6, -41, 12, 10, ink);
    r(-4, -39, 8, 6, '#9e502f');
    r(-8, -34, 16, 10, ink);
    r(-1, -32, 3, 6, '#603044');
  } else
    for (let i = -3; i <= 3; i++) {
      const q = 5 - Math.abs(i) * 2;
      if (horizontal) r((right ? 1 : -1) * q - 2, i * 2 - 34, 5, 2, ink);
      else r(i * 2 - 1, (ex.y > a.h / 2 ? 1 : -1) * q - 35, 2, 5, ink);
    }
}
function passageLocked(a, ex) {
  if (ex !== a.portal && ex !== a.portal2) return !!exitLockReason(ex);
  if (state.area === 'village')
    return ex === a.portal ? !state.lariMet || !villageReady() : !villageReady() && !state.lariMet;
  if (state.area === 'forest') return !['temple', 'boss', 'done', 'beacons'].includes(state.quest);
  return ex.to === 'temple' && state.runesLit < 3;
}
function villageReady() {
  return ['torches', 'temple', 'boss', 'done', 'beacons'].includes(state.quest);
}
function drawPassages(a, queue) {
  for (const ex of [a.portal, a.portal2, ...(a.exits || [])]) {
    if (!ex) continue;
    const x = ex.x - runtime.camX,
      y = ex.y - runtime.camY;
    if (x < -95 || y < -95 || x > VW + 95 || y > VH + 115) continue;
    const kind = passageKind(state.area, ex);
    if (kind === 'door') {
      drawMat(x, a.room ? y + 9 : y - 8, a.room);
      if (!a.room && distance(state, ex) < 220 && !closeToDoor(ex, false) && !runtime.passage)
        queue.push({ k: ex.y - 28, f: () => label(ex.label, Math.max(96, Math.min(VW - 96, x)), y - 100) });
      if (!a.room) queue.push({ k: ex.y - 29, f: () => facadeDoor(ex, x, y) });
      continue;
    }
    const locked = passageLocked(a, ex);
    if (locked && ex.req === 'ancestral' && runtime.boss && distance(runtime.boss, ex) < 132) continue;
    if (kind!=='steps' && kind!=='path') {
      const t=options.motion?runtime.time:0;
      const bob=kind==='ferry'?Math.round(Math.sin(t*2.1)*2):0;
      const u=Math.round(Math.max(69,Math.min(a.w-69,ex.x))-runtime.camX);
      const v=Math.round(Math.max(119,ex.y+(kind==="ferry"&&state.area==="porto"?94:14))-runtime.camY);
      const scale=kind==='grove'?1.12:1;
      ctx.save();
      ctx.fillStyle='#1f15395a';
      ctx.beginPath();
      ctx.ellipse(u,v-10,62,13,0,0,Math.PI*2);
      ctx.fill();
      if(locked)ctx.globalAlpha=.86;
      drawSprite(IMG['path-'+kind],u,v+bob,144*scale,128*scale);
      if(locked){
        ctx.fillStyle='#361d37';ctx.fillRect(u-13,v-29,26,23);
        ctx.strokeStyle='#ffe69d';ctx.lineWidth=3;ctx.strokeRect(u-5,v-24,10,9);
        ctx.fillStyle='#ffb13f';ctx.fillRect(u-8,v-19,16,10);
        ctx.fillStyle='#562940';ctx.fillRect(u-2,v-16,4,5);
      }else if(kind==='shrine'){
        flame309(ctx,u,v-87,t,2);
      }else if(kind==='grove'&&options.particles){
        for(let i=0;i<6;i++){
          ctx.fillStyle=i%2?'#fff6bc':'#ffa6ce';
          ctx.fillRect(u+Math.round(52*Math.sin(i*31+t)),v-98+Math.floor((i*37+t*24)%100),5,3);
        }
      }
      ctx.restore();
    } else if (kind === 'steps') {
      stoneSteps(x, y, locked, ['templepath', 'subsolo', 'lago'].includes(ex.to));
    } else queue.push({ k: ex.y, f: () => trailSign(a, ex, x, y, locked) });
    if (distance(state, ex) > 74 && x >= 0 && y >= 0 && x <= VW && y <= VH)
      queue.push({
        k: Infinity,
        f: () =>
          label(
            (locked ? '× ' : '') + ex.label,
            Math.min(VW - 112, Math.max(112, x)),
            Math.max(23, Math.min(VH - 15, y + (kind==='ferry' && state.area==='porto' ? -45 : 32))),
          ),
      });
  }
}
function interactionLabel(a, t) {
  const ex =
    t.kind === 'exit'
      ? a.exits[t.i]
      : t.kind === 'portal'
        ? a.portal
        : t.kind === 'portal2'
          ? a.portal2
          : null;
  if(t.kind==='campfire')return ptBR.passages_descansar_e_salvar;
  if(t.kind==='torch')return ptBR.passages_lia_tecnica_da_coruja;
  if (!ex) return ptBR.passages_interagir;
  if (doorLink(a, ex)) return a.room ? ptBR.passages_sair + ex.label : ptBR.passages_entrar + ex.label;
  return (passageLocked(a, ex) ? ptBR.passages_fechado : ptBR.passages_e_ou_balao) + ex.label;
}
