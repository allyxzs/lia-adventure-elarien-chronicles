'use strict';
let audioCtx = null,
  muted = false;
function ensureAudio() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {}
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}
function beep(freq, dur, type, vol, when = 0) {
  if (!audioCtx || muted || !options.fx || !freq) return;
  const t = audioCtx.currentTime + when,
    o = audioCtx.createOscillator(),
    g = audioCtx.createGain();
  o.type = type || 'square';
  o.frequency.value = freq;
  g.gain.setValueAtTime(((vol || 0.05) * options.fx) / 100, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g);
  g.connect(audioCtx.destination);
  o.start(t);
  o.stop(t + dur);
}
const sfx = {
  coin() {
    beep(988, 0.09, 'square', 0.06);
    beep(1319, 0.14, 'square', 0.06, 0.07);
  },
  hit() {
    beep(180, 0.08, 'sawtooth', 0.07);
  },
  hurt() {
    beep(140, 0.18, 'sawtooth', 0.09);
  },
  heal() {
    beep(523, 0.12, 'sine', 0.07);
    beep(784, 0.18, 'sine', 0.07, 0.1);
  },
  flower() {
    beep(659, 0.1, 'sine', 0.07);
    beep(880, 0.1, 'sine', 0.07, 0.09);
    beep(1047, 0.2, 'sine', 0.07, 0.18);
  },
  torch() {
    beep(392, 0.15, 'triangle', 0.08);
    beep(587, 0.2, 'triangle', 0.08, 0.12);
  },
  level() {
    [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.14, 'square', 0.06, i * 0.09));
  },
  boss() {
    [220, 207, 196, 185].forEach((f, i) => beep(f, 0.3, 'sawtooth', 0.07, i * 0.18));
  },
};
const nightTrack = new Audio('assets/v2/night.mp3'),
  score = new Audio('assets/v2/music.mp3'),
  ambient = new Audio('assets/v2/amb.mp3');
for (let a of [score, ambient, nightTrack]) {
  a.loop = true;
  a.volume = 0;
}
function mix() {
  const on = runtime.started && !runtime.over && !runtime.paused && !muted && !document.hidden;
  const dark = areaDef().music === 'temple';
  for (const [a, level] of [
    [score, dark ? 0 : options.music],
    [nightTrack, dark ? options.music : 0],
    [ambient, options.ambient * (areaDef().music === 'temple' ? 0.14 : 1)],
  ]) {
    clearInterval(a.fade);
    if (!on) {
      a.pause();
      continue;
    }
    if (a.paused) a.play().catch(() => {});
    let diff = level / 100 - a.volume,
      step = 0,
      start = a.volume;
    a.fade = setInterval(() => {
      a.volume = Math.max(0, Math.min(1, start + (diff * ++step) / 16));
      if (step >= 16) {
        clearInterval(a.fade);
        if (!level) a.pause();
      }
    }, 40);
  }
}
function startMusic() {
  mix();
}
function stopMusic() {
  for (let a of [score, ambient, nightTrack]) {
    clearInterval(a.fade);
    a.pause();
  }
}
function applyOptions() {
  muted = options.mute;
  $('btn-mute').textContent = muted ? '🔇' : '🔊';
  document.documentElement.style.setProperty('--size', options.scale / 100);
  mix();
}
function toggleMute() {
  options.mute = !options.mute;
  applyOptions();
  saveGame();
}
