'use strict';
// Gerador das 45 linhas do atlas de combate. Executar a partir da raiz com Node e sharp.
// O desenho dos 8 habitantes pioneiros fica em src/creatures305.js e nas folhas originais.
const fs = require('node:fs');
const vm = require('node:vm');
const sharp = require('sharp');
const keys = vm.runInNewContext(fs.readFileSync('data/enemies.js','utf8') + ';[...artOrder,"bordador"]');
const cell = 128, cols = 16, rows = 15;
const out = 'assets/v3.0.5/enemies';
const origin = new Map();
// Fotogramas do javali com sombra embutida, halos cinza e duas cabeças em hit-0.
// Novos recortes orientados a oeste. O jogo redesenha a projeção nos pés.
async function boar() {
  const layers=[];
  for(const [r,action] of ['idle','walk','prep','atk','hit','dead'].entries()) {
    for(let f=0;f<(r===5?5:4);f++) {
      const file='assets/boar-'+action+'-'+(action==='hit'&&f===0?1:f)+'.png';
      const before=sharp(file);
      const left=action==='idle'||action==='dead'&&f!==0||action==='walk'&&f===2;
      const {data,info:{width:w,height:h}}=await (left?before:before.flop()).ensureAlpha().raw().toBuffer({resolveWithObject:true});
      const frame=Buffer.alloc(cell*cell*4);
      const scale=Math.min(112/h,119/w);
      const hh=Math.round(h*scale),ww=Math.round(w*scale);
      let low=0;
      for(let y=0;y<hh;y++)for(let x=0;x<ww;x++) {
        const i=4*(Math.floor(x/scale)+Math.floor(y/scale)*w);
        const red=data[i],green=data[i+1],blue=data[i+2],alpha=data[i+3];
        if(alpha<115) continue;
        const ratio=y/hh;
        if(ratio>(action==='dead'&&f>=2?.96:.895)||ratio>.74&&blue>green&&red-blue<8&&red>46) continue;
        const chroma=Math.max(red,green,blue)-Math.min(red,green,blue);
        if(red>58&&chroma<24 || ratio>.74&&red>70&&red-blue<23) continue;
        const kx=x+Math.round((128-ww)*.5), ky=y+(action==='hit'&&f===0?Math.round(4*(1-y/hh)):0);
        const j=4*(kx+128*ky);
        for(let c=0;c<3;c++) frame[j+c]=Math.min(255,Math.round(data[i+c]/8)*8);
        frame[j+3]=255;
        low=Math.max(low,ky);
      }
      // Fecha furos de um pixel no pelo e elimina fragmentos sem vizinhos.
      for(let pass=0;pass<2;pass++) {
        const original=Buffer.from(frame);
        for(let y=1;y<low;y++)for(let x=1;x<127;x++) {
          const index=4*(x+y*cell);
          let sum=0, r=0,g=0,b=0;
          for(let yy=-1;yy<=1;++yy)for(let xx=-1;xx<=1;++xx) {
            const j=index+4*(xx+yy*cell);
            if((xx||yy)&&original[j+3]) {
              sum++; r+=original[j];g+=original[j+1];b+=original[j+2];
            }
          }
          if(sum<=2) frame[index+3]=0;
          else if(!original[index+3]&&sum>=5) {
            frame[index]=Math.floor(r/sum);frame[index+1]=Math.floor(g/sum);frame[index+2]=Math.floor(b/sum);
            frame[index+3]=255;
          }
        }
      }
      const composed=Buffer.alloc(frame.length);
      frame.copy(composed,4*128*(120-low),0,4*128*(low+1));
      const index=r*4+f;
      layers.push({input:composed,raw:{width:128,height:128,channels:4},left:index%5*128,top:Math.floor(index/5)*128});
    }
  }
  const file=out+'/boar.webp';
  await sharp({create:{width:640,height:640,channels:4,background:'#00000000'}})
    .composite(layers).webp({lossless:true,effort:4}).toFile(file);
  console.log(file,fs.statSync(file).size);
}
// O fundo transparente de lunges não segue a grade. A isca do Peixe-Lume, por exemplo,
// invade o quadro do sapo. Recupere o corpo inteiro antes de associar os fragmentos.
function splitRows(name,data,w) {
  const width=w/6;
  const seen = new Uint8Array(w*w);
  const parts = Array.from({length:36},()=>[]);
  for(let p=0;p<w*w;p++) {
    if(seen[p] || data[p*4+3]<102) continue;
    const q=[p], pixels=[];
    let l=w,r=0,t=w,b=0;
    while(q.length) {
      const i=q.pop();
      if(seen[i] || data[4*i+3]<102) continue;
      seen[i]=1;
      pixels.push(i);
      const x=i%w,y=Math.floor(i/w);
      l=Math.min(l,x); r=Math.max(r,x); t=Math.min(t,y); b=Math.max(b,y);
      for(let yy=Math.max(0,y-1);yy<=Math.min(w-1,y+1);++yy)
        for(let xx=Math.max(0,x-1);xx<=Math.min(w-1,x+1);++xx)
          if(!seen[yy*w+xx]) q.push(yy*w+xx);
    }
    if(pixels.length<9) continue;
    const col=Math.floor((l+r)/2/width), row=Math.floor((t+b+(name==='lunges'?12:0))/2/width);
    // Uma ponta de asa perdida na fileira de Vaelthar em beasts.
    if(name==='beasts'&&col===1&&row===5&&l>192&&b<570) continue;
    parts[row*6+col].push(...pixels);
  }
  parts.forEach((pixels,i)=>{
    const xx=pixels.map(v=>v%w), yy=pixels.map(v=>Math.floor(v/w));
    const x0=Math.min(...xx), x1=Math.max(...xx), y0=Math.min(...yy), y1=Math.max(...yy);
    const d=Math.max(width,x1-x0+4,y1-y0+4),p=Buffer.alloc(d*d*4);
    const cx=Math.round((d-x0-x1-1)/2),cy=Math.round((d-y0-y1-1)/2);
    for(const v of pixels) data.copy(p,4*((v%w+cx)+(Math.floor(v/w)+cy)*d),4*v,4*v+4);
    origin.set(name+i,{p,d});
  });
}

// Família de movimento, pivô da cabeça (%), amplitude, cor da luz refletida.
// As articulações são definidas no referencial da ilustração original, antes do espelho.
const rigs = {
  raizlobo:    ['trote',20,47,1.04,'caec81'],
  mistwolf:    ['trote',21,40,1.20,'d7b1ff'],
  moth:        ['asa',39,40,1.10,'ffbd51'],
  mushjump:    ['salto',42,46,1.12,'ff9e76'],
  glassfrog:   ['salto',33,30,1.28,'adf9ca'],
  lumefish:    ['nado',33,50,1.08,'6adeff'],
  misteel:     ['cauda',18,25,1.20,'d5a2ff'],
  lumespirit:  ['chama',35,43,1.12,'ffee86'],
  rootspider:  ['pinça',39,52,1.26,'e4d576'],
  floralguardian:['passo',49,24,1.12,'ffd0ea'],
  crystalbeetle:['pinça',28,57,.76,'77faff'],
  stonebat:    ['asa',39,51,.94,'ffc78c'],
  fraggolem:   ['rocha',46,26,1.17,'75ecff'],
  cloudgoat:   ['trote',26,27,.96,'ebdfff'],
  stormcrow:   ['pena',23,21,1.25,'aaadff'],
  heightserpent:['pena',21,23,1.07,'fff5cd'],
  crab:        ['pinça',49,46,1.05,'ff9850'],
  snail:       ['nado',19,52,.46,'ffcc76'],
  fox:         ['trote',20,36,1.31,'ff9750'],
  pumpkin:     ['raiz',46,61,.95,'ffbf59'],
  pirate:      ['passo',47,33,1.27,'ffd286'],
  witch:       ['manto',56,36,.94,'d3ff8e'],
  hedgehog:    ['trote',23,71,.79,'ffc2e5'],
  book:        ['asa',48,54,.58,'ff7cae'],
  tideboss:    ['nado',17,56,.95,'72fff6'],
  quartzboss:  ['rocha',46,35,1.29,'ffa4ff'],
  griffinboss: ['pena',20,37,1.33,'fff2a3'],
  spectre:     ['manto',44,23,1.20,'83f7ff'],
  leviathan:   ['cauda',20,41,.97,'76e7ff'],
  sentinel:    ['passo',40,22,.84,'ffcf74'],
  empress:     ['manto',41,32,1.14,'ffc585'],
  vael:        ['manto',40,23,1.10,'ffb495'],
  phoenix:     ['asa',28,34,1.25,'ffb534'],
  hound:       ['trote',22,32,1.29,'ec90ff'],
  clock:       ['pena',29,22,.77,'ffec86'],
  elk:         ['trote',29,41,.85,'c1fa81'],
  clam:        ['boca',54,44,1.08,'edb2ff'],
  bell:        ['rocha',51,58,.96,'ffd45a'],
  swan:        ['pena',43,28,.91,'b2e5ff'],
  pitcher:     ['boca',39,38,1.17,'dc97ff'],
  hermit:      ['pinça',39,58,.76,'86adff'],
  mask:        ['chama',42,53,.76,'dc89ff'],
  scorpion:    ['veneno',43,65,1.08,'ff967d'],
  ray:         ['asa',34,66,.91,'ffe668'],
  bordador:    ['pinça',46,38,.94,'fef2ba'],
};

async function grid(name, file, n, m = n) {
  const {data,info} = await sharp('assets/' + file + '.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
  if(n===6) return splitRows(name,data,info.width);
  const d = info.width / n;
  if (!Number.isInteger(d) || d * m !== info.height) throw Error(name);
  for (let q=0; q<n*m; ++q) {
    const p = Buffer.alloc(d*d*4);
    for (let y=0; y<d; y++) {
      const start = 4 * ((Math.floor(q/n)*d+y)*info.width + q%n*d);
      data.copy(p,4*y*d,start,start+4*d);
    }
    origin.set(name+q,{p,d});
  }
}
function model(i,c) {
  // 0–1 repouso, 2–7 passos em três orientações, 8–9 antecipação,
  // 10–11 contato e extensão, 12 reação, 13 recuo, 14–15 queda.
  if (i === 44) return 'mare'+[8,8,12,13,12,13,12,13,8,9,10,10,11,8,14,15][c];
  if (i < 36) return (c >= 14 ? 'down' : c===10 || c===11 ? 'lunges' : 'beasts')+i;
  const j=i-36;
  if (c>=14) return 'strike'+(12+j);
  if (j<6 && c>=9 && c<=11) return 'strike'+(2*j+Number(c>=10));
  return 'extra'+j;
}
const sat = x => Math.max(0, Math.min(1,x));
function pose(i,c) {
  const key = keys[i];
  const [rig,hx,hy,amp,tint] = rigs[key];
  const {p,d} = origin.get(model(i,c));
  const art = Buffer.alloc(cell*cell*4);
  const rim = [0,2,4].map(k=>parseInt(tint.slice(k,k+2),16));
  const foot = c>=2&&c<=7 ? (c%2 ? -1 : 1) : 0;
  const back = c===4||c===5 ? -1 : c===6||c===7 ? 1 : 0;
  const phase = [0,.36,1,-1,.86,-.86,.84,-.84,.60,1,-1,-.23,-.75,.52,0,0][c] * amp;
  const crouch = [0,-1.5,0,0,0,0,0,0,3,6,-2,0,5,7,-2,0][c];
  const lean = [0,0,0,0,0,0,0,0,2,4,-4,-1,6,-2,0,0][c];
  const rear = c===14||c===15;
  let xMin=cell, xMax=-1, yMin=cell, yMax=-1;
  for (let y=0; y<cell; ++y) for (let x=0; x<cell; ++x) {
    const u=x-14, v=y-14;
    const dx=(u-hx)/33, dy=(v-hy)/27;
    const head = Math.exp(-dx*dx-dy*dy);
    const feet = sat((v-61)/31);
    const top = 1-sat((v-15)/64);
    const wings = sat((Math.abs(u-50)-8)/36);
    const side = Math.tanh((u-50)/8);
    const tail = sat((u-50)/45);
    let sx = u-lean*top-head*back*3;
    let sy = v-crouch*top-head*back*6;
    if (rear) {
      if (c===14 && i!==44) sy += 4*head + 3*top*(1+side);
    } else {
      sy += phase * (head*2 + .95*top);
      switch (rig) {
        case 'trote': {
          // A pata apoiada mantém a altura enquanto os pares diagonais se alternam.
          const pair = Math.sin((u-12)*.118);
          sx += feet*phase*6*pair;
          sy += feet*Math.max(0,phase*pair)*7 + phase*tail*4;
          sx += head*phase*1.5;
          break;
        }
        case 'passo':
          sy += feet*Math.max(0,phase*side)*8;
          sx += feet*phase*4*side;
          sy -= phase*wings*side*5*(1-feet);
          break;
        case 'manto':
          sx += phase*(feet*5 + top*2);
          sy += side*phase*wings*7 + Math.sin(u*.11)*feet*phase*4;
          break;
        case 'chama':
          sx += phase*4*(1-head)*Math.sin(.061*v);
          sy += phase*(1-head)*Math.sin(.08*u)*6;
          break;
        case 'asa':
          sy += wings*phase*11*(1-.6*feet);
          sx -= wings*phase*side*4;
          break;
        case 'pena':
          sy += tail*phase*10 - feet*phase*side*3;
          sx += phase*tail*(v-50)*.12 + feet*phase*4;
          break;
        case 'nado':
          sy += tail*phase*7 + phase*Math.sin(u*.071)*3;
          sx += phase*feet*side*3;
          break;
        case 'cauda':
          sx += phase*Math.sin(.10*v)*4;
          sy += phase*Math.sin(.09*u)*4*(1-head);
          break;
        case 'salto':
          sx += side*phase*4*feet;
          sy += phase*4*(1-.5*head)*(1-feet);
          break;
        case 'rocha':
          sy += wings*phase*side*9 + Math.max(0,phase*side)*feet*5;
          sx -= phase*feet*4*side;
          break;
        case 'boca':
          sy += phase*6*top;
          sx += phase*top*4;
          break;
        case 'raiz':
          sx += phase*top*5;
          sy += Math.sin(.19*u)*phase*feet*6;
          break;
        case 'veneno':
          sx -= top*phase*(c===10?13:8);
          sy += top*phase*(c===10?15:5);
          // Aracnídeos e crustáceos alternam os pares de pernas.
          // falls through
        case 'pinça':
          sy += Math.sin(.17*u)*phase*feet*6;
          sx += phase*wings*feet*4;
          break;
        default: throw Error(rig);
      }
    }
    const xx=Math.floor(sx*d/100), yy=Math.floor(sy*d/100);
    if (xx<0||xx>=d||yy<0||yy>=d) continue;
    const source=4*(xx+yy*d);
    if(p[source+3]<102) continue;
    const dest=4*(x+y*cell);
    const lit=yy===0 || p[source+3-4*d]<102 || xx===0 || p[source-1]<102;
    const light=(lit ? .32 : .035) + (c===9 ? .09 : c===12 ? .13 : 0);
    for(let ch=0; ch<3; ++ch) {
      const base=p[source+ch], value=(1-light)*base+light*rim[ch];
      art[dest+ch]=Math.max(0,Math.min(255,Math.round((value*1.045-6)/8)*8));
    }
    art[dest+3]=255;
    xMin=Math.min(x,xMin); xMax=Math.max(x,xMax); yMin=Math.min(y,yMin); yMax=Math.max(y,yMax);
  }
  if (xMax<0 || xMin<1 || xMax>=127 || yMin<1 || yMax>=127) throw Error([key,c,xMin,yMin,xMax,yMax]);
  const frame=Buffer.alloc(cell*cell*4);
  const drop=120-yMax;
  if(yMin+drop<2) throw Error('altura '+key);
  art.copy(frame,4*cell*(yMin+drop),4*cell*yMin,4*cell*(yMax+1));
  return frame;
}
async function bake() {
  await Promise.all([grid('beasts','v2/beasts',6),grid('lunges','v2/lunges',6),
    grid('down','v3/down',6),grid('extra','v2/extra',4),
    grid('strike','v3/strike',4,5),grid('mare','v3/mare',4)]);
  fs.mkdirSync(out,{recursive:true});
  await boar();
  if(process.argv.includes("--boar")) return;
  for(let page=0;page<3;page++) {
    const layers=[];
    for(let row=0;row<rows;++row) for(let col=0;col<cols;++col) {
      const input=pose(page*rows+row,col);
      layers.push({input,raw:{width:cell,height:cell,channels:4},left:col*cell,top:row*cell});
    }
    const file=out+'/poses'+page+'.webp';
    await sharp({create:{width:cell*cols,height:cell*rows,channels:4,background:'#00000000'}})
      .composite(layers).webp({lossless:true,effort:4}).toFile(file);
    console.log(file,fs.statSync(file).size);
  }
}
bake().catch(e=>{console.error(e);process.exitCode=1});
