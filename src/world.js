'use strict';
function areaDef() {
  return AREAS[state.area];
}
function flagList(kind) {
  const f = runtime.flags[state.area];
  return (f && f[kind]) || [];
}
function spawnEnemies() {
  const a = areaDef();
  runtime.enemies = [];
  runtime.bullets = [];
  runtime.boss = null;
  function spawn(type, x, y) {
    const d = ENEMY_DEFS[type];
    if (!d) throw Error(ptBR.world_especie_invalida + type);
    const e = {
      ...d,
      type,
      x,
      y,
      maxHp: d.hp,
      stun: 0,
      hitT: 0,
      hurtT: 0,
      face: 'down',
      dir8: 's',
      atkT: 0,
      atkCd: 0,
      moving: false,
      phase: Math.random() * 7,
    };
    runtime.enemies.push(e);
    return e;
  }
  for (const [type, x, y] of a.enemies) spawn(type, x, y);
  const boss = a.trial && state.won ? { type: a.trial, x: a.w / 2, y: a.h / 2 } : a.bossSpawn;
  if (state.area === 'temple' && !state.bossDead) runtime.boss = spawn('bossanc', a.boss.x, a.boss.y);
  else if (boss && !state.defeated[boss.type] && !state.beacons[ENEMY_DEFS[boss.type].beacon])
    runtime.boss = spawn(boss.type, boss.x, boss.y);
}
function enterArea(name, spawnPos) {
  const firstVisit = !state.discovered.includes(name);
  runtime.passage=null;
  runtime.camera=null;
  runtime.moment=null;
  runtime.friend310=null;
  runtime.landing=runtime.affection=0;
  cancelSwing();
  clearTimeout(toast._t);
  $('toast').classList.remove('show');
  resetKeys();
  Object.assign(runtime, {
    dive: null,
    ward: 0,
    counter: 0,
    evade: 0,
    hitstop: 0,
    pace: 0,
    bossIntro: null,
    echo: null,
    bond: 0,
    duet: 0,
    leaves: [],
    particles: [],
    bullets: [],
    dash: null,
    root: null,
    owlAtk: null,
    atkT: 0,
    comboT: 0,
    slow: 0,
    gesture: 0,
  });
  $('toast').textContent = '';
  state.area = name;
  if (!runtime.flags[name])
    runtime.flags[name] = { flowers: [], chests: [], torches: [], sites: [], crystalsOn: [] };
  for (const kk of ['flowers', 'chests', 'torches', 'sites', 'crystalsOn'])
    if (!runtime.flags[name][kk]) runtime.flags[name][kk] = [];
  if (state.discovered && !state.discovered.includes(name)) state.discovered.push(name); // o mapa regional aprende a região
  const a = areaDef();
  breeze311.prepare(a);
  state.x = (spawnPos || a.spawn).x;
  state.y = (spawnPos || a.spawn).y;
  Object.assign(state, safePoint(state.x, state.y));
  fitView();
  // câmera já nasce centrada na Lia (o update pausa durante diálogos)
  runtime.camX = Math.round(Math.max(0, Math.min(a.w - VW, state.x - VW / 2)));
  runtime.camY = Math.round(Math.max(0, Math.min(a.h - VH, state.y - VH / 2)));
  runtime.owl = { x: state.x - 44, y: state.y - 36 };
  // a companheira (a personagem que não está sendo controlada) nasce
  // juntinho da jogadora em cada área nova
  runtime.mate = { ...safePoint(state.x + 76, state.y + 16), dir: 'down', frame: 0, animT: 0, moving: false };
  spawnEnemies();
  placeActors();
  initSheep();
  $('area-name').textContent = a.name;
  startMusic(a.music);
  if(firstVisit && !a.room) moment(a.name,weatherLabel());
  updateObjective();
  updateHUD();
  saveGame();
}
