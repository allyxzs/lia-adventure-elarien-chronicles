'use strict';
const ATK_DUR = 0.42;
function frameFor(mode, dir, frame) {
  const track = heroTracks['lia-run-' + dir];
  if (mode === 'run') return IMG[track.frames[frame % track.frames.length].id];
  const set = dir === 'left' || dir === 'right' ? 'lia-walk2-' : 'lia-walk3-';
  return IMG[set + dir + '-' + (mode === 'idle' ? 0 : frame % 8)];
}
/* Ataque da corujinha (folha nova): 5 quadros para cada lado. */
const OWL_ATK_DUR = 0.55;
function owlAtkSprite() {
  const a = runtime.owlAtk;
  if (!a) return null;
  const elapsed = a.dur - a.t;
  const hit = a.contact || a.dur * 0.54;
  const idx =
    elapsed < hit
      ? Math.floor((2 * elapsed) / hit)
      : Math.min(4, 2 + Math.floor((3 * (elapsed - hit)) / (a.dur - hit)));
  return IMG[`owl-atk-${a.dir}-${idx}`] || IMG['owl-fly'] || null;
}
function startOwlAtk(tx, ty, dur) {
  const from =
    runtime.owlMode === 'head'
      ? { x: state.x, y: state.y - 96 }
      : { x: runtime.owl ? runtime.owl.x : state.x - 44, y: runtime.owl ? runtime.owl.y : state.y - 36 };
  runtime.owlAtk = {
    t: dur || OWL_ATK_DUR,
    dur: dur || OWL_ATK_DUR,
    fromX: from.x,
    fromY: from.y,
    toX: tx,
    toY: ty,
    dir: tx >= from.x ? 'right' : 'left',
  };
}
/* SLIMES (folhas novas da criadora): cada slime tem sprite de verdade —
   parado é a arte grande de frente; andando são 3 quadros por direção
   (frente, esquerda, direita e costas, na ordem das folhas); atacando são
   3 quadros por direção: enruga, avança esticado e volta ao normal. */
const SLIME_ATK_DUR = 0.5;
function slimeSprite(e) {
  const p = e.type === 'slime' ? 'slimeg' : e.type === 'slimeRoxo' || e.type === 'boss' ? 'slimep' : null;
  if (!p) return null;
  if (e.stun > 0 && !e.dead) return IMG[p + '-idle'];
  const face = e.face || 'down';
  if (e.atkT > 0) {
    const i = Math.min(2, Math.floor(((SLIME_ATK_DUR - e.atkT) / SLIME_ATK_DUR) * 3));
    return IMG[`${p}-atk-${face}-${i}`] || IMG[p + '-idle'] || null;
  }
  if (e.moving) {
    const i = Math.floor(runtime.time * 7 + (e.phase || 0)) % 3;
    return IMG[`${p}-walk-${face}-${i}`] || IMG[p + '-idle'] || null;
  }
  return IMG[p + '-idle'] || null;
}
/* CRIATURAS DA FLORESTA (folhas da criadora, AGORA COMPLETAS): o
   JAVALI DE MUSGO e o TRONCO VIVO têm folhas próprias com TODAS as
   fileiras — parado (idle), andando (walk), ataques (o javali:
   preparar investida + investida; o tronco: golpe de braço + ataque
   de raízes), atingido (hit) e derrotado (dead). Os quadros foram
   recortados das folhas pelos componentes do corpo de cada quadro,
   com a limpeza máxima. O javali é arte de LADO: as fileiras de andar,
   preparar, investida e atingido olham para a DIREITA, e as de parado
   e derrotado para a ESQUERDA — quem espelha ele conforme o rumo é o
   creatureSprite (via e._cflip, lido pelo drawEnemy). */
const CREATURE_ATK_DUR = 0.55;
const CREATURE_PREP_DUR = 0.75,
  CREATURE_HURT_DUR = 0.45,
  CREATURE_DEAD_DUR = 1.3,
  TRUNK_ATK2_DUR = 0.85;
const BOSSANC_DEAD_DUR = 2.8; // a derrota do Guardião Ancestral é mais longa: ele DESMORONA em 5 quadros
const CREATURE_SETS = {
  boar: { idle: 4, walk: 4, atk: 4, prep: 4, hit: 4, dead: 5 },
  trunk: { idle: 5, walk: 6, atk: 6, atk2: 6, hit: 5, dead: 5 },
};
const BOAR_NATIVE_LEFT = { idle: 1, dead: 1 }; // fileiras do javali que já nascem olhando para a esquerda
/* Direção em 8 rumos a partir de um vetor (a folha direcional do
   Tronco Vivo tem fileira própria para cada rumo: n, ne, e, se, s,
   sw, w, nw — o rumo dele é atualizado no update, mirando a Lia). */
const DIR8_NAMES = ['e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne'];
function dir8Of(dx, dy) {
  const idx = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
  return DIR8_NAMES[((idx % 8) + 8) % 8];
}
function creatureSprite(e) {
  const set = CREATURE_SETS[e.type];
  if (!set) return null;
  if (e.stun > 0 && !e.dead && !(e.hurtT > 0)) {
    e._dirSpr = false;
    e._cflip = e.type === 'boar' && e.face === 'left';
    return IMG[e.type + '-hit-1'];
  }
  /* TRONCO VIVO DIRECIONAL (folha nova da criadora): andando, parado e
     atacando, ele usa a fileira das 8 DIREÇÕES para onde está virado —
     o andar alterna os quadros de passo da fileira (0, 1, 4, 1), o
     parado respira entre os dois quadros de postura (0 e 4) e os DOIS
     ataques tocam a fileira inteira de 5 quadros na direção da Lia
     (o golpe de braço tem o corte crescente no quadro 2; o de raízes
     tem as raízes irrompendo no quadro 3 das fileiras que olham para
     baixo/norte). Atingido e derrotado seguem nas fileiras da folha
     anterior (a nova não os tem), pelo caminho genérico abaixo. */
  if (e.type === 'trunk' && !e.dead && (e.hurtT || 0) <= 0) {
    const d8 = e.dir8 || 's';
    e._dirSpr = true;
    e._cflip = false;
    if (e.atkT > 0) {
      const dur = e.atkDur || CREATURE_ATK_DUR;
      const i = Math.min(4, Math.floor(((dur - e.atkT) / dur) * 5));
      return IMG[`trunk-dir-${d8}-${i}`] || IMG['trunk-idle-0'] || null;
    }
    if (e.moving) {
      const seq = [0, 1, 4, 1];
      const i = seq[Math.floor(runtime.time * 7 + (e.phase || 0)) % 4];
      return IMG[`trunk-dir-${d8}-${i}`] || IMG['trunk-idle-0'] || null;
    }
    const i = [0, 4][Math.floor(runtime.time * 2 + (e.phase || 0)) % 2];
    return IMG[`trunk-dir-${d8}-${i}`] || IMG['trunk-idle-0'] || null;
  }
  e._dirSpr = false;
  let kind = 'idle',
    n = set.idle,
    i;
  if (e.dead) {
    // DERROTADO: a fileira da derrota, do 1º ao último quadro
    kind = 'dead';
    n = set.dead;
    i = Math.min(n - 1, Math.floor(((CREATURE_DEAD_DUR - (e.deadT || 0)) / CREATURE_DEAD_DUR) * n));
  } else if ((e.hurtT || 0) > 0) {
    // ATINGIDO: a fileira de dano
    kind = 'hit';
    n = set.hit;
    i = Math.min(n - 1, Math.floor(((CREATURE_HURT_DUR - e.hurtT) / CREATURE_HURT_DUR) * n));
  } else if (e.type === 'boar' && (e.prepT || 0) > 0) {
    // PREPARAR INVESTIDA (só o javali)
    kind = 'prep';
    n = set.prep;
    i = Math.min(n - 1, Math.floor(((CREATURE_PREP_DUR - e.prepT) / CREATURE_PREP_DUR) * n));
  } else if (e.atkT > 0) {
    // ATAQUE: investida do javali; golpe de braço ou raízes do tronco
    kind = e.type === 'trunk' && e.atkKind === 2 ? 'atk2' : 'atk';
    n = set[kind];
    const dur = e.atkDur || CREATURE_ATK_DUR;
    i = Math.min(n - 1, Math.floor(((dur - e.atkT) / dur) * n));
  } else if (e.moving) {
    kind = 'walk';
    n = set.walk;
    i = Math.floor(runtime.time * 7 + (e.phase || 0)) % n;
  } else {
    i = Math.floor(runtime.time * 3 + (e.phase || 0)) % n;
  }
  e._cflip = e.type === 'boar' ? (BOAR_NATIVE_LEFT[kind] ? e.face === 'right' : e.face === 'left') : false;
  return IMG[`${e.type}-${kind}-${Math.max(i, 0)}`] || IMG[`${e.type}-idle-0`] || null;
}
function swapChar() {
  if (runtime.dialogue || runtime.paused || runtime.over || runtime.resting || !runtime.started) return;
  if (!state.lariMet) {
    toast(
      '🔀 Ainda não há ninguém para revezar... Dizem que mora alguém nos Campos de Elarien, a leste da vila!',
      3400,
    );
    return;
  }
  if (runtime.swapCd > 0) return;
  cancelSwing();
  runtime.swapCd = 0.65;
  const m = runtime.mate || { x: state.x - 44, y: state.y + 6 };
  const px = state.x,
    py = state.y;
  Object.assign(state, safePoint(m.x, m.y));
  runtime.mate = { x: px, y: py, dir: state.dir, frame: 0, animT: 0, moving: false };
  state.activeChar = state.activeChar === 'lia' ? 'lari' : 'lia';
  if (runtime.bond === 4) convergence();
  if (state.activeChar === 'lari') {
    // CORUJINHA DESCANSANDO (pedido da criadora): com a Lari no comando,
    // a corujinha NÃO voa — ela fica pousada DESCANSANDO na cabeça da
    // Lia companheira (os sprites da dupla, em drawMate). É isso que
    // libera o lugar de "seguidora" para a ovelhinha Mel seguir a Lari.
    if (knows('manto')) runtime.hitCd = Math.max(runtime.hitCd, 0.46);
    if (runtime.owlMode === 'fly' && !runtime.owlAtk) runtime.landing = 0.28;
    runtime.owlMode = 'head';
  }
  sfx.torch();
  burst(state.x, state.y - 40, '#ffd23a', 16);
  burst(px, py - 40, '#ff8ac6', 10);
  toast(
    state.activeChar === 'lari'
      ? '🌟 Agora você joga com a LARI! A corujinha descansa na cabeça da Lia e a ovelhinha Mel segue você — e ataca junto (Espaço)! (T = trocar de volta)'
      : '🌟 Agora você joga com a LIA! A Lari acompanha você de pertinho e a Mel volta ao cercado. (T = trocar de volta)',
    3800,
  );
  updateHUD();
  updateObjective();
}
function toggleOwlMode() {
  if (runtime.dialogue || runtime.paused || runtime.over || runtime.resting) return;
  runtime.landing = runtime.owlMode === 'fly' && !runtime.owlAtk ? 0.28 : 0;
  if (state.activeChar === 'lari') {
    // com a Lari no comando, o C alterna a corujinha entre DESCANSAR na
    // cabeça da Lia companheira e VOAR ao lado da Lari
    runtime.owlMode = runtime.owlMode === 'head' ? 'fly' : 'head';
    sfx.torch();
    if (runtime.owlMode === 'head')
      toast(
        '🦉 A corujinha pousou para descansar na cabeça da Lia! A Mel fica livre para seguir a Lari.',
        3200,
      );
    else {
      toast('🦉 A corujinha levantou voo e acompanha a Lari de pertinho!', 3000);
      if (runtime.owl) {
        runtime.owl.x = (state.activeChar === 'lari' ? runtime.mate : state).x;
        runtime.owl.y = (state.activeChar === 'lari' ? runtime.mate : state).y - 92;
      }
    }
    updateHUD();
    updateObjective();
    return;
  }
  runtime.owlMode = runtime.owlMode === 'head' ? 'fly' : 'head';
  sfx.torch();
  if (runtime.owlMode === 'head') {
    toast(
      '🦉 A corujinha pousou na cabeça da Lia! Agora elas lutam JUNTAS: Espaço = espada + folhas cortantes!',
      3600,
    );
  } else {
    toast('🦉 A corujinha levantou voo! Q = ela mergulha no inimigo com as folhas.', 3200);
    if (runtime.owl) {
      runtime.owl.x = (state.activeChar === 'lari' ? runtime.mate : state).x;
      runtime.owl.y = (state.activeChar === 'lari' ? runtime.mate : state).y - 92;
    }
  }
  updateHUD();
  updateObjective();
}

function actionPose(x, y) {
  const hero = state.activeChar,
    lia = hero === 'lia';
  const fall = heroTracks[hero + '-fall-down'];
  const action = heroAction();
  if (action === 'defeated' || action === 'hurt') {
    const age = runtime.over
      ? (performance.now() - runtime.fallStart) / 1000
      : Math.max(0, 0.24 - runtime.hurt);
    const t = runtime.over ? age / fall.duration : age < 0.07 ? 0 : 0.16;
    sequenceHero(fall, x, y, t);
    if (lia) perchedOnLia(x, y, [106, 99, 96, 87, 79, 67][trackFrame(fall, t)]);
    return true;
  }
  if (action === 'dodge') {
    const d = runtime.dash;
    const dir = d.x ? (d.x > 0 ? 'right' : 'left') : d.y > 0 ? 'down' : 'up';
    const track = heroTracks[hero + '-run-' + dir];
    sequenceHero(track, x, y, 1 - runtime.dash.life / 0.17);
    if (lia) runningOwl(x, y, dir);
    return true;
  }
  if (runtime.swing) {
    drawSwing(x, y, runtime.swing);
    return true;
  }
  if (action === 'pick') {
    const track = heroTracks[hero + '-pick-down'];
    const t = 1 - runtime.gesture / track.duration;
    sequenceHero(track, x, y, t);
    if (lia) perchedOnLia(x, y, [106, 103, 94, 86, 99, 106][trackFrame(track, t)]);
    return true;
  }
  if (action === 'bond' && sharingPose(hero)) {
    const friend = lia ? runtime.owl : runtime.pet;
    const left = friend.x < state.x;
    const side = left ? -1 : 1;
    const offset = lia ? 15 : 19;
    drawSprite(IMG[lia ? 'moves7' : 'moves15'], x + side * offset, y + 6, 118, 118, left);
    if (!runtime.resting) bondHeart(x + side * 39, y - 76);
    return true;
  }
  if (action === 'interact') {
    const t = options.motion === false ? 0 : Math.sin(Math.min(1, runtime.gesture / 0.35) * Math.PI);
    // Inclina-se na direção do objeto sem levantar os pés do chão.
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((state.dir === 'left' ? -1 : 1) * t * 0.09);
    heroLocomotion(hero, 0, 0, state.dir, false, false, 0);
    ctx.restore();
    return true;
  }
  if (action !== 'victory' && action !== 'charge') return false;
  const pose = action === 'charge' ? 4 : 2;
  drawSprite(IMG['moves' + (pose + (lia ? 0 : 8))], x, y + 6, 118, 118);
  if (lia) perchedOnLia(x, y, pose === 4 ? 105 : 101);
  if (action === 'charge')
    gatheringLight(x, y - 42, lia, Math.min(1, (performance.now() - runtime.charging) / 500));
  return true;
}

// Quadros de impacto, golpe e queda. O Bordador ocupa as duas últimas linhas de Maré.
function battlePose(e) {
  if (e.type === 'bordador') {
    const i = e.dead
      ? e.deadT > 0.6
        ? 14
        : 15
      : e.hitT > 0 || e.stun > 0
        ? 11
        : e.mode === 'golpe'
          ? 10
          : e.mode === 'preparo'
            ? 9
            : e.moving
              ? 12 + (Math.floor(runtime.time * 6) % 2)
              : 8;
    return IMG['tide' + i];
  }
  const key = ENEMY_DEFS[e.type].art,
    attack = e.mode === 'golpe';
  if (!e.dead && e.stun > 0) return IMG[key];
  if (key.startsWith('extra')) {
    const i = Number(key.slice(5));
    if (e.dead) return IMG['strike' + (12 + i)];
    if (i < 6 && (attack || e.mode === 'preparo')) return IMG['strike' + (2 * i + Number(attack))];
  }
  return IMG[e.dead ? key.replace('beasts', 'down') : attack ? key.replace('beasts', 'lunges') : key];
}

// Anima os apoios em contrafase. A faixa superior cobre a junta dos pés.
function stepped(img, x, y, h, phase, flip) {
  const w = Math.round((h * img.width) / img.height),
    half = Math.floor(w / 2);
  const cut = Math.floor(img.height * 0.73),
    upper = Math.round((h * cut) / img.height);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (flip) ctx.scale(-1, 1);
  for (let i = 0; i < 2; i++) {
    const lift = Math.max(0, Math.round(phase * (i ? 1 : -1) * h * 0.056));
    ctx.drawImage(
      img,
      (img.width * i) / 2,
      cut,
      img.width / 2,
      img.height - cut,
      (i - 1) * half,
      upper - h - lift,
      half,
      h - upper,
    );
  }
  ctx.drawImage(img, 0, 0, img.width, cut, -half, -h, half * 2, upper);
  ctx.restore();
}

function drawEcho(a) {
  const t = a.life,
    row = a.hp <= 0 ? 3 : a.hit > 0 ? 2 : a.cast > 0 ? 1 : 0;
  const x = a.x - runtime.camX,
    y = a.y - runtime.camY;
  ctx.save();
  ctx.globalAlpha = Math.min(0.86, t * 2);
  groundShadow(x, y, 21, 6, 0.3);
  drawSprite(IMG['cast' + (row * 6 + a.face)], x, y + 5, 100, 100, a.left);
  ctx.restore();
}

// O estado de atordoamento pertence às criaturas. As estrelas permanecem
// legíveis mesmo com o movimento reduzido ou as partículas desativadas.
function drawStunned(x, barY) {
  ctx.save();
  const phase = options.motion === false ? 0 : runtime.time * 5;
  for (let i = 0; i < 3; i++) {
    const t = phase + (i * 2 * Math.PI) / 3;
    const u = Math.round(x + Math.cos(t) * 16);
    const v = Math.round(barY - 12 + Math.sin(t) * 5);
    ctx.fillStyle = '#5d301d';
    ctx.fillRect(u - 5, v - 2, 11, 5);
    ctx.fillRect(u - 2, v - 5, 5, 11);
    ctx.fillStyle = '#ffce45';
    ctx.fillRect(u - 4, v - 1, 9, 3);
    ctx.fillRect(u - 1, v - 4, 3, 9);
    ctx.fillStyle = '#fffce5';
    ctx.fillRect(u - 1, v - 1, 3, 3);
  }
  ctx.restore();
}
