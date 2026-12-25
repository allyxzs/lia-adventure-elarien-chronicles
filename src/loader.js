'use strict';
const IMG = {},
  failedAssets = [];
ctx.imageSmoothingEnabled = false;
function loadImage(path) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      failedAssets.push(path);
      reject(Error('Imagem indisponível ' + path));
    };
    img.src = path;
  });
}
function crop(page, x, y, w, h) {
  let c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d').drawImage(page, x, y, w, h, 0, 0, w, h);
  return c;
}
async function loadAssets() {
  const newSheets = Promise.all(
    [
      ['greet', 6, 6],
      ['down', 6, 6],
      ['cast', 6, 4],
      ['strike', 4, 5],
      ['tide', 4, 4],
    ].map(async ([k, n, m]) => {
      const path = 'assets/v3/' + (k === 'tide' ? 'mare' : k) + '.webp';
      const img = await loadImage(path);
      const b = img.width / n;
      if (!Number.isInteger(b) || img.height !== m * b) throw Error('Atlas inválido ' + path);
      for (let i = 0; i < n * m; i++) IMG[k + i] = crop(img, (i % n) * b, Math.floor(i / n) * b, b, b);
    }),
  );
  const pages = await Promise.all(
    Array.from({ length: 1 + Math.max(...Object.values(atlas).map((a) => a[0])) }, (_, i) =>
      loadImage('assets/v2/atlas' + i + '.webp'),
    ),
  );
  for (let [k, [i, x, y, w, h]] of Object.entries(atlas)) {
    IMG[k] = crop(pages[i], x, y, w, h);
  }
  await Promise.all(
    ASSET_LIST.filter(([k]) => !IMG[k]).map(async ([k, path]) => (IMG[k] = await loadImage(path))),
  );
  await Promise.all(
    Object.entries({
      beasts: 6,
      lunges: 6,
      emotion: 6,
      moves: 4,
      land: 4,
      folk: 6,
      extra: 4,
      tiles: 4,
      icons: 8,
    }).map(async ([k, n]) => {
      const page = await loadImage('assets/v2/' + k + '.webp'),
        b = page.width / n;
      for (let i = 0; i < n * n; i++) IMG[k + i] = crop(page, (i % n) * b, Math.floor(i / n) * b, b, b);
    }),
  );
  await newSheets;
  for (const [k, img] of Object.entries(IMG))
    if (k.startsWith('folk')) IMG['face' + k.slice(4)] = crop(img, 13, 1, 62, 62);
  for (let i = 0; i < 2; i++) {
    IMG['folk' + (36 + i)] = IMG['tide' + 4 * i];
    IMG['face' + (36 + i)] = crop(IMG['tide' + 4 * i], 32, 0, 128, 110);
  }
}
