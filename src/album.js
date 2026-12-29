'use strict';
const medals = {
  act1: 'I · As flores desaparecidas',
  act2: 'II · Os segredos da floresta',
  act3: 'III · Os três faróis',
  act4: 'IV · O mistério de Auralis',
  act5: 'V · A queda da aurora',
  act6: 'VI · O coração de Elarien',
  mesa: 'Um lugar à mesa · final do resgate',
  janelas: 'Janelas acesas · final da luz',
  half: 'Colecionador · 25 baús',
  all: 'Chave mestra · 51 baús',
  seals: 'De porta em porta · todos os selos',
  routes: 'Mãos de mestre · todas as rotas de ofício',
  atlas: 'Cartografia · 100% da expedição',
  trials: 'Última volta · todos os circuitos',
  plus: 'Recomeço · Novo Jogo+',
  garden: 'Raízes · um jardim de bolso',
  photo: 'Primeira luz · exporte uma foto',
};
function collectMedals() {
  const result = new Set(state.medals);
  const totals = records(),
    full = (i) => totals[i][1] === totals[i][2];
  const earned = {
    act1: state.talkedTatsuya,
    act2: state.seed,
    act3: Object.values(state.beacons).every(Boolean),
    act4: state.defeated.spectre,
    act5: state.defeated.sentinel,
    act6: state.won,
    half: totals[10][1] >= 25,
    all: totals[10][1] >= 51,
    seals: full(2),
    routes: full(11),
    atlas: completion() === 100,
    trials: full(5),
    plus: state.cycle > 0,
    garden: state.side.gardenDone,
  };
  if (state.won && (state.choices.ending || state.choices.tide))
    result.add(state.choices.tide === 'resgate' || state.choices.ending === 'mesa' ? 'mesa' : 'janelas');
  for (const [id, ok] of Object.entries(earned)) if (ok) result.add(id);
  state.medals = [...result];
  return result;
}
function medalPage() {
  const got = collectMedals();
  panel('Conquistas', true);
  el('h2', got.size + ' / ' + Object.keys(medals).length);
  el(
    'p',
    got.has('photo')
      ? 'Moldura Flor de Elarien liberada.'
      : 'Exporte sua primeira foto para liberar a moldura Flor de Elarien.',
  );
  for (const [id, name] of Object.entries(medals)) {
    const row = el('article', (got.has(id) ? '✦  ' : '◇  ') + name);
    row.classList.toggle('learned', got.has(id));
  }
}
function photoMenu() {
  if (!runtime.started || runtime.over || runtime.dialogue || runtime.passage || runtime.resting) return;
  panel('Modo foto');
  // Um único quadro sem letreiros. O enquadramento não move a câmera de jogo.
  const text = ctx.fillText;
  let source;
  try {
    runtime.cleanPhoto = true;
    ctx.fillText = () => {};
    render();
    source = crop(canvas, 0, 0, VW, VH);
  } finally {
    ctx.fillText = text;
    runtime.cleanPhoto = false;
  }
  const preview = el('canvas', '', page, 'photo');
  preview.width = source.width;
  preview.height = source.height;
  const pen = preview.getContext('2d');
  pen.imageSmoothingEnabled = false;
  const got = collectMedals();
  const tools = el('div', '', page, 'photo-tools');
  let zoom = 1,
    tone = 0,
    border = 1;
  function paint() {
    const W = preview.width,
      H = preview.height,
      w = Math.round(W / zoom),
      h = Math.round(H / zoom);
    const left = Math.round(Math.max(0, Math.min(W - w, state.x - runtime.camX - w / 2)));
    const top = Math.round(Math.max(0, Math.min(H - h, state.y - runtime.camY - 48 - h / 2)));
    pen.drawImage(source, left, top, w, h, 0, 0, W, H);
    if (tone) {
      const img = pen.getImageData(0, 0, W, H),
        d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i],
          g = d[i + 1],
          b = d[i + 2],
          v = r * 0.25 + g * 0.6 + b * 0.15;
        if (tone === 1) {
          d[i] = r * 1.08 + 19;
          d[i + 1] = g * 0.92 + 5;
          d[i + 2] = b * 0.75 + 11;
        }
        if (tone === 2) {
          d[i] = r * 0.95 + b * 0.12;
          d[i + 1] = g * 1.05 + 8;
          d[i + 2] = b * 1.04 + 24;
        }
        if (tone === 3) {
          d[i] = v * 0.86 + 14;
          d[i + 1] = v * 0.92 + 31;
          d[i + 2] = v * 0.64 + 17;
        }
      }
      pen.putImageData(img, 0, 0);
    }
    if (!border) return;
    const ink = border === 1 ? '#271c3f' : '#103c38',
      light = border === 1 ? '#ffdc91' : '#d5f593';
    for (let i = 0; i < 3; i++) {
      pen.strokeStyle = i === 1 ? light : ink;
      pen.lineWidth = i === 1 ? 3 : 6;
      const pad = [3, 7.5, 12][i];
      pen.strokeRect(pad, pad, W - 2 * pad, H - 2 * pad);
    }
    for (const x of [0, W])
      for (const y of [0, H]) {
        pen.save();
        pen.translate(x, y);
        pen.scale(x ? -1 : 1, y ? -1 : 1);
        pen.fillStyle = ink;
        pen.fillRect(6, 6, 33, 33);
        pen.fillStyle = light;
        for (let i = 0; i < 4; i++) pen.fillRect(12 + i * 5, 19 - i * 4, 4, 20);
        if (border === 2) {
          pen.fillStyle = '#f56d77';
          for (const [u, v] of [
            [11, 18],
            [18, 11],
            [25, 18],
            [18, 25],
          ])
            pen.fillRect(u, v, 9, 9);
          pen.fillStyle = '#ffdc83';
          pen.fillRect(19, 19, 7, 7);
        }
        pen.restore();
      }
  }
  function buttons(names, initial, select) {
    const row = el('div', '', tools);
    names.forEach((name, i) => {
      const b = button(
        name,
        () => {
          for (const item of row.children) item.setAttribute('aria-pressed', String(item === b));
          select(i);
          paint();
        },
        row,
      );
      b.setAttribute('aria-pressed', String(i === initial));
    });
    return row;
  }
  buttons(['1×', '1,25×', '1,5×'], 0, (i) => (zoom = 1 + i * 0.25));
  buttons(['Natural', 'Pôr do sol', 'Aurora', 'Herbário'], 0, (i) => (tone = i));
  const frames = buttons(['Sem moldura', 'Farol', 'Flor de Elarien'], 1, (i) => (border = i));
  frames.lastChild.disabled = !got.has('photo');
  button(
    'Salvar PNG',
    () => {
      const a = document.createElement('a');
      a.href = preview.toDataURL('image/png');
      a.download = 'Elarien-' + state.area + '-' + Date.now() + '.png';
      a.click();
      if (!got.has('photo')) {
        got.add('photo');
        state.medals = [...got];
        frames.lastChild.disabled = false;
        const stored = saveGame();
        note.textContent = '✦ Flor de Elarien liberada.' + (stored ? '' : ' Salve a jornada ao sair.');
      }
    },
    tools,
  );
  button('Retomar', closePanel, tools);
  const note = el('p', got.has('photo') ? '' : 'A primeira foto libera a moldura Flor de Elarien.');
  paint();
}
