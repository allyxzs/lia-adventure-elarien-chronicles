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
// O recorte ocorre no primeiro uso. As chamadas seguintes leem o canvas já pronto.
function registerFrame(key, image, x, y, w, h) {
  Object.defineProperty(IMG, key, {
    configurable: true,
    enumerable: true,
    get() {
      const frame = crop(image, x, y, w, h);
      Object.defineProperty(IMG, key, { value: frame, enumerable: true });
      return frame;
    },
  });
}
async function loadAssets() {
  const grids = {
    heroes: [6, 6],
    gestures: [6, 6],
    greet: [6, 6],
    down: [6, 6],
    cast: [6, 4],
    strike: [4, 5],
    tide: [4, 4],
    beasts: 6,
    lunges: 6,
    emotion: 6,
    moves: 4,
    land: 4,
    folk: 6,
    extra: 4,
    tiles: 4,
    icons: 8,
  };
  const pages = Array.from({ length: 1 + Math.max(...Object.values(atlas).map((a) => a[0])) }, () => []);
  for (const [k, [i, ...rect]] of Object.entries(atlas)) pages[i].push([k, ...rect]);
  await Promise.all([
    ...pages.map(async (rows, i) => {
      const image = await loadImage('assets/v2/atlas' + i + '.webp');
      for (const [k, ...rect] of rows) registerFrame(k, image, ...rect);
    }),
    ...ASSET_LIST.filter(([k]) => !atlas[k]).map(async ([k, path]) => (IMG[k] = await loadImage(path))),
    ...Object.entries(grids).map(async ([k, grid]) => {
      const recent = Array.isArray(grid);
      const [n, m] = recent ? grid : [grid, grid];
      const path = (recent ? 'assets/v3/' : 'assets/v2/') + (k === 'tide' ? 'mare' : k) + '.webp';
      const img = await loadImage(path);
      const b = img.width / n;
      if (!Number.isInteger(b) || img.height !== m * b) throw Error('Atlas inválido ' + path);
      for (let i = 0; i < n * m; i++) {
        const x = (i % n) * b,
          y = Math.floor(i / n) * b;
        registerFrame(k + i, img, x, y, b, b);
        if (k === 'folk') registerFrame('face' + i, img, x + 13, y + 1, 62, 62);
      }
    }),
  ]);
  for (let i = 0; i < 2; i++) {
    IMG['folk' + (36 + i)] = IMG['tide' + 4 * i];
    registerFrame('face' + (36 + i), IMG['tide' + 4 * i], 32, 0, 128, 110);
  }
}
