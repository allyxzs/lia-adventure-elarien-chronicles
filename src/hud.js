'use strict';
function heroBadge(){
  const art=$('hero-badge');
  const key=travelers[state.activeChar]?state.activeChar+"Face":(state.activeChar==='lari'?'lari':'lia')+'-expr-'+(state.hp<state.maxHp*.25?'sad':state.activeChar==='lari'?'smile':'normal');
  if(art.dataset.key===key || !IMG[key])return;
  const pen=art.getContext('2d'),im=IMG[key];
  pen.imageSmoothingEnabled=false;
  pen.clearRect(0,0,68,68);
  const h=66,w=Math.round(h*im.width/im.height);
  pen.drawImage(im,Math.round((68-w)/2),2,w,h);
  art.dataset.key=key;
}
function vitalFeedback(){
  const ratio=100*state.hp/state.maxHp;
  const old=runtime.hpRatio;
  runtime.hpRatio=ratio;
  const trail=$('hp-trail');
  if(old===ratio)return;
  trail.getAnimations?.().forEach(a=>a.cancel());
  trail.style.width=ratio+'%';
  if(old==null||!options.motion||!trail.animate)return;
  const hit=ratio<old;
  trail.animate([{width:(hit?old:ratio)+'%',opacity:.94,background:hit?'#ffc76e':'#85ffbd'},
    {width:ratio+'%',opacity:0}],{duration:hit?560:440,easing:'ease-out'});
}
function updateHUD() {
  heroBadge();
  vitalFeedback();
  let target,
    reach = 272;
  for (const e of runtime.enemies || []) {
    if (e.dead || distance(e, state) >= reach) continue;
    target = e;
    reach = distance(e, state);
  }
  const response = runtime.counter > 0 ? '✧ Contra-ataque!' : runtime.ward > 0 ? '✧ Barreira ativa' : '';
  const focus = target && ENEMY_DEFS[target.type];
  const weakness =
    target?.type === 'vael' && target.phaseNo > 1
      ? target.phaseNo === 2 || (target.phaseNo === 4 && target.turn % 2 === 0)
        ? 'lari'
        : 'lia'
      : focus?.weak;
  const area =
    response ||
    (focus
      ? focus.name +
        ' • ' +
        Math.ceil(target.hp) +
        ' PV' +
        (state.lariMet && weakness ? ' • Use ' + (weakness === 'lari' ? 'Lari' : 'Lia') : '')
      : areaDef().name);
  if ($('area-name').textContent !== area) $('area-name').textContent = area;
  $('hud').classList.toggle('danger', !!target);
  $('timers').textContent =
    (runtime.skillCd > 0 ? 'Técnica ' + runtime.skillCd.toFixed(1) + ' s' : 'Técnica pronta') +
    '  •  ' +
    (runtime.dashCd > 0 ? 'Esquiva ' + runtime.dashCd.toFixed(1) + ' s' : 'Esquiva pronta') +
    (state.lariMet ? ' • ' + (runtime.bond === 4 ? 'T ✦ Dupla' : '✦ ' + (runtime.bond || 0) + '/4') : '') +
    (runtime.slow > 0 ? '  •  Lento' : '');
  const hc = $('hud-char');
  if (hc) hc.textContent = heroName().toUpperCase();
  $('hp-fill').style.width = (100 * state.hp) / state.maxHp + '%';
  $('hp-text').textContent = `HP ${Math.ceil(state.hp)}/${state.maxHp}`;
  $('energy-fill').style.width = (100 * state.energy) / state.maxEnergy + '%';
  $('energy-text').textContent = `Energia ${Math.ceil(state.energy)}`;
  $('xp-fill').style.width = (100 * state.xp) / (state.level * 50) + '%';
  $('xp-text').textContent = `Nv ${state.level} • XP ${state.xp}/${state.level * 50}`;
  $('hud-level').textContent = 'Nv ' + state.level;
  const om = $('owl-mode');
  if (om)
    om.textContent = travelers[state.activeChar]?travelers[state.activeChar][1]:
      state.activeChar === 'lari'
        ? runtime.owlMode === 'head'
          ? '🦉 Coruja: descansando na cabeça da Lia • 🐑 Mel segue a Lari!'
          : '🦉 Coruja: voando com a Lari (C = ela descansa na cabeça da Lia)'
        : runtime.owlMode === 'head'
          ? '🦉 Coruja: NA CABEÇA — ataque em dupla! (C = soltar)'
          : '🦉 Coruja: voando (C = pousar na cabeça)';
  $('coins').textContent = state.coins;
  $('flowers').textContent = state.flowers + '/3';
  $('fragments').textContent = state.fragments + '/3';
}
