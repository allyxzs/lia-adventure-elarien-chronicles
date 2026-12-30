// Recalcula a versão a partir dos recursos do jogo. A galeria original sob demanda fica no portátil.
const fs = require('node:fs'),
  vm = require('node:vm'),
  crypto = require('node:crypto');
const read = (f) => fs.readFileSync(f, 'utf8');
const list = new Set(['index.html','assets/lia-duo-rest.png']);
for (const m of read('index.html').matchAll(/(?:src|href)="(?!data:)([^"]+)"/g)) list.add(m[1]);
for (const dir of ['assets/v2', 'assets/v3','assets/v307','assets/v309','assets/v310']) {
  for (const f of fs.readdirSync(dir)) list.add(dir + '/' + f);
}
function addTree(dir){
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
    const path=dir+'/'+entry.name;
    if(entry.isDirectory())addTree(path);
    else if(/\.(webp|png|jpg|gif)$/.test(entry.name))list.add(path);
  }
}
addTree('assets/v3.0.5');
const missing = vm.runInNewContext(
  read('data/assets.js') + '\n' + read('data/atlas.js') + '\nASSET_LIST.filter(([k])=>!atlas[k])',
);
for (const [, path] of missing) list.add(path);
const files = [...list].sort();
const version = crypto.createHash('sha256').update(read('sw.js'));
let bytes = 0;
for (const f of files) {
  const data = fs.readFileSync(f);
  bytes += data.length;
  version.update(f).update(data);
}
const out =
  "// Gerado por node tools/offline.cjs\nconst revision='" +
  version.digest('hex').slice(0, 18) +
  "';\nconst files=" +
  JSON.stringify(files, null, 2) +
  ';\n';
if (process.argv.includes('--check')) {
  if (read('offline-list.js') !== out) throw Error('Atualize o cache com node tools/offline.cjs');
} else fs.writeFileSync('offline-list.js', out);
console.log(files.length, 'recursos,', bytes, 'bytes offline');
