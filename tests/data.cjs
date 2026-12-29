const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict');
let src = [
  'data/ptBR',
  'data/assets',
  'data/atlas',
  'src/state',
  'data/areas',
  'data/enemies',
  'data/awakening',
  'data/items',
  'data/contracts',
  'src/trials',
]
  .map((k) => fs.readFileSync(k + '.js', 'utf8'))
  .join('\n');
vm.runInNewContext(
  src +
    `
const maps=Object.keys(AREAS),names=new Set(),people=new Set(),all=new Set()
for(const [key,path] of ASSET_LIST){
 assert(fs.existsSync(path),path);assert(!all.has(key));all.add(key)
 if(!path.endsWith('.jpg'))assert(atlas[key],key)
}
const grids=['beasts','lunges','emotion','moves','extra','land','tiles','icons','folk']
for(const n of grids)assert(fs.existsSync('assets/v2/'+n+'.webp'))
for(const n of ['music','night','amb'])assert(fs.existsSync('assets/v2/'+n+'.mp3'))
for(const [page,x,y,w,h] of Object.values(atlas)){
 assert(fs.existsSync('assets/v2/atlas'+page+'.webp'));assert(w>0&&h>0&&x+w<=2048&&y+h<=2048)
}
for(const k of maps){
 const a=AREAS[k]
 assert(!names.has(a.name));names.add(a.name)
 assert(a.w>=960&&a.h>=540&&a.spawn.x>0&&a.spawn.y>0)
 const links=[a.portal,a.portal2,...a.exits||[]].filter(Boolean)
 assert(links.length,k);for(const e of links)assert(AREAS[e.to],k+' '+e.to)
 for(const p of [...a.chests||[],...a.sites||[]])if(p.item)assert(ITEMS[p.item],p.item)
 for(const p of a.props){assert(all.has(p.img)||/^(extra|land)[0-9]+$/.test(p.img),p.img);for(const frame of p.anim||[])assert(all.has(frame),frame)}
 for(const n of a.npcs||[]){assert(!people.has(n.id),n.id);people.add(n.id)}
 for(const type of [a.bossSpawn?.type,a.trial,...(a.enemies||[]).map(q=>q[0])].filter(Boolean))assert(ENEMY_DEFS[type],type)
}
for(const [i,job] of jobs.entries()){
 assert(people.has('job'+i)&&job[4]&&typeof job[5]==='function'&&job[6]&&ITEMS[gift(i)]);if(job[7])assert(ITEMS[job[7]])
}
for(const [k,group] of Object.entries(patterns)){
 assert(ENEMY_DEFS[k]&&group.length>=5&&new Set(group.slice(3)).size>=2,k)
}
for(const n of ['cast','down','greet','mare','strike'])assert(fs.existsSync('assets/v3/'+n+'.webp'))
for(let i=0;i<5;i++)assert(fs.statSync('assets/v3/score'+i+'.mp3').size>10000)
assert(Object.keys(ENEMY_DEFS).length===53&&Object.keys(patterns).length===18);
assert(Object.keys(echoes).length===32);
assert(maps.filter(k=>!AREAS[k].room).length===34)
assert(people.size>=50&&jobs.length>=30&&Object.keys(ITEMS).length>=70)
console.log(maps.length,'ambientes,',people.size,'atores,',jobs.length,'pedidos,',Object.keys(ITEMS).length,'itens,',all.size,'imagens de origem')
`,
  { assert, console, fs },
);
