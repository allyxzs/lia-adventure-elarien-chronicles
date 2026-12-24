// node tools/atlas.cjs (sharp). Executar na raiz do repositório.
const fs = require('node:fs'),
  sharp = require('sharp'),
  vm = require('node:vm');
const list = vm.runInNewContext(fs.readFileSync('data/assets.js', 'utf8') + ';ASSET_LIST');
async function pack() {
  let meta = {},
    page = 0,
    stack = [],
    x = 0,
    y = 0,
    row = 0;
  async function flush() {
    await sharp({ create: { width: 2048, height: y + row, channels: 4, background: '#00000000' } })
      .composite(stack)
      .webp({ quality: 89, alphaQuality: 100 })
      .toFile('assets/v2/atlas' + page + '.webp');
    stack = [];
    x = y = row = 0;
    page++;
  }
  for (let [k, path] of list) {
    if (path.endsWith('jpg')) continue;
    const cap = /expr|rest|^t[45]|^forest|^map|^m2|^anim|^ftree/.test(k) ? 320 : 155;
    let {
      data,
      info: { width: w, height: h },
    } = await sharp(path)
      .resize(cap, cap, { fit: 'inside', withoutEnlargement: true, kernel: 'nearest' })
      .png()
      .toBuffer({ resolveWithObject: true });
    if (x + w > 2048) {
      x = 0;
      y += row;
      row = 0;
    }
    if (y + h > 2048) await flush();
    stack.push({ input: data, left: x, top: y });
    meta[k] = [page, x, y, w, h];
    x += w + 2;
    row = Math.max(row, h + 2);
  }
  if (stack.length) await flush();
  fs.writeFileSync('data/atlas.js', 'const atlas=' + JSON.stringify(meta) + ';\n');
  console.log(page, Object.keys(meta).length);
}
pack();
