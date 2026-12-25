'use strict';
function frameFor(state, dir, frame) {
  const key = `lia-${state}-${dir}-${frame % 4}`;
  if (IMG[key]) return IMG[key];
  // fallbacks: correr p/ cima usa andar p/ cima; parado p/ lados usa andar parado
  if (state === 'run' && dir === 'up') return IMG[`lia-walk-up-${frame % 4}`] || IMG['lia-walk-down-0'];
  if (state === 'idle' && (dir === 'left' || dir === 'right'))
    return IMG[`lia-walk-${dir}-0`] || IMG['lia-idle-down-0'];
  if (state === 'run' && dir === 'right') return IMG['lia-run-right-0'];
  return IMG['lia-idle-down-0'];
}
/* Novos sprites da criadora: andar lateral em 8 quadros (walk2) e ataque
   com a espada azul em 8 quadros por direção. Atacando para cima/baixo,
   usa o conjunto do último lado para onde a Lia olhou. */
const ATK_DUR = 0.42;
function attackSprite() {
  const side = state.dir === 'left' || state.dir === 'right' ? state.dir : runtime.lastSide || 'right';
  const idx = Math.min(7, Math.floor(((ATK_DUR - runtime.atkT) / ATK_DUR) * 8));
  return IMG[`lia-attack-${side}-${idx}`] || null;
}
/* Ataque da Lari (folha nova da criadora): 4 quadros em CADA direção —
   ela lança a onda dourada virada para onde está olhando (frente,
   costas, esquerda e direita), na ordem da folha: prepara, lança a
   onda pequena, onda cheia com a estrela e recupera. */
function lariAttackSprite() {
  const idx = Math.min(3, Math.floor(((ATK_DUR - runtime.atkT) / ATK_DUR) * 4));
  return IMG[`lari-attack-${state.dir}-${idx}`] || null;
}
function walkSideSprite() {
  if (runtime.moving) return IMG[`lia-walk2-${state.dir}-${runtime.anim8 % 8}`] || null;
  return IMG[`lia-walk2-${state.dir}-0`] || null;
}
/* Nova folha da criadora: andar para cima (costas) e para baixo (frente),
   8 quadros cada — usados quando a coruja está VOANDO (sem coruja no sprite).
   Com a coruja NA CABEÇA, valem os sprites antigos, que já têm a corujinha
   desenhada na cabeça da Lia (folha original). */
function walkUDSprite() {
  if (runtime.moving) return IMG[`lia-walk3-${state.dir}-${runtime.anim8 % 8}`] || null;
  return IMG[`lia-walk3-${state.dir}-0`] || null;
}
/* Ataque da corujinha (folha nova): 5 quadros para cada lado. */
const OWL_ATK_DUR = 0.55;
function owlAtkSprite() {
  const a = runtime.owlAtk;
  if (!a) return null;
  const idx = Math.min(4, Math.floor((1 - a.t / a.dur) * 5));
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
    dir: tx >= state.x ? 'right' : 'left',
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
/* Folha NOVA completa da dupla (criadora): Lia com a corujinha na cabeça em
   TODOS os quadros — parada (frente/costas), andando nas 4 direções e
   correndo (frente e lados; correr para cima usa o andar de costas). */
function duoSprite() {
  const dir = state.dir,
    f = animFrame % 4;
  if (runtime.moving) {
    if (runtime.running) {
      if (dir === 'down') return IMG[`lia-duo-run-down-${f}`] || null;
      if (dir === 'right') return IMG[`lia-duo-run-right-${f}`] || null;
      if (dir === 'left') return IMG[`lia-duo-run-left-${f}`] || null;
      return IMG[`lia-duo-walk-up-${f}`] || null;
    }
    return IMG[`lia-duo-walk-${dir}-${f}`] || null;
  }
  if (dir === 'up') return IMG[`lia-duo-idle-up-${f}`] || null;
  if (dir === 'down') return IMG[`lia-duo-idle-down-${f}`] || null;
  return IMG[`lia-duo-walk-${dir}-0`] || null; // parada de lado: 1º quadro do andar lateral da dupla
}
/* TROCA DE PERSONAGEM (pedido da criadora: a Lari tem que ser JOGÁVEL —
   a forma criativa é o REVEZAMENTO): depois que a Lari entra para o
   grupo, a tecla T troca quem a jogadora controla. As duas trocam de
   lugar na hora, com um brilho: quem assumiu vira a personagem jogável
   (anda, corre, ataca e fala com os NPCs) e a outra vira a companheira
   que segue de pertinho, com os sprites dela. A Lari ataca com a onda
   dourada dela: a folha de ataque chegou e os 16 quadros (4 por
   direção) são o golpe dela no Espaço (ver lariAttackSprite). */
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
        runtime.owl.x = state.x - 44;
        runtime.owl.y = state.y - 36;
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
      runtime.owl.x = state.x - 44;
      runtime.owl.y = state.y - 36;
    }
  }
  updateHUD();
  updateObjective();
}

// Oito poses em cada linha dupla do atlas. O pé fica 6 px acima da borda.
function actionPose(x, y) {
  let pose = runtime.over
    ? Number(performance.now() - runtime.fallStart > 270)
    : runtime.hurt > 0
      ? 0
      : runtime.dash?.life > 0
        ? 5
        : runtime.charging != null && performance.now() - runtime.charging > 210
          ? 4
          : runtime.atkT > 0 && (runtime.chargedHit || runtime.combo === 3)
            ? 6
            : runtime.gesture > 0 && runtime.pickup
              ? 3
              : runtime.gesture > 0.35
                ? 2
                : null;
  if (pose == null) return false;
  const lari = state.activeChar === 'lari',
    frame = IMG['moves' + (pose + (lari ? 8 : 0))];
  const flip = pose === 5 ? state.dir === 'right' : pose === 6 && state.dir === 'left';
  groundShadow(x, y - 2, 24, 6, 0.33);
  drawSprite(frame, x, y + 6, 118, 118, flip);
  return true;
}

// Quadros de impacto, golpe e queda. O Bordador ocupa as duas últimas linhas de Maré.
function battlePose(e) {
  if (e.type === 'bordador') {
    const i = e.dead
      ? e.deadT > 0.6
        ? 14
        : 15
      : e.hitT > 0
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
