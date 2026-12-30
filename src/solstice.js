'use strict';
// Letreiramento próprio, desenhado uma vez em unidades inteiras.
function gildedTitle() {
  const c = $('wordmark').getContext('2d');
  const alphabet = {
    L: [24, 24, 24, 24, 24, 24, 31],
    I: [31, 14, 14, 14, 14, 14, 31],
    A: [14, 27, 27, 31, 27, 27, 27],
    D: [30, 27, 27, 27, 27, 27, 30],
    V: [27, 27, 27, 27, 27, 14, 4],
    E: [31, 24, 24, 30, 24, 24, 31],
    N: [17, 25, 29, 31, 23, 19, 17],
    T: [31, 31, 14, 14, 14, 14, 14],
    U: [27, 27, 27, 27, 27, 27, 14],
    R: [30, 27, 27, 30, 28, 30, 27],
  };
  function line(text, w, h, top, colors) {
    const origin = Math.round((181 - w * (text.length * 6 - 1)) / 2);
    function pass(d, r, color) {
      c.fillStyle = color;
      [...text].forEach((letter, i) =>
        alphabet[letter].forEach((row, j) => {
          for (let k = 0; k < 5; k++)
            if (row & (16 >> k))
              c.fillRect(origin + (i * 6 + k) * w - r, top + d + j * h - r, w + 2 * r, h + 2 * r);
        }),
      );
    }
    pass(4, 2, '#2b1446');
    pass(2, 2, '#2b1446');
    pass(0, 2, '#2b1446');
    pass(3, 0, '#612187');
    pass(1, 1, '#aa205a');
    const gradient = c.createLinearGradient(0, top, 0, top + 7 * h);
    colors.forEach((v, i) => {
      gradient.addColorStop(i / colors.length, v);
      gradient.addColorStop((i + 1) / colors.length, v);
    });
    pass(0, 0, gradient);
  }
  line('LIA', 7, 6, 4, ['#fff9d8', '#ffd2ab', '#ff8f9a', '#ff5d93', '#f13876']);
  line('ADVENTURE', 3, 3, 49, ['#ffffdb', '#ffe781', '#ffad39']);
  for (const [x, y, n] of [
    [12, 29, 4],
    [21, 15, 2],
    [164, 36, 2],
    [157, 22, 4],
    [171, 11, 2],
    [87, 5, 3],
  ]) {
    c.fillStyle = '#fff5b3';
    c.fillRect(x - n, y, n * 2 + 1, 1);
    c.fillRect(x, y - n, 1, n * 2 + 1);
    c.fillRect(x - 1, y - 1, 3, 3);
  }
}
gildedTitle();
function prepareSolstice() {
  const marks = ['icons3', 'icons49', 'icons48', 'flora0'];
  document.querySelectorAll('.title-buttons button').forEach((b, i) => {
    const img = IMG[marks[i]],
      copy = i === 1 ? controlGlyph('book') : crop(img, 0, 0, img.width, img.height);
    copy.setAttribute('aria-hidden', 'true');
    b.prepend(copy);
  });
  const fireflies = document.querySelector('.embers');
  for (let i = 0; i < 24; i++) {
    const light = document.createElement('i');
    light.style.cssText =
      'left:' +
      ((i * 47) % 100) +
      '%;top:' +
      ((i * 31) % 98) +
      '%;animation-delay:-' +
      ((i * 3.13) % 9) +
      's';
    fireflies.append(light);
  }
  // As ações móveis continuam nos próprios botões, inclusive para toques simultâneos.
  for (const b of document.querySelectorAll('.mobile-buttons button,.hud-buttons button')) {
    b.setAttribute('aria-label', commands[b.dataset.k] || b.title);
    const action = b.dataset.k || b.id.slice(4);
    if (action === 'owl') b.replaceChildren(crop(IMG.owl, 0, 0, IMG.owl.width, IMG.owl.height));
    else b.replaceChildren(controlGlyph(action));
  }
}
// Máscaras de 14 unidades. O desenho não depende das fontes de emoji do aparelho.
function controlGlyph(kind) {
  const patterns = {
    pause: ['3 2 3 10', '8 2 3 10'],
    mute: ['4 3 2 8', '4 2 8 2', '10 2 2 8', '1 9 5 3', '7 8 5 3'],
    run: ['5 1 6 3', '6 4 5 6', '4 7 3 4', '2 9 9 3', '1 5 3 1', '0 7 3 1', '2 11 10 2 2', '6 2 4 1 1'],
    dodge: [
      '1 3 3 2',
      '3 5 3 2',
      '5 7 3 1',
      '3 8 3 2',
      '1 10 3 2',
      '6 3 3 2 1',
      '8 5 3 2 1',
      '10 7 3 1 1',
      '8 8 3 2 1',
      '6 10 3 2 1',
    ],
    swap: [
      '1 4 11 2',
      '8 2 2 2',
      '10 3 2 4',
      '12 4 1 2',
      '2 8 11 2 1',
      '4 10 2 2 1',
      '2 7 2 4 1',
      '1 8 1 2 1',
    ],
    interact: [
      '3 2 8 1',
      '1 3 12 7',
      '3 10 4 1',
      '3 11 2 1',
      '3 12 1 1',
      '3 5 2 2 3',
      '6 5 2 2 3',
      '9 5 2 2 3',
    ],
    inventory: [
      '5 1 4 1',
      '4 2 2 2',
      '8 2 2 2',
      '2 4 10 8 2',
      '3 3 8 3',
      '3 6 8 1 3',
      '6 6 2 2 1',
      '1 8 2 4',
      '11 8 2 4',
      '3 9 8 3',
      '4 10 6 2 2',
      '3 12 8 1 2',
    ],
    worldmap: [
      '1 3 3 9 1',
      '3 2 2 9 1',
      '5 3 2 9',
      '7 4 2 9',
      '9 3 2 9 1',
      '11 2 2 9 1',
      '3 6 1 1 3',
      '5 7 1 1 3',
      '7 6 1 1 3',
      '9 4 3 3 2',
      '10 7 1 1 2',
    ],
    book: ['3 2 9 10 2', '2 3 2 9', '3 10 9 3', '4 11 7 1 1', '7 3 1 5 1', '5 5 5 1 1', '6 4 3 3'],
    heal: [
      '5 1 4 2',
      '4 3 6 1 1',
      '5 4 4 2 1',
      '3 6 8 6 1',
      '2 7 10 4 1',
      '4 12 6 1',
      '3 8 8 3 2',
      '4 7 6 5 2',
      '4 7 2 2 1',
    ],
    perch: [
      '8 1 5 4 1',
      '6 3 6 4 1',
      '4 5 5 4',
      '3 7 4 4',
      '4 9 6 1',
      '3 10 2 2',
      '1 12 2 1',
      '5 8 2 1 3',
      '7 6 2 1 3',
      '9 4 2 1 3',
    ],
    attack: [
      '10 1 3 3 1',
      '9 2 3 3 1',
      '8 3 3 3 1',
      '7 4 3 3 1',
      '6 5 3 3 1',
      '5 6 3 3 1',
      '4 7 3 3 1',
      '2 6 2 2',
      '3 8 3 2',
      '5 9 2 2',
      '6 10 2 2',
      '1 11 3 2',
      '2 10 2 1',
    ],
  };
  const icon = document.createElement('canvas');
  icon.width = icon.height = 14;
  const pen = icon.getContext('2d');
  for (const box of patterns[kind]) {
    const [x, y, w, h, index = 0] = box.split(' ').map(Number);
    pen.fillStyle = ['#ffc05a', kind === 'attack' ? '#b3faff' : '#ffefbf', '#e55845', '#153345'][index];
    pen.fillRect(x, y, w, h);
  }
  icon.setAttribute('aria-hidden', 'true');
  return icon;
}
window.addEventListener('keydown', (e) => {
  if (runtime.started || tab || !e.code.startsWith('Arrow') || padScope() !== $('title-screen')) return;
  e.preventDefault();
  const buttons = [...document.querySelectorAll('.title-buttons button:enabled')];
  const step = ['ArrowDown', 'ArrowRight'].includes(e.code) ? 1 : -1;
  const pos = buttons.indexOf(document.activeElement);
  buttons[
    pos < 0 ? (step < 0 ? buttons.length - 1 : 0) : (pos + buttons.length + step) % buttons.length
  ].focus();
});

// Cada arranjo usa a linha de base de uma peça já colocada pelo desenho do mapa.
// O canteiro não entra na física. Flores coletáveis continuam com o seu brilho.
const summerCourt = [
  [0, 764, 454, 38],
  [1, 789, 460, 24],
  [2, 1138, 455, 39],
  [1, 1162, 457, 24],
  [3, 760, 655, 44],
  [0, 788, 680, 38],
  [1, 757, 686, 21],
  [3, 1162, 667, 52],
  [2, 1140, 682, 34],
  [1, 1183, 683, 24],
  [0, 508, 290, 34],
  [13, 630, 282, 51],
  [3, 499, 454, 41],
  [4, 527, 471, 30],
  [13, 893, 305, 56],
  [13, 1010, 305, 56],
  [12, 1230, 326, 39],
  [0, 1450, 320, 36],
  [1, 632, 737, 29],
  [4, 709, 745, 31],
  [2, 600, 755, 31],
  [0, 1250, 730, 38],
  [1, 1290, 731, 25],
  [3, 1207, 727, 40],
  [14, 772, 550, 43],
  [14, 1155, 550, 43],
  [2, 748, 561, 29],
  [0, 1176, 570, 30],
  [2, 422, 599, 37],
  [3, 434, 610, 26],
  [2, 1498, 580, 37],
  [3, 1490, 607, 31],
  [0, 1618, 237, 36],
  [2, 1670, 239, 33],
  [0, 884, 1009, 39],
  [0, 1033, 1009, 39],
  [1, 908, 1016, 25],
  [1, 1011, 1018, 25],
];
const biomeArt = {
  campos: [1, 0, 3],
  forest: [4, 3, 2],
  templepath: [3, 0, 4],
  temple: [14, 12],
  cripta: [5, 9],
  vale: [5, 3, 2],
  miralume: [13, 2, 1],
  rota: [7, 1, 3],
  lago: [7, 2, 1],
  ilha: [2, 3, 4],
  bosque: [5, 4, 3],
  caverna: [5, 8],
  mina: [8, 9],
  galerias: [9, 5],
  montanhas: [9, 11, 2],
  ponte: [11, 1],
  observatorio: [8, 14],
  auralis: [12, 13, 0],
  jardins: [0, 2, 1],
  biblioteca: [14, 12],
  subsolo: [9, 5],
  noctel: [11, 9],
  cinzas: [11, 9],
  pantano: [5, 4, 7],
  porto: [10, 13, 14],
  costa: [10, 7],
  fortaleza: [9, 11],
  santuario: [2, 8],
  eclipse: [9, 2],
  palacio: [14, 8],
  coracao: [0, 8, 2],
  varzea: [7, 2],
  avesso: [10, 9],
};
function herbarium(a) {
  if (state.area === 'village') return summerCourt;
  if (a.room)
    return [
      [12, 245, 153, 46],
      [14, 725, 153, 45],
    ];
  const keys = biomeArt[state.area];
  if (!keys) return [];
  const rows = [];
  for (const p of a.props || []) {
    if (
      p.flat ||
      p.rot ||
      p.h < 74 ||
      p.w < 50 ||
      !p.base ||
      /chimney|smoke|bridge|sundisc|falls|deck/.test(p.img)
    )
      continue;
    const n = Math.floor(p.x + p.base);
    if (n % 3 === 0) continue;
    const x = p.x + p.w * (n % 2 ? 0.21 : 0.79),
      y = p.base + 6;
    if ((a.waters || []).some((w) => x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h)) continue;
    rows.push([keys[n % keys.length], Math.round(x), y, 26 + (n % 19)]);
  }
  return rows;
}
function ornamentList(a) {
  if (runtime.orchard?.zone !== a) runtime.orchard = { zone: a, rows: herbarium(a) };
  return runtime.orchard.rows;
}
function queueOrnaments(fila) {
  const t = options.motion ? runtime.time : 0;
  for (const [i, x, y, h] of ornamentList(areaDef())) {
    const px = x - runtime.camX,
      py = y - runtime.camY;
    if (px < -60 || py < -10 || px > VW + 60 || py > VH + 60) continue;
    fila.push({
      k: y,
      f: () => {
        const flicker = Math.sin(t * 2.4 + x);
        if (i === 5 || i === 14 || i === 8) {
          const glint = ctx.createRadialGradient(px, py - h / 2, 0, px, py - h / 2, h);
          glint.addColorStop(0, i === 14 ? '#ffb54188' : '#64fff479');
          glint.addColorStop(1, '#ffffff00');
          ctx.fillStyle = glint;
          ctx.fillRect(px - h, py - h * 1.5, h * 2, h * 2);
        }
        groundShadow(px, py - 2, h * 0.4, 4, 0.23);
        drawSprite(IMG['flora' + i], px, py, h, h, x % 2 === 0);
        if (i < 3 && x % 4 === 0 && options.particles && skyPower() && !skyState().night) {
          const bx = px + Math.round(Math.sin(t * 1.7 + x) * 20),
            by = py - h - 7 + Math.round(flicker * 5);
          const spread = Math.round(2 + Math.sin(15 * t) * 2);
          ctx.fillStyle = '#51363e';
          ctx.fillRect(bx - 1, by - 2, 2, 5);
          ctx.fillStyle = i === 2 ? '#ffb655' : '#fffcc0';
          for (const dir of [-1, 1]) {
            ctx.fillRect(bx + dir * (1 + spread / 2) - spread / 2, by - 4, spread, 4);
            ctx.fillRect(bx + dir * 2 - 1, by, 2, 2);
          }
        }
      },
    });
  }
}
function paintUnderstory(a) {
  const cx = runtime.camX,
    cy = runtime.camY;
  const emblem = (x, y, size) => {
    ctx.save();
    ctx.globalAlpha = 0.57;
    ctx.drawImage(
      IMG.flora15,
      Math.round(x - cx - size / 2),
      Math.round(y - cy - size * 0.36),
      size,
      Math.round(size * 0.72),
    );
    ctx.restore();
  };
  if (a.room) emblem(480, 300, 135);
  if (state.area === 'village') emblem(960, 556, 132);
  if (['lago', 'rota', 'pantano', 'ilha', 'varzea', 'miralume', 'jardins'].includes(state.area)) {
    for (const w of a.waters || []) {
      if (w.w < 120 || w.h < 92) continue;
      for (let i = 0; i < Math.min(8, Math.floor(w.h / 112) + 1); i++) {
        const x = w.x + (i % 2 ? w.w - 40 : 35) + ((i * 17) % 27) - cx,
          y = w.y + 60 + ((i * 149) % (w.h - 60)) - cy;
        if (x < -50 || y < -40 || x > VW + 50 || y > VH + 50) continue;
        const size = 29 + (i % 3) * 7;
        drawSprite(
          IMG.flora6,
          x,
          y + (options.motion ? Math.sin(runtime.time * 1.6 + i) * 2 : 0),
          size,
          size,
        );
      }
    }
  }
}

// Réplicas de luz sobre a baía, andorinhas e pétalas na mesma escala do fundo.
let lastBay309=-100;
function bay309(ms){
  if(ms-lastBay309<60)return;
  lastBay309=ms;
  const g=$('bay').getContext('2d');
  g.clearRect(0,0,960,540);
  if(!options.motion||options.quality==='eco')return;
  const t=ms/1000;
  for(let j=0;j<7;j++){
    const x=Math.round(955-(16*t+23*j)%1050),y=Math.round(115+j%4*9+13*Math.sin(t+j));
    const lift=Math.round(Math.sin(6*t+j)*3);
    for(const side of [-1,1]){
      g.fillStyle='#516ab0';g.fillRect(x+side*2,y+1,3,2);
      g.fillStyle='#fffcef';g.fillRect(x+side*2,y,3,2);
      g.fillRect(x+side*5,y+Math.sign(lift),3,2);
      g.fillRect(x+side*7,y+lift,3,2);
    }
  }
  if(!options.particles)return;
  for(let i=0;i<53;i++){
    const u=Math.round(350+i*137%520-2*Math.sin(t+i)),v=381+i*47%64;
    const r=Math.floor(Math.sin(t*3.5+i)*5);
    if(r<=0)continue;
    g.fillStyle='#fffde4';g.fillRect(u-r,v,2*r+3,2);
    if(i%4===0)g.fillRect(u,v-r*2,2,r*4);
  }
  for(let i=0;i<20;i++){
    const x=Math.round((t*32+i*75)%610+17*Math.sin(t*2+i));
    const y=Math.round((i*19+t*26)%520);
    g.fillStyle='#cf3685';g.fillRect(x,y,6,3);
    g.fillStyle='#ffcedd';g.fillRect(x+2,y-2,4,3);
  }
}
