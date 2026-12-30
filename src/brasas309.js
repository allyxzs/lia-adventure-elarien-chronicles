'use strict';

// A aparência pertence ao arquivo. Em partidas antigas ou com um traje
// desconhecido, só a preferência visual volta ao padrão.
function skin309(player = state) {
  return outfit310('julia',player);
}
function travelerStill(id, skin = outfit310(id)) {
  return dress310(IMG[id === 'julia' && skin !== 'forest' ? 'ember0' : id + '0'],id,skin);
}
function ignite309(e, power, skill, charged) {
  // Reacender não reinicia o pavio de um pulso pendente nem soma pilhas.
  e.burn = {
    delay: e.burn?.delay ?? 0.48,
    left: Math.max(e.burn?.left || 0, skill ? 5 : charged ? 4 : 2),
    damage: Math.max(e.burn?.damage || 0, power * 0.115),
  };
}
function tickBurn309(dt) {
  for (const e of runtime.enemies) {
    const b = e.burn;
    if (!b) continue;
    if (e.dead) {
      delete e.burn;
      continue;
    }
    if (!ready(e)) continue;
    b.delay -= dt;
    if (b.delay > 0) continue;
    b.delay += 0.48;
    damageEnemy(e, b.damage, { x: e.x, y: e.y, hero: 'julia', periodic: true });
    if (--b.left === 0 || e.dead) delete e.burn;
    if (runtime.dialogue || runtime.over) break;
  }
}

// Chamas desenhadas por fileiras. Cada língua tem um núcleo e uma ponta
// que deriva ao subir. A cadência é comum às mãos, ao cenário e aos alvos.
function flame309(g, x, y, t, size = 1) {
  const f = Math.floor(8 * t);
  const old = g.fillStyle;
  for (let row = 0; row < 12; row++) {
    const w = [2, 3, 4, 4, 4, 3, 3, 2, 2, 1, 1, 0][row];
    const u = Math.round(x + size * (row < 4 ? 0 : Math.sin(f * 0.78 - row * 0.48) * row * 0.21));
    const v = Math.round(y - size * row);
    if (row === 11 && f % 3 === 1) continue;
    for (let layer = 0; layer < 3; layer++) {
      const h = w - layer;
      if (h < 0 || row > 11 - layer * 3) break;
      g.fillStyle = layer === 0 ? '#e63536' : layer === 1 ? '#ff901d' : row < 4 ? '#fffce2' : '#ffec6a';
      g.fillRect(u - h * size, v, (h * 2 + 1) * size, size);
    }
  }
  g.fillStyle = old;
}
function fireDance309(g, action, dir, p, bob, settings) {
  const side = dir === 'left' || dir === 'right',
    back = dir === 'up';
  const ring = action === 'skill',
    ward = action === 'defend',
    charge = action === 'charge';
  const time = settings.motion === false ? 0 : p;
  const sparkles = settings.particles !== false;
  if (action === 'dodge' && sparkles) {
    for (let j = 0; j < 4; j++)
      flame309(g, side ? 38 - j * 10 : 36 + j * 9, 100 + Math.round(Math.sin(time * 6 + j) * 4), time + j);
  }
  if (!(ring || ward || charge || action === 'attack' || action === 'victory')) return;
  if (charge || (!ward && p < 0.4) || action === 'victory') {
    for (const k of side ? [1] : [-1, 1])
      flame309(g, 48 + k * (side ? 19 : 23), 59 + bob, 2 * time, charge || p > 0.23 ? 2 : 1);
    return;
  }
  const t = ward ? time : Math.min(1, (p - 0.4) / 0.6);
  const count = ring ? 18 : ward ? 6 : 9;
  const r = ward ? 39 : (ring ? 58 : 40) + (1 - (1 - t) ** 3) * (ring ? 69 : settings.charged ? 78 : 60);
  const angle = side ? 0 : back ? -Math.PI / 2 : Math.PI / 2;
  for (let i = 0; i < count; i++) {
    const a = ring || ward ? Math.PI * 2 * (i / count + time * 0.23) : angle + (i / (count - 1) - 0.5) * 2.45;
    const x = 48 + r * Math.cos(a),
      y = ward ? 81 + 19 * Math.sin(a) : 75 + r * 0.61 * Math.sin(a);
    flame309(g, x, y, time + i * 0.31, ward || t > 0.7 || i % 2 ? 1 : 2);
    if (!sparkles) continue;
    g.fillStyle = i % 2 ? '#fff5a3' : '#ff8448';
    g.fillRect(Math.round(x + 5 * Math.cos(a)), Math.round(y - 21 - 14 * ((i * 0.27 + time) % 1)), 3, 3);
  }
}
function body309(g, act, dir, p, i, bob, motion, skin) {
  const side = dir === 'left' || dir === 'right',
    back = dir === 'up',
    run = act === 'run';
  const stand = side ? 8 : back ? 4 : 0,
    cycle = Math.floor(p * 8) % 8;
  let index = stand,
    dx = 0,
    dy = bob,
    mirror = false;
  if (act === 'walk' || run) {
    // Os dois apoios alternam, inclusive de costas. No perfil o passo
    // aberto intercala o contato com a suspensão da corrida.
    if (side) index = [9, 9, 10, 8, run ? 11 : 9, run ? 11 : 9, 8, 10][cycle];
    else {
      index = stand + [1, 2, 0, 0, 3, 1, 0, 0][cycle];
      mirror = cycle >= 4;
    }
  } else if (act === 'dodge') {
    index = side ? 11 : stand + 2;
  } else if (['attack', 'skill', 'charge', 'defend', 'victory', 'interact'].includes(act)) {
    const release = act === 'victory' || act === 'defend' || (p >= 0.4 && p < 0.82 && act !== 'charge');
    index = side ? (release ? 15 : 14) : release ? (back ? 13 : 12) : stand;
    if (motion) dx = side ? (p < 0.4 ? -2 : Math.round(5 * (1 - p))) : 0;
    if (act === 'victory') dy -= motion ? Math.round(Math.sin(p * Math.PI) * 9) : 0;
  }
  const frame = IMG['ember' + index];
  g.save();
  if (mirror) {
    g.translate(96, 0);
    g.scale(-1, 1);
  }
  const crouch = act === 'rest' ? 12 : act === 'hurt' ? 6 : act === 'interact' ? 4 : 0;
  // Os pés ficam no chão durante a respiração e a fala.
  const grounded = ['idle', 'rest', 'talk', 'interact', 'defend'].includes(act);
  const offset = crouch + (grounded ? dy : 0);
  g.translate(dx, grounded ? 0 : dy);
  if (offset) {
    g.translate(0, offset);
    g.scale(1, (110 - offset) / 110);
  }
  g.drawImage(dress310(frame,'julia',skin), 0, 0);
  if (index === 0) {
    if (act === 'rest' || (motion && act === 'idle' && i === 3)) {
      for (const eye of [41, 55]) {
        g.fillStyle = '#f39c59';
        g.fillRect(eye - 4, 28, 8, 8);
        g.fillStyle = '#341324';
        g.fillRect(eye - 4, 32, 8, 2);
      }
    }
    if (act === 'talk' && i % 2) {
      g.fillStyle = '#702037';
      g.fillRect(46, 39, 4, 3);
    }
  }
  g.restore();
}

function wardrobe309(hero='julia') {
  panel(skinLabel310(hero), !runtime.arena);
  el('p', ptBR.looks_info);
  const deck = el('div', '', page, 'looks309');
  const reduced = !options.motion || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const views = [];
  for (const [id, label] of [
    ['normal', ptBR.looks_normal],
    ...(hero==='julia'?[['forest',ptBR.looks_forest]]:[]),
    fabrics310[hero],
  ]) {
    const selected = outfit310(hero) === id;
    const card = el('article', '', deck, selected ? 'equipped' : '');
    const c = el('canvas', '', card);
    c.width = 216;
    c.height = 140;
    c.setAttribute('aria-hidden', 'true');
    el('h3', label, card);
    const b = button(
      selected ? ptBR.looks_active : ptBR.looks_pick,
      () => {
        state.skins = { ...state.skins, [hero]: id };
        updateHUD();
        if (!runtime.arena) saveGame();
        wardrobe309(hero);
        page.querySelector('.looks309 button:enabled')?.focus({ preventScroll: true });
      },
      card,
      selected,
    );
    b.setAttribute('aria-label', b.textContent + ' · ' + label);
    views.push([c.getContext('2d'), id]);
  }
  if (runtime.arena) el('p', ptBR.looks_arena);
  button(ptBR.looks_back, groupMenu);
  let last = -100;
  const start = performance.now();
  function paint(ms) {
    if (!deck.isConnected || modal.classList.contains('hidden')) return;
    if (ms - last >= 65) {
      last = ms;
      const t = (ms / 1000) % 7;
      for (const [g, id] of views) {
        const green = id === 'forest';
        g.fillStyle = green ? '#123351' : '#33204e';
        g.fillRect(0, 0, 216, 140);
        for (let j = 0; j < 31; j++) {
          g.fillStyle = (j + Math.floor(ms / 350)) % 5 ? '#b5bcf5' : '#ffed93';
          g.fillRect((37 * j + 9) % 216, (j * 59) % 88, 2, 2);
        }
        for (let j = 0; j < 14; j++) {
          g.fillStyle = green ? '#195665' : '#68315c';
          const h = 29 + ((j * 13) % 39);
          for (let k = 0; k < h; k += 4)
            g.fillRect((j * 17 - k / 3) | 0, 116 - h + k, 2 + Math.ceil(k / 1.5), 5);
        }
        g.fillStyle = green ? '#227876' : '#944358';
        g.fillRect(0, 112, 216, 28);
        g.fillStyle = '#1a173a';
        g.fillRect(79, 119, 58, 6);
        const walk = t >= 3 && t < 5,
          cast = t >= 5 && t < 6;
        ensemble308.pose(
          g,
          hero,
          walk ? 'walk' : cast ? 'attack' : 'idle',
          walk || cast ? 'right' : 'down',
          walk ? (t * 1.6) % 1 : cast ? t - 5 : (t / 3) % 1,
          108,
          122,
          { skin: id, motion: !reduced },
        );
        partnerArt310(g,hero,33,124,ms/1000,walk,cast,false,1);
        if(hero==='julia') flame309(g, 183, 129, ms / 1000, 2);
      }
    }
    if (!reduced) requestAnimationFrame((now) => paint(Math.max(0, now - start)));
  }
  paint(0);
}
