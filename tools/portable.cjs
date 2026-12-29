// Incorpora o mesmo inventário da instalação offline, sem rede nem service worker.
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm');
const read = (f) => fs.readFileSync(path.resolve(__dirname, '..', f), 'utf8');
const files = vm.runInNewContext(read('offline-list.js') + ';files');
const mime = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.gif': 'image/gif',
};
for(const [,path] of read('index.html').matchAll(/data-plate="([^"]+)"/g))if(!files.includes(path))files.push(path);
const pack = {};
for (const f of files) {
  if (!f.startsWith('assets/')) continue;
  const type = mime[path.extname(f)];
  if (!type) throw Error('Formato não registrado ' + f);
  pack[f] =
    'data:' + type + ';base64,' + fs.readFileSync(path.resolve(__dirname, '..', f)).toString('base64');
}
let html = read('index.html').replaceAll('data-plate=', 'src=')
  .replace(/<link rel="manifest".*?>/, '')
  .replace(/href="(assets\/[^"]+)"/g, (_, f) => 'href="' + pack[f] + '"')
  .replace(
    '<link rel="stylesheet" href="src/game.css">',
    () =>
      '<style>' +
      read('src/game.css').replace(/\.\.\/(assets\/[\w./-]+)/g, (_, file) => {
        if (!pack[file]) throw Error('Imagem de estilo ausente ' + file);
        return pack[file];
      }) +
      '</style>',
  )
  .replace(/src="(assets\/[^"]+)"/g, (_, f) => {
    if (!pack[f]) throw Error(f);
    return 'data-local="' + f + '"';
  })
  .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => {
    let js = read(f);
    if (f === 'src/offline.js')
      js =
        "document.getElementById('download').hidden=true;document.getElementById('offline-hint').textContent='Edição portátil • Mantenha o arquivo neste dispositivo. Exporte sua partida antes de trocar de navegador.';";
    if (f === 'src/audio.js')
      js = js
        .replace("new Audio('assets/v2/amb.mp3')", "new Audio(portable['assets/v2/amb.mp3'])")
        .replace('a.src = url;', 'a.src = portable[url];');
    if (f === 'src/loader.js') js = js.replace('img.src = path;', 'img.src = portable[path];');
    if (f === 'src/interaction.js')
      js = js.replace("'assets/lia-duo-rest.png'", "portable['assets/lia-duo-rest.png']");
    return '<script>\n' + js.replace(/<\/script/gi, '<\\/script') + '\n</script>';
  })
  .replace(
    '</head>',
    () =>
      '<script>const portable=' +
      JSON.stringify(pack) +
      ';document.addEventListener("DOMContentLoaded",()=>{for(const el of document.querySelectorAll("[data-local]"))el.src=portable[el.dataset.local]})</script></head>',
  );
const dest = process.argv[2] || 'Lia-Adventure-3.0.7.html';
fs.writeFileSync(dest, html, { flag: 'wx' });
console.log(dest, fs.statSync(dest).size);
