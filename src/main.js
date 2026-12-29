'use strict';
function loop(t) {
  const dt = Math.min(0.05, (t - lastT) / 1000 || 0.016);
  lastT = t;
  opening.tick(t);
  pollPad();
  if (runtime.started && !runtime.paused && !document.hidden) {
    runtime.slowFrames = Math.max(0, Math.min(100, (runtime.slowFrames || 0) + (dt > 0.028 ? 2 : -0.35)));
    if (options.quality === 'eco') runtime.economy = true;
    else if (options.quality === 'max') runtime.economy = false;
    else if (runtime.slowFrames > 75) runtime.economy = true;
    else if (runtime.slowFrames < 10) runtime.economy = false;
    if (!runtime.over) update(dt);
    if ((!!runtime.boss?.seen && !runtime.boss.dead) !== (playingScore === 6) && musicZone() !== playingScore)
      mix();
    runtime.camX = Math.round(runtime.camX);
    runtime.camY = Math.round(runtime.camY);
    render();
  }
  requestAnimationFrame(loop);
}
function showTitle() {
  runtime.started = false;
  runtime.over = false;
  runtime.arena = null;
  stopMusic();
  resetKeys();
  $('game-screen').classList.add('hidden');
  $('title-screen').classList.remove('hidden');
}
function startGame(load = false, carry = null) {
  opening.finish();
  warmTerrain();
  const doc = load ? readSave() : null;
  if (load && !doc) return slotsMenu();
  clearInterval(runtime.typeTimer);
  resetKeys();
  ensureAudio();
  runtime = { ...freshRuntime(), started: true, flags: doc?.flags || {}, hitCd: 1.5 };
  state = doc?.state || freshState();
  if (carry) {
    Object.assign(state, {
      medals: [...(carry.medals||[])],
      cycle: carry.cycle + 1,
      level: carry.level,
      maxHp: carry.maxHp,
      hp: carry.maxHp,
      maxEnergy: carry.maxEnergy,
      energy: carry.maxEnergy,
      skills: carry.skills,
      points: carry.points,
      equip: carry.equip,
      upgrades: carry.upgrades,
    });
    for (let k of gear) if (carry.inv[k]) grant(k, carry.inv[k]);
  }
  options = doc?.options || { ...options, keys: { ...options.keys } };
  runtime.owlMode = state.perched ? 'head' : 'fly';
  for (let id of Object.keys(AREAS))
    runtime.flags[id] ??= { flowers: [], sites: [], torches: [], chests: [], crystalsOn: [] };
  for (let k of ['rest-screen', 'end-screen', 'dialogue', 'title-screen']) $(k).classList.add('hidden');
  $('game-screen').classList.remove('hidden');
  applyOptions();
  enterArea(state.area, doc ? state : null);
  if (!doc)
    openDialogue([
      {
        name: 'Lia',
        img: 'lia-expr-normal',
        text: 'Todo ano, Yume deixa uma flor vermelha na minha janela. Hoje só encontrei o talo.',
      },
      { name: 'Coruja', img: 'owl', text: 'Huu! A corujinha aponta para a casa a noroeste da praça.' },
      {
        name: 'Lia',
        img: 'lia-expr-happy',
        text: 'Vamos até o marcador verde! Use as setas ou o direcional. Para conversar, use E ou o balão.',
      },
    ]);
  if(doc && !doc.state.medals)toast('Arquivo atualizado. As conquistas foram recuperadas a partir do seu progresso.',4100);
  collectMedals();
  if (state.side.credits) credits();
}
$('btn-start').onclick = () => slotsMenu('new');
$('btn-continue').onclick = () => slotsMenu();
function openPlates(){
  const offline=typeof portable==='undefined'&&!navigator.onLine;
  $('plates').hidden=offline;
  $('plate-note').hidden=!offline;
  if(!offline)for(const im of document.querySelectorAll('[data-plate]')){
    im.onerror=()=>{im.hidden=true;$('plate-note').hidden=false};
    if(!im.src||im.hidden){im.hidden=false;im.src=im.dataset.plate}
  }
}
for (let k of ['how', 'gallery']) {
  $('btn-' + k).onclick = () => {
    if(k==='gallery')openPlates();
    $(k + '-modal').classList.remove('hidden');
  };
  $('btn-' + k + '-close').onclick = () => $(k + '-modal').classList.add('hidden');
}
for (let [id, k] of Object.entries({ mute: 'mute', worldmap: 'map', inventory: 'pack', pause: 'pause' }))
  $('btn-' + id).onclick = () => action(k);
$('garden-rest').onclick=()=>{if(runtime.resting)gardenPage(state.area)};
$('btn-wake').onclick = () => {
  runtime.resting = false;
  runtime.affection = 2;
  $('rest-screen').classList.add('hidden');
  resetKeys();
};
$('btn-end-restart').onclick = () => {
  if (runtime.arena) return finishTrial();
  runtime.over = false;
  runtime.hurt = 0;
  runtime.hitCd = 3;
  state.hp = state.maxHp;
  state.energy = state.maxEnergy;
  state.revivals++;
  $('end-screen').classList.add('hidden');
  enterArea(state.area);
};
$('btn-end-title').onclick = showTitle;
loadAssets()
  .then(() => {
    $('btn-start').disabled = $('btn-continue').disabled = false;
    titleReady=true;
    prepareSolstice();
    $('load').textContent = 'v3.0.7';
    opening.loaded();
  })
  .catch((err) => {
    $('load').textContent = 'Falha no carregamento. Recarregue a página. ' + err.message;
    opening.finish();
    console.error(err);
  });
requestAnimationFrame(loop);
