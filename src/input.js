'use strict';
const keys = {},
  bindings = {
    KeyW: 'up',
    KeyA: 'left',
    KeyS: 'down',
    KeyD: 'right',
    ShiftLeft: 'run',
    Space: 'attack',
    KeyE: 'interact',
    KeyQ: 'owl',
    KeyC: 'perch',
    KeyG:'group', KeyF:'photo',
    KeyT: 'swap',
    KeyH: 'heal',
    KeyI: 'pack',
    KeyN: 'map',
    KeyJ: 'journal',
    KeyP: 'pause',
    KeyM: 'mute',
    KeyK: 'skills',
    KeyX: 'dodge',
  };
const commands = {
  up: ptBR.input_cima,
  left: ptBR.input_esquerda,
  down: ptBR.input_baixo,
  right: ptBR.input_direita,
  run: ptBR.input_correr,
  attack: ptBR.input_ataque,
  interact: ptBR.input_interacao,
  owl: ptBR.input_tecnica,
  perch: ptBR.input_pousar,
  group:ptBR.input_grupo,photo:ptBR.input_modo_foto,
  swap: ptBR.input_trocar,
  heal: ptBR.input_pocao,
  pack: ptBR.input_mochila,
  map: ptBR.input_mapa,
  journal: ptBR.input_diario,
  pause: ptBR.input_pausa,
  mute: ptBR.input_som,
  skills: ptBR.input_talentos,
  dodge: ptBR.input_esquiva,
};
const joy = $('joystick'),
  stick = $('stick'),
  pointers = new Map();
let joyId = null;
function resetKeys() {
  for (const k in keys) keys[k] = false;
  pointers.clear();
  joyId = null;
  stick.style.transform = '';
  runtime.charging = null;
}
function resolveKey(code) {
  const alt = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', ShiftRight: 'run' };
  return (
    alt[code] ||
    Object.keys(commands).find((k) => options.keys[k] === code) ||
    (!options.keys[bindings[code]] && bindings[code])
  );
}
function action(k, up = false) {
  if (up) {
    if (k === 'attack' && runtime.charging != null && playing()) {
      attack(performance.now() - runtime.charging >= 500);
      runtime.charging = null;
    }
    keys[k] = false;
    return;
  }
  if (runtime.passage) return;
  if (tab) {
    if (['group','photo','pause', 'pack', 'map', 'skills', 'journal'].includes(k)) closePanel();
    return;
  }
  if (!runtime.started || runtime.over) return;
  if (k === 'mute') return toggleMute();
  if (runtime.arena && ['map', 'pack', 'skills', 'journal'].includes(k)) return pause();
  if (runtime.resting) {
    if (k === 'interact') $('btn-wake').click();
    return;
  }
  if (runtime.dialogue) {
    if (k === 'interact') advanceDialogue();
    return;
  }
  guide311.action(k);
  if(runtime.moment)runtime.moment=null;
  if (k === 'attack') {
    runtime.charging = performance.now();
    return;
  }
  const f = {
    interact,
    owl: owlSkill,
    group:groupMenu,photo:photoMenu,
    swap: swapChar,
    perch: toggleOwlMode,
    heal: usePotion,
    pack: inventory,
    map: worldMap,
    journal,
    pause,
    skills,
    dodge,
  }[k];
  if (f) f();
  else keys[k] = true;
}
function playing() {
  return runtime.started && !runtime.over && !runtime.resting && !runtime.paused && !runtime.dialogue;
}
window.addEventListener('keydown', (e) => {
  if(tab && e.target.type==='search'){
    if(e.code==='Escape'){e.preventDefault();e.target.blur()}
    return;
  }
  guide311.device('keys');
  if(!tab && runtime.started && !runtime.resting && !runtime.over && !remap){
    if(['PageDown','PageUp'].includes(e.code)&&!resolveKey(e.code)&&guide311.scroll(e.code==='PageDown'?1:-1)){e.preventDefault();return}
    if((e.code==='F1'||e.key==='?')&&!resolveKey(e.code)){
      e.preventDefault();if(!e.repeat)guide311.toggle();return;
    }
    if(e.code==='Escape'&&!$('hint-bar').hidden){e.preventDefault();guide311.toggle();return}
    if(['Enter','Space','NumpadEnter'].includes(e.code)){
      if(e.target.closest?.('#guide-close,#btn-hints,#lesson button') && e.target.matches(':focus-visible'))return;
      if(runtime.dialogue||guide311.held.has(e.code)){
        e.preventDefault();
        if(!e.repeat && runtime.dialogue){guide311.held.add(e.code);runtime.charging=null;advanceDialogue()}
        return;
      }
    }
  }
  if(e.code==='Escape'&&runtime.moment&&playing()){runtime.moment=null;return}
  if(e.code==='Escape'&&runtime.dialogue){skipScene();return}
  if (e.target.id==='garden-rest' && !e.target.hidden && ['Enter','Space'].includes(e.code))return;
  if (remap) {
    e.preventDefault();
    if (
      e.code !== 'Escape' &&
      (e.code==='F1'||(resolveKey(e.code) && resolveKey(e.code) !== remap) || e.ctrlKey || e.altKey || e.metaKey)
    )
      return;
    if (e.code !== 'Escape') options.keys[remap] = e.code;
    guide311.describe();
    remap = '';
    saveGame();
    settings();
    return;
  }
  if (e.code === 'Escape' && tab) {
    closePanel();
    return;
  }
  if (tab && ['Space', 'Enter', 'ArrowLeft', 'ArrowRight'].includes(e.code)) return;
  const k = resolveKey(e.code);
  if (!k || (!runtime.started && !tab) || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault();
  if (!e.repeat) action(k);
});
window.addEventListener('keyup', (e) => {
  if(guide311.held.delete(e.code))return;
  const k = resolveKey(e.code);
  if (k) action(k, true);
});
function focusLost() {
  guide311.held.clear();
  resetKeys();
  if (runtime.started) {
    saveGame();
    if (playing()) pause();
  }
  mix();
}
window.addEventListener('blur', focusLost);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) focusLost();
  else mix();
});
$('dialogue').onclick = advanceDialogue;
function joyMove(e) {
  if (e.pointerId !== joyId) return;
  const r = joy.getBoundingClientRect();
  let x = ((e.clientX - r.left) * 2) / r.width - 1,
    y = ((e.clientY - r.top) * 2) / r.height - 1,
    l = Math.max(1, Math.hypot(x, y));
  x /= l;
  y /= l;
  if(Math.abs(x)>.28||Math.abs(y)>.28)guide311.action('up');
  stick.style.transform = 'translate(' + x * r.width * 0.31 + 'px,' + y * r.height * 0.31 + 'px)';
  Object.assign(keys, { left: x < -0.28, right: x > 0.28, up: y < -0.28, down: y > 0.28 });
}
joy.onpointerdown = (e) => {
  if (playing() && joyId == null) {
    joyId = e.pointerId;
    joy.setPointerCapture(joyId);
    joyMove(e);
  }
};
joy.onpointermove = joyMove;
for (let b of document.querySelectorAll('[data-k]'))
  b.onpointerdown = (e) => {
    e.preventDefault();
    if([...pointers.values()].includes(b.dataset.k))return;
    b.setPointerCapture(e.pointerId);
    if(e.pointerType==='touch'&&options.touchPulse)navigator.vibrate?.(12);
    pointers.set(e.pointerId, b.dataset.k);
    action(b.dataset.k);
  };
function releasePointer(e) {
  if (e.pointerId === joyId) {
    joyId = null;
    stick.style.transform = '';
    keys.up = keys.down = keys.left = keys.right = false;
  }
  const k = pointers.get(e.pointerId);
  if (!k) return;
  pointers.delete(e.pointerId);
  if (e.type !== 'pointerup' && k === 'attack') runtime.charging = null;
  action(k, true);
}
for (let ev of ['pointercancel', 'lostpointercapture', 'pointerup'])
  window.addEventListener(ev, releasePointer);
