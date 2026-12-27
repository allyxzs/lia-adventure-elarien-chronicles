'use strict';
function updateHUD() {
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
  if (hc) hc.textContent = state.activeChar === 'lari' ? 'LARI' : 'LIA';
  $('hp-fill').style.width = (100 * state.hp) / state.maxHp + '%';
  $('hp-text').textContent = `HP ${Math.ceil(state.hp)}/${state.maxHp}`;
  $('energy-fill').style.width = (100 * state.energy) / state.maxEnergy + '%';
  $('energy-text').textContent = `Energia ${Math.ceil(state.energy)}`;
  $('xp-fill').style.width = (100 * state.xp) / (state.level * 50) + '%';
  $('xp-text').textContent = `Nv ${state.level} • XP ${state.xp}/${state.level * 50}`;
  $('hud-level').textContent = 'Nv ' + state.level;
  const om = $('owl-mode');
  if (om)
    om.textContent =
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
