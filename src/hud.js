'use strict';
function updateHUD() {
  $('timers').textContent =
    (runtime.skillCd > 0 ? 'Técnica ' + runtime.skillCd.toFixed(1) + ' s' : 'Técnica pronta') +
    '  •  ' +
    (runtime.dashCd > 0 ? 'Esquiva ' + runtime.dashCd.toFixed(1) + ' s' : 'Esquiva pronta') +
    (state.lariMet?' • '+(runtime.bond===4?'T ✦ Dupla':('✦ '+(runtime.bond||0)+'/4')):'')+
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
