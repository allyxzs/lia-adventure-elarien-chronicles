'use strict';
function heroBadge(){
  const art=$('hero-badge');
  const key=travelers[state.activeChar]?state.activeChar+ptBR.hud_face:(state.activeChar==='lari'?'lari':'lia')+'-expr-'+(state.hp<state.maxHp*.25?'sad':state.activeChar==='lari'?'smile':'normal');
  const badgeKey=key+outfit310(state.activeChar)+(state.hp<state.maxHp*.25?'!':'');
  if(art.dataset.key===badgeKey || !IMG[key])return;
  const pen=art.getContext('2d'),im=travelers[state.activeChar]||outfit310(state.activeChar)!=='normal'?ensemble308.portrait(state.activeChar,state.hp<state.maxHp*.25?'sad':'resolve'):IMG[key];
  pen.imageSmoothingEnabled=false;
  pen.clearRect(0,0,68,68);
  const h=66,w=Math.round(h*im.width/im.height);
  pen.drawImage(im,Math.round((68-w)/2),2,w,h);
  art.dataset.key=badgeKey;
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
  dial310(skyState());
  heroBadge();
  vitalFeedback();
  let target,
    reach = 272;
  for (const e of runtime.enemies || []) {
    if (e.dead || distance(e, state) >= reach) continue;
    target = e;
    reach = distance(e, state);
  }
  const response = runtime.counter > 0 ? ptBR.hud_contra_ataque : runtime.ward > 0 ? ptBR.hud_barreira_ativa : '';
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
        ptBR.hud_pv +
        (state.lariMet && weakness ? ptBR.hud_use + (weakness === 'lari' ? 'Lari' : 'Lia') : '')
      : areaDef().name);
  if ($('area-name').textContent !== area) $('area-name').textContent = area;
  $('hud').classList.toggle('danger', !!target);
  $('timers').textContent =
    (runtime.skillCd > 0 ? ptBR.hud_tecnica + runtime.skillCd.toFixed(1) + ' s' : ptBR.hud_tecnica_pronta) +
    '  •  ' +
    (runtime.dashCd > 0 ? ptBR.hud_esquiva + runtime.dashCd.toFixed(1) + ' s' : ptBR.hud_esquiva_pronta) +
    (state.lariMet ? ' • ' + (runtime.bond === 4 ? ptBR.hud_t_dupla : '✦ ' + (runtime.bond || 0) + '/4') : '') +
    (runtime.slow > 0 ? ptBR.hud_lento : '');
  const hc = $('hud-char');
  if (hc) hc.textContent = heroName().toUpperCase();
  $('hp-fill').style.width = (100 * state.hp) / state.maxHp + '%';
  $('hp-text').textContent = tr307(ptBR.hud_hp, Math.ceil(state.hp), state.maxHp);
  $('energy-fill').style.width = (100 * state.energy) / state.maxEnergy + '%';
  $('energy-text').textContent = tr307(ptBR.hud_energia, Math.ceil(state.energy));
  $('xp-fill').style.width = (100 * state.xp) / (state.level * 50) + '%';
  $('xp-text').textContent = tr307(ptBR.hud_nv_xp, state.level, state.xp, state.level * 50);
  $('hud-level').textContent = ptBR.hud_nv + state.level;
  const om = $('owl-mode');
  if (om)
    om.textContent = travelers[state.activeChar]?travelers[state.activeChar][1]:
      state.activeChar === 'lari'
        ? runtime.owlMode === 'head'
          ? ptBR.hud_coruja_descansando_na_cabeca_da
          : ptBR.hud_coruja_voando_com_a_lari
        : runtime.owlMode === 'head'
          ? ptBR.hud_coruja_na_cabeca_ataque_em
          : ptBR.hud_coruja_voando_c_pousar_na;
  $('coins').textContent = state.coins;
  $('flowers').textContent = state.flowers + '/3';
  $('fragments').textContent = state.fragments + '/3';
}
