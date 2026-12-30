'use strict';
const IMG = {},
  failedAssets = [];
ctx.imageSmoothingEnabled = false;
let startedImages=0, readyImages=0, titleReady=false;
function loadImage(path) {
  startedImages++;
  return new Promise((resolve, reject) => {
    const img = new Image();
    const timeout = setTimeout(() => {
      img.src = '';
      fail();
    }, 25000);
    function fail() {
      clearTimeout(timeout);
      img.onload = img.onerror = null;
      failedAssets.push(path);
      reject(Error(ptBR.loader_imagem_indisponivel + path));
    }
    img.onload = () => {
      clearTimeout(timeout);
      if(!titleReady && $('load'))$('load').textContent=ptBR.loader_ilustracoes+(++readyImages)+' / '+startedImages;
      resolve(img);
    };
    img.onerror = fail;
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
      clearMatte310(frame,key);
      Object.defineProperty(IMG, key, { value: frame, enumerable: true });
      return frame;
    },
  });
}
// Os demais fundos ficam fora do caminho crítico até a escolha do arquivo.
const extraGround = (k) => k.endsWith('-ground') && k !== 'village-ground';
const pendingGround = new Set();
function warmTerrain() {
  for (const [key, path] of ASSET_LIST) {
    if (!extraGround(key) || IMG[key] || pendingGround.has(key)) continue;
    pendingGround.add(key);
    loadImage(path)
      .then((img) => {
        IMG[key] = img;
      })
      .catch((err) => {
        console.warn(err.message);
        if (runtime.started) toast(ptBR.loader_terreno_indisponivel_usando_ladrilhos_locais, 2600);
      })
      .finally(() => pendingGround.delete(key));
  }
}
async function loadAssets() {
  const grids = {
    heroes: [6, 6],
    ancient: [3, 3],
    flora: [4, 4],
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
    loadTravelers(),
    loadActors305(),
    folk305.load(),
    loadImage('assets/v3.0.5/enemies/boar.webp').then(img=>{
      if(img.width!==640||img.height!==640)throw Error(ptBR.loader_folha_do_javali);
      IMG.boar305=img;
    }),
    ...[0,1,2].map(async i => {
      const img = await loadImage('assets/v3.0.5/enemies/poses'+i+'.webp');
      if(img.width!==2048||img.height!==1920)throw Error(ptBR.loader_folha_de_criaturas+i);
      IMG['poses305'+i] = img;
    }),
    ...pages.map(async (rows, i) => {
      const image = await loadImage('assets/v2/atlas' + i + '.webp');
      for (const [k, ...rect] of rows) registerFrame(k, image, ...rect);
    }),
    ...ASSET_LIST.filter(([k]) => !atlas[k] && !extraGround(k)).map(
      async ([k, path]) => (IMG[k] = await loadImage(path)),
    ),
    ...Object.entries(grids).map(async ([k, grid]) => {
      const recent = Array.isArray(grid);
      const [n, m] = recent ? grid : [grid, grid];
      const path = (recent ? 'assets/v3/' : 'assets/v2/') + (k === 'tide' ? 'mare' : k) + '.webp';
      const img = await loadImage(path);
      const b = img.width / n;
      if (!Number.isInteger(b) || img.height !== m * b) throw Error(ptBR.loader_atlas_invalido + path);
      if(k==='icons')return icons310(img);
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

// Alguns recortes antigos conservam uma película com alfa de 1 a 23.
// Limpa só as famílias afetadas, uma vez, antes de guardar o recorte.
// Não se aplica a brilhos, texturas, mapas ou máscaras de sombra.
function clearMatte310(frame,key){
  if(!/^(?:greet|down|tide|ember|folk|face|icons)\d+$|^path-/.test(key))return;
  const g=frame.getContext('2d'),pixels=g.getImageData(0,0,frame.width,frame.height);
  const d=pixels.data;
  let changed=false;
  for(let i=3;i<d.length;i+=4)if(d[i]&&d[i]<24){
    d[i]=d[i-1]=d[i-2]=d[i-3]=0;
    changed=true;
  }
  if(changed)g.putImageData(pixels,0,0);
}
// O desenho de ícones usa espaçamento desigual. Cada linha começa no
// intervalo transparente da folha original e recebe uma margem limpa.
function icons310(image){
  const xs=[10,49,86,123,159,198,233,270,310],ys=[10,49,91,132,168,206,237,275,313];
  for(let row=0;row<8;row++)for(let col=0;col<8;col++){
    const c=document.createElement('canvas');c.width=c.height=40;
    const g=c.getContext('2d');g.imageSmoothingEnabled=false;
    const w=xs[col+1]-xs[col],h=ys[row+1]-ys[row];
    const dw=Math.min(38,w),dh=Math.min(38,h);
    g.drawImage(image,xs[col],ys[row],w,h,Math.floor((40-dw)/2),Math.floor((40-dh)/2),dw,dh);
    const key='icons'+(row*8+col);
    clearMatte310(c,key);IMG[key]=c;
  }
}
