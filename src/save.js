'use strict';
const defaults = {
  compact:false,
  difficulty:'normal', flashes:true,
  fx: 60,
  music: 40,
  ambient: 32,
  quality: 'balanced',
  motion: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  hitstop: true,
  weather: true,
  moments: true,
  touchPulse: false,
  contrast: false,
  shake: true,
  particles: true,
  scale: 100,
  speed: 18,
  keys: {},
  mute: false,
};
let slot = 1,
  options = { ...defaults },
  lastSave = 0,
  recovered = false;
const keyFor = (n) => 'elarien.v2.' + n;
const record = (v) => v && typeof v === 'object' && !Array.isArray(v);
const natural = (n) => Number.isSafeInteger(n) && n >= 0 && n < 1e8;
function validateSave(raw) {
  const doc = JSON.parse(raw, (k, v) => {
    if (['__proto__', 'prototype', 'constructor'].includes(k)) throw Error(ptBR.save_campo_invalido);
    return v;
  });
  if (![undefined, 1, 2].includes(doc.version) || !record(doc.flags) || !record(doc.state))
    throw Error(ptBR.save_versao_incompativel);
  const s = doc.state,
    base = freshState();
  if (
    !Object.hasOwn(AREAS, s.area) ||
    !Object.hasOwn(party,s.activeChar) ||
    !['up', 'down', 'left', 'right'].includes(s.dir) ||
    !['talk-yume', 'flowers', 'talk-tatsuya', 'torches', 'temple', 'boss', 'beacons', 'done'].includes(s.quest)
  )
    throw Error(ptBR.save_posicao_ou_etapa_invalida);
  for (const [k, v] of Object.entries(base)) {
    if (s[k] === undefined && doc.version !== 2) continue;
    if (typeof v === 'number' && (!Number.isFinite(s[k]) || s[k] < 0 || s[k] > 1e8))
      throw Error(ptBR.save_valor_invalido_em + k);
    if (typeof v === 'boolean' && typeof s[k] !== 'boolean') throw Error(k);
    if (Array.isArray(v) && !Array.isArray(s[k])) throw Error(k);
    if (record(v) && !record(s[k])) throw Error(k);
  }
  const p = { ...base, ...s };
  // A aparência é opcional em partidas gravadas até a edição 3.0.8.
  p.skins = outfits310(s);
  // Uma partida anterior já passou pela introdução. Nenhuma instrução retroativa.
  p.lessons311 = natural(s.lessons311) ? s.lessons311 & 255 : 255;
  if ('medals' in s && (!Array.isArray(s.medals) || s.medals.some(id=>typeof id!=='string'||!Object.hasOwn(medals,id))||new Set(s.medals).size!==s.medals.length))throw Error(ptBR.save_conquistas_invalidas);
  if (
    p.level < 1 ||
    !natural(p.level) ||
    !p.hp ||
    p.hp > p.maxHp ||
    p.energy > p.maxEnergy ||
    !p.discovered.every((a) => Object.hasOwn(AREAS, a)) ||
    !Object.values(p.inv).every(natural) ||
    !Object.values(p.kills).every(natural) ||
    !Object.values(p.upgrades).every(natural) ||
    !Object.values(p.equip).every((k) => ITEMS[k] && p.inv[k]) ||
    !p.skills.every((k) => Object.hasOwn(SKILLS, k)) ||
    !p.crystalSeq.every((c) => ['amber', 'blue', 'green'].includes(c)) ||
    !Object.values(p.beacons).every((x) => typeof x === 'boolean') ||
    Object.values(p.side).some((x) => !['string', 'boolean', 'number'].includes(typeof x))
  )
    throw Error(ptBR.save_conteudo_inconsistente);
  p.inv = { ...base.inv, ...s.inv };
  p.beacons = { ...base.beacons, ...s.beacons };
  if (p.bossDead && !p.seed) {
    p.quest = 'beacons';
    p.seed = true;
    p.inv['Semente de Elarien'] = 1;
  }
  if (
    !['none', 'slimes', 'done'].includes(p.lariQuest) ||
    (p.activeChar !== 'lia' && !p.lariMet) ||
    [p.points, p.potions, p.cycle, p.coins, p.torches, p.runesLit, p.flowers].some((v) => !natural(v)) ||
    p.skills.length !== new Set(p.skills).size ||
    Object.entries(p.equip).some(([k, v]) => ITEMS[v]?.category !== k) ||
    Object.entries(p.contracts).some(([k, v]) => !jobs[k] || !['ativa', 'feita'].includes(v)) ||
    Object.keys(p.kills).some((k) => !Object.hasOwn(ENEMY_DEFS, k)) ||
    Object.entries(p.defeated).some(([k, v]) => !Object.hasOwn(patterns, k) || v !== true) ||
    Object.entries(p.secrets).some(([k, v]) => !Object.hasOwn(echoes, k) || v !== true) ||
    Object.entries(p.upgrades).some(([k, v]) => !ITEMS[k]?.effect || v > 3) ||
    !['water', 'rock', 'wind'].every((k) => typeof p.beacons[k] === 'boolean')
  )
    throw Error(ptBR.save_dados_de_jornada_invalidos);
  if (
    doc.version === 2 &&
    (!doc.flags[p.area] || !p.discovered.includes(p.area) || (p.won && !p.defeated.vael))
  )
    throw Error(ptBR.save_progresso_inconsistente);
  if (p.bossDead) p.defeated.bossanc = true;
  for (const [key, name] of Object.entries({ water: 'tideboss', rock: 'quartzboss', wind: 'griffinboss' }))
    if (p.beacons[key]) p.defeated[name] = true;
  const flags = {};
  for (const id of Object.keys(AREAS)) {
    const f = doc.flags[id] ?? {};
    flags[id] = {};
    for (const k of ['flowers', 'chests', 'torches', 'sites', 'crystalsOn']) {
      const a = f[k] ?? [];
      if (
        !Array.isArray(a) ||
        !a.every((v) =>
          k === 'crystalsOn'
            ? ['amber', 'blue', 'green'].includes(v)
            : natural(v) && v < (AREAS[id][k]?.length || 0),
        )
      )
        throw Error(k);
      flags[id][k] = [...new Set(a)];
    }
  }
  // Índices de coleta são a fonte de verdade para as contagens salvas.
  const count = (id,kind) => flags[id].sites.filter(i=>AREAS[id].sites[i].kind===kind).length;
  if (doc.version===2 && (p.flowers!==flags.village.flowers.length ||
      p.torches!==flags.forest.torches.length || p.runesLit!==count('templepath','rune') ||
      (p.quest==='flowers' && p.flowers===3) || (p.quest==='torches' && p.torches===3) ||
      (p.quest==='talk-yume' && p.flowers>0))) throw Error(ptBR.save_coletas_incompativeis_com_a_missao);
  if (p.crystalSeq.some((c,i)=>c!==['amber','blue','green'][i])) throw Error(ptBR.save_sequencia_de_cristais_invalida);
  flags.temple.crystalsOn=[...p.crystalSeq];
  if(p.crystalSeq.length===3) p.doorOpen=true;
  for(const id of ['bosque','observatorio']){
    const lantern=AREAS[id].sites.find(s=>s.kind==='lantern');
    const n=count(id,'lantern');
    if(n) p.side[lantern.countFlag]=n;
    if(n===lantern.need) p.side[lantern.openFlag]=true;
  }
  for (const [key,order] of Object.entries(orders)) {
    const seq=p.side['seq'+key];
    if (seq && (!order.startsWith(seq)||seq===order&&!p.side[key])) p.side['seq'+key]='';
  }
  if (p.defeated.vael && !p.won) { p.won=true; p.side.credits=true; }
  if(!Number.isFinite(p.side.bondReady)||p.side.bondReady<0||p.side.bondReady>p.playSeconds+36)delete p.side.bondReady;
  if (p.choices.tide && !['resgate','luz'].includes(p.choices.tide)) throw Error(ptBR.save_escolha_invalida);
  let prefs = { ...defaults, keys: {}, ...doc.options };
  if (
    !record(prefs.keys) ||
    Object.values(prefs.keys).some((v) => typeof v !== 'string' || !/^\w{1,30}$/.test(v))
  )
    throw Error(ptBR.save_teclas_invalidas);
  for (let k in defaults)
    if (typeof defaults[k] === 'number' && (!natural(prefs[k]) || prefs[k] > (k === 'scale' ? 145 : 100)))
      prefs[k] = defaults[k];
  if(!['historia','normal','desafio'].includes(prefs.difficulty)) prefs.difficulty='normal';
  if(!['eco','balanced','max'].includes(prefs.quality)) prefs.quality='balanced';
  for(const k in defaults) if(typeof defaults[k]==='boolean' && typeof prefs[k]!=='boolean') prefs[k]=defaults[k];
  prefs.contrast = prefs.contrast === true;
  prefs.flashes=prefs.flashes!==false;
  prefs.scale = Math.max(85, prefs.scale);
  return { version: 2, state: p, flags, options: prefs, date: doc.date };
}
function readSave(n = slot) {
  recovered = false;
  for (let suffix of ['', '.bak']) {
    try {
      let raw = localStorage.getItem(keyFor(n) + suffix);
      if (raw) {
        let doc = validateSave(raw);
        recovered = !!suffix;
        return doc;
      }
    } catch {}
  }
  return null;
}
function encodeSave() {
  collectMedals();
  state.inv['Moeda de Elarien'] = state.coins;
  state.inv['Poção de cura'] = state.potions;
  state.perched = runtime.owlMode === 'head';
  return JSON.stringify({ version: 2, state, flags: runtime.flags, options, date: Date.now() });
}
function commitSave(raw) {
  const verified = validateSave(raw),
    key = keyFor(slot);
  const prev = readSave();
  if (prev && !recovered) localStorage.setItem(key + '.bak', JSON.stringify(prev));
  localStorage.setItem(key, JSON.stringify(verified));
  lastSave = state.playSeconds;
}
function saveGame() {
  if (runtime.arena || !runtime.started || runtime.over || state.hp <= 0) return false;
  try {
    commitSave(encodeSave());
    return true;
  } catch (e) {
    console.warn(e);
    toast(ptBR.save_falha_ao_salvar_exporte_sua);
    return false;
  }
}
function loadSave() {
  return readSave();
}
function hasSave() {
  return !!readSave();
}
function exportSave() {
  const raw = runtime.started ? encodeSave() : JSON.stringify(readSave());
  validateSave(raw);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
  a.download = 'Elarien-' + slot + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
window.addEventListener('pagehide', saveGame);
