'use strict';
let audioCtx = null,
  muted = false;
function ensureAudio() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {}
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(()=>{});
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
  if (on) mixLandscape(skyState());
  else quietLandscape();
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
  quietLandscape();
  for (const a of allAudio) {
    clearInterval(a.fade);
    a.pause();
    a.volume = 0;
  }
}
function applyOptions() {
  document.documentElement.classList.toggle('compact311',options.compact);
  document.documentElement.classList.toggle('contrast', options.contrast);
  document.documentElement.classList.toggle('still',!options.motion);
  muted = options.mute;
  try {localStorage.setItem('elarien.intro',JSON.stringify([muted,options.music,options.motion]))} catch {}
  $('btn-mute').setAttribute('aria-pressed', String(muted));
  $('btn-mute').setAttribute('aria-label', muted ? ptBR.audio_ativar_som : ptBR.audio_silenciar);
  document.documentElement.style.setProperty('--size', options.scale / 100);
  mix();
}
function toggleMute() {
  options.mute = !options.mute;
  applyOptions();
  saveGame();
}

// Sons não musicais sintetizados a partir de ruído filtrado. Uma única fonte contínua
// alimenta o leito do rio, o vento e a chuva. Os passos usam trechos curtos do mesmo buffer.
let landscape = null;
function natureBus() {
  if (landscape || !audioCtx) return landscape;
  const ac = audioCtx,
    noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const source = ac.createBufferSource();
  source.buffer = noise;
  source.loop = true;
  const channel = (frequency, Q) => {
    const filter = ac.createBiquadFilter(),
      gain = ac.createGain();
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    filter.Q.value = Q;
    gain.gain.setValueAtTime(0, ac.currentTime);
    source.connect(filter).connect(gain).connect(ac.destination);
    return gain.gain;
  };
  landscape = {
    noise,
    source,
    channels: [channel(4100, 0.7), channel(275, 2.7), channel(890, 0.85)],
    step: 0,
  };
  source.start();
  return landscape;
}
function landscapeOn() {
  return audioCtx && runtime.started && !runtime.paused && !runtime.over && !muted && !document.hidden;
}
function quietLandscape() {
  if (!landscape) return;
  const time = audioCtx.currentTime;
  for (const gain of landscape.channels) {
    gain.cancelScheduledValues(time);
    gain.setTargetAtTime(0, time, 0.012);
  }
}
function landscapePulse(level, dur, freq) {
  const ac = audioCtx,
    bus = natureBus(),
    now = ac.currentTime;
  const pulse = ac.createBufferSource(),
    g = ac.createGain(),
    filter = ac.createBiquadFilter();
  pulse.buffer = bus.noise;
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq, now);
  filter.frequency.exponentialRampToValueAtTime(freq * 0.35, now + dur);
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(level, now + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  pulse.connect(filter).connect(g).connect(ac.destination);
  pulse.start(now, Math.random() * 2);
  pulse.stop(now + dur);
}
function stepSound(running) {
  if (!landscapeOn() || !options.fx || runtime.dialogue || runtime.resting) return;
  const bus = natureBus(),
    now = audioCtx.currentTime;
  if (now < bus.step) return;
  bus.step = now + 0.12;
  const rock = skyState().inside || state.area === 'montanhas';
  landscapePulse(
    ((running ? 0.135 : 0.09) * options.fx) / 100,
    running ? 0.09 : 0.116,
    (rock ? 2200 : 1120) * (0.9 + 0.2 * Math.random()),
  );
}
function mixLandscape(s) {
  if (!landscapeOn() || !options.ambient || !s) {
    quietLandscape();
    return;
  }
  const bus = natureBus(),
    time = audioCtx.currentTime,
    vol = options.ambient / 100;
  // O volume depende da distância à margem do lago.
  let river = 0;
  const a = areaDef();
  if (s.area === 'campos') river = Math.max(0, 1 - Math.hypot(state.x - 295, state.y - 139) / 445);
  else if (s.area === 'forest') river = Math.max(0, 1 - Math.hypot(state.x - 451, state.y - 235) / 420);
  for (const p of a.waters || []) {
    const dx = Math.max(0, p.x - state.x, state.x - p.x - p.w),
      dy = Math.max(0, p.y - state.y, state.y - p.y - p.h);
    river = Math.max(river, 1 - Math.hypot(dx, dy) / 390);
  }
  if (s.area === 'rota') river *= 0.18 + 0.82 * s.restored;
  const targets = [s.rain * 0.105, s.enabled ? s.wind * 0.22 : 0, river * 0.12];
  for (let i = 0; i < 3; i++) {
    const g = bus.channels[i];
    g.cancelScheduledValues(time);
    g.setTargetAtTime(targets[i] * vol, time, 0.23);
  }
  if (a.campfire && time >= (bus.pop || 0)) {
    const intensity = 1 - distance(state, a.campfire) / 229;
    if (intensity > 0) {
      landscapePulse(intensity * vol * 0.14, 0.06, 2400);
      bus.pop = time + 0.15 + Math.random() * 0.68;
    }
  }
}

// Um clique por mudança de página. O controle de som não toca ao ser desligado.
let lastMenuSound=-1;
document.addEventListener('click',event=>{
  if(!event.target.closest('#tabs button, #btn-pause, #btn-inventory, .team button') ||
    audioCtx?.state!=='running'||document.hidden||audioCtx.currentTime-lastMenuSound<.075)return;
  lastMenuSound=audioCtx.currentTime;
  beep(614,.055,'triangle',.045);
},true);
