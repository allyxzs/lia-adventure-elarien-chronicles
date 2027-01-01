'use strict';
// Mapeamento padrão da Gamepad API. Mantém ações de toque e teclado independentes.
let controller = null,
  pressedPad = new Set(),
  activePad = new Set(),
  padMenu = null;
const padBindings = [
  'interact',
  'dodge',
  'attack',
  'swap',
  'perch',
  'owl',
  'heal',
  'run',
  'map',
  'pause',
  null,
  null,
  'up',
  'down',
  'left',
  'right',
];
function padOff() {
  for (const code of activePad) {
    if (code === 'attack') runtime.charging = null;
    action(code, true);
  }
  activePad.clear();
  pressedPad.clear();
  controller = null;
  padMenu = null;
}
function padScope() {
  if (!$('opening').hidden) return $('opening');
  if (tab) return modal;
  if (runtime.resting) return $('rest-screen');
  for (let id of ['gallery-modal', 'how-modal', 'end-screen', 'title-screen']) {
    const e = $(id);
    if (e.getClientRects().length) return e;
  }
  return null;
}
function padNavigate(i, scope) {
  const list = [...scope.querySelectorAll('button:enabled,input')].filter((b) => b.getClientRects().length);
  if (!list.length) return;
  let j = list.indexOf(document.activeElement);
  if (i === 0) {
    (list[j] || list[0]).click();
    return;
  }
  if (i === 1 || i === 9) {
    if(scope === $('opening')) opening.finish();
    else if(runtime.resting) $('btn-wake').click();
    else if (tab) closePanel();
    else scope.querySelector('button[id$="-close"]')?.click();
    return;
  }
  if ([14, 15].includes(i) && list[j]?.type === 'range') {
    const slider = list[j];
    slider.value = +slider.value + (i === 14 ? -5 : 5);
    slider.oninput();
    slider.onchange();
    return;
  }
  if ([12, 13, 14, 15, 4, 5].includes(i)) {
    j = (j + ([12, 14, 4].includes(i) ? -1 : 1) + list.length) % list.length;
    list[j].focus();
    list[j].scrollIntoView({ block: 'nearest' });
  }
}
function pollPad() {
  if (!navigator.getGamepads || document.hidden || !document.hasFocus()) return;
  let pad;
  try {
    pad = Array.from(navigator.getGamepads()).find((p) => p?.connected);
  } catch {
    return;
  }
  if (!pad) {
    if (controller !== null) padOff();
    return;
  }
  if (controller !== pad.index) {
    padOff();
    controller = pad.index;
  }
  const scope = padScope(),
    now = new Set();
  if (scope && (scope !== padMenu || !scope.contains(document.activeElement)))
    scope.querySelector('button:enabled,input')?.focus();
  padMenu = scope;
  for (let i = 0; i < 16; i++) if (pad.buttons[i]?.pressed) now.add(i);
  if (pad.axes[0] < -0.48) now.add(14);
  if (pad.axes[0] > 0.48) now.add(15);
  if (pad.axes[1] < -0.48) now.add(12);
  if (pad.axes[1] > 0.48) now.add(13);
  for (const i of pressedPad)
    if (!now.has(i)) {
      const k = padBindings[i];
      if (activePad.delete(k)) action(k, true);
    }
  for (const i of now)
    if (!pressedPad.has(i)) {
      guide311.device('pad');
      if(!scope && (i===4||i===5) && guide311.scroll(i===4?-1:1))continue;
      if(!scope && i===11){guide311.toggle();continue}
      if (scope) {
        padNavigate(i, scope);
        break;
      }
      const k = padBindings[i];
      if (!k) continue;
      if (runtime.dialogue && i === 1) skipScene();
      else {
        action(k);
        activePad.add(k);
      }
    }
  pressedPad = now;
}
window.addEventListener('gamepaddisconnected', padOff);
window.addEventListener('blur', padOff);
