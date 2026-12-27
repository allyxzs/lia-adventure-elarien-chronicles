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
  warning() {
    beep(146, 0.23, 'triangle', 0.16);
    beep(122, 0.18, 'triangle', 0.12, 0.21);
  },
  water() {
    beep(390, 0.09, 'sine', 0.14);
    beep(765, 0.13, 'sine', 0.09, 0.07);
  },
  dash() {
    beep(154, 0.1, 'triangle', 0.08);
    beep(335, 0.08, 'triangle', 0.07, 0.04);
  },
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
const ambient = new Audio('assets/v2/amb.mp3');
const tracks = [
  'assets/v2/music.mp3',
  'assets/v2/night.mp3',
  ...Array.from({ length: 5 }, (_, i) => 'assets/v3/score' + i + '.mp3'),
].map((url) => {
  const a = new Audio();
  a.preload = 'none';
  a.src = url;
  return a;
});
const allAudio = [ambient, ...tracks];
for (const a of allAudio) {
  a.volume = 0;
  a.loop = true;
}
let playingScore = -1;
function musicZone() {
  if (runtime.boss?.seen && !runtime.boss.dead) return 6;
  const a = areaDef(),
    k = a.room ? a.exits[0].to : state.area;
  if (['vale', 'miralume', 'rota', 'ilha', 'lago', 'bosque', 'caverna', 'varzea'].includes(k)) return 2;
  if (['mina', 'galerias', 'montanhas', 'ponte', 'observatorio'].includes(k)) return 3;
  if (['auralis', 'jardins', 'biblioteca', 'subsolo', 'noctel'].includes(k)) return 4;
  if (['cinzas', 'pantano', 'porto', 'costa', 'fortaleza', 'avesso'].includes(k)) return 5;
  if (['temple', 'cripta', 'santuario', 'eclipse', 'palacio', 'coracao'].includes(k)) return 1;
  return 0;
}
function mix() {
  playingScore = musicZone();
  const on = runtime.started && !runtime.paused && !runtime.over && !muted && !document.hidden;
  for (const a of allAudio) {
    const target = on
      ? (a === ambient ? options.ambient * 0.26 : tracks[playingScore] === a ? options.music : 0) / 100
      : 0;
    clearInterval(a.fade);
    if (!on || (!target && a.paused)) {
      a.pause();
      a.volume = 0;
      continue;
    }
    if (target && a.paused) a.play().catch(() => {});
    let step = 0,
      from = a.volume;
    a.fade = setInterval(() => {
      a.volume = Math.max(0, Math.min(1, from + ((target - from) * ++step) / 16));
      if (step === 16) {
        clearInterval(a.fade);
        if (!target) a.pause();
      }
    }, 40);
  }
}
function startMusic() {
  mix();
}
function stopMusic() {
  for (const a of allAudio) {
    clearInterval(a.fade);
    a.pause();
    a.volume = 0;
  }
}
function applyOptions() {
  document.documentElement.classList.toggle('contrast',options.contrast);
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
