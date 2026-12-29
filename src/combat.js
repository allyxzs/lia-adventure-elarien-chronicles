'use strict';
function owlSkill() {
  if (runtime.dialogue || runtime.paused || runtime.resting) return;
  if (
    !runtime.arena &&
    !areaDef().torches?.some((t, i) => !flagList('torches').includes(i) && distance(state, t) < 95) &&
    explore()
  )
    return;
  if (runtime.skillCd > 0) return toast('Técnica em recarga • ' + Math.ceil(runtime.skillCd) + ' s');
  if (state.energy < 20) {
    toast('🦉 Sem energia! Descanse na fogueira ou espere recuperar.');
    return;
  }
  runtime.skillCd = 3.5;
  if (state.activeChar !== 'lia') {
    state.energy -= 20;
    sfx.torch();
    cancelSwing();
    beginSwing(false, true);
    return;
  }
  if (knows('cura')) state.hp = Math.min(state.maxHp, state.hp + 18);
  state.energy -= 20;
  runtime.owlT = 0.6;
  sfx.torch();
  const a = areaDef();
  // acende tocha perto
  if (a.torches)
    for (let i = 0; i < a.torches.length; i++) {
      if (
        !flagList('torches').includes(i) &&
        Math.hypot(state.x - a.torches[i].x, state.y - a.torches[i].y) < 95
      ) {
        flagList('torches').push(i);
        state.torches++;
        toast(`🔥 Tocha acesa! (${state.torches}/3)`);
        if (state.torches >= 3) {
          state.quest = 'temple';
          toast('🔥 Todas as tochas acesas! O portal do Templo de Elarien se abriu!', 3500);
        }
        updateObjective();
      }
    }
  // A tocha responde no mesmo quadro. O impacto do mergulho tem relógio próprio.
  const target = runtime.enemies
    .filter(
      (e) => !e.dead && ready(e) && distance(state, e) < (knows('pena') ? 475 : 340) && clearLine(state, e),
    )
    .sort((a, b) => distance(state, a) - distance(state, b))[0];
  const [ux, uy] = heading();
  const together = runtime.owlMode === 'head';
  const dest = together
    ? { x: state.x + 70, y: state.y - 60 }
    : target || { x: state.x + ux * 95, y: state.y - 30 + uy * 95 };
  startOwlAtk(dest.x, dest.y, together ? 0.6 : OWL_ATK_DUR);
  runtime.dive = { target, together, x: dest.x, y: dest.y, left: 0.24 };
  updateHUD();
}
function diveImpact(a) {
  for (const e of runtime.enemies) {
    if (e.dead || !ready(e) || !clearLine(state, e)) continue;
    const close = distance(state, e) < 150;
    const direct = !a.together && e === a.target && distance(e, a) < 90;
    if (a.assist) {
      if (direct) {
        damageEnemy(e, 4);
        burst(e.x, e.y, '#7ed957', 6);
      }
      continue;
    }
    if (!(close || direct)) continue;
    e.stun = close ? 2 : 1.2;
    damageEnemy(e, (direct ? 12 : 0) + (close ? (a.together ? 14 : 8) : 0));
    burst(e.x, e.y, '#7ed957', 8);
  }
}
function usePotion() {
  if (state.potions <= 0) {
    toast('🧪 Você não tem poções. Procure baús!');
    return;
  }
  if (state.hp >= state.maxHp) {
    toast('💚 Seu HP já está cheio!');
    return;
  }
  state.potions--;
  state.inv['Poção de cura']--;
  state.hp = Math.min(state.maxHp, state.hp + 40);
  sfx.heal();
  toast('🧪 Poção usada! +40 HP');
  updateHUD();
  saveGame();
}
// Janelas lidas pela simulação e pelo catálogo de poses. Tempos em segundos.
const impactTime = { normal: 0.15, final: 0.19, counter: 0.12 };
function cancelSwing() {
  runtime.swing = null;
  runtime.attackBuffer = null;
  runtime.atkCd = runtime.atkT = runtime.slashT = 0;
  runtime.chargedHit = false;
}
function attack(charged = false) {
  if (!playing()) return;
  if (runtime.atkCd > 0) {
    if (runtime.atkCd <= 0.145) runtime.attackBuffer = { charged, hero: state.activeChar };
    return;
  }
  beginSwing(charged, false);
}
function beginSwing(charged, skill) {
  if (charged && state.energy < 18) charged = false;
  const hero = state.activeChar,
    counter = runtime.counter > 0 && hero === 'lia';
  const combo = skill ? 1 : runtime.comboT > 0 ? (runtime.combo % 3) + 1 : 1;
  const impact = counter ? impactTime.counter : charged || combo === 3 ? impactTime.final : impactTime.normal;
  runtime.swing = {
    hero,
    dir: state.dir,
    age: 0,
    duration: ATK_DUR,
    impact,
    combo,
    charged,
    counter,
    skill,
    phase: 'preparo',
    resolved: false,
  };
  if (!skill) state.energy = Math.max(0, state.energy - (charged ? 18 : 3));
  runtime.counter = 0;
  runtime.chargedHit = charged;
  runtime.combo = combo;
  runtime.comboT = skill ? 0 : 1;
  runtime.atkCd = runtime.atkT = ATK_DUR;
}
function tickAttack(dt) {
  const dive = runtime.dive;
  if (dive && (dive.left -= dt) <= 0) {
    runtime.dive = null;
    diveImpact(dive);
  }
  const a = runtime.swing;
  if (!a || runtime.dialogue) return;
  if (a.hero !== state.activeChar) return cancelSwing();
  a.age += dt;
  runtime.atkCd = runtime.atkT = Math.max(0, a.duration - a.age);
  if (!a.resolved && a.age >= a.impact) {
    a.resolved = true;
    a.phase = 'impacto';
    runtime.slashT = 0.17;
    resolveSwing(a);
  } else if (a.age > a.impact + 0.085) a.phase = 'recuperação';
  if (a.age >= a.duration) {
    const next = runtime.attackBuffer;
    cancelSwing();
    if (next?.hero === state.activeChar) attack(next.charged);
  }
}
function resolveSwing({ charged, combo, dir, skill, counter }) {
  const mult = counter ? 2.7 : charged ? 2.45 : combo === 3 ? 1.65 : combo === 2 ? 1.12 : 1;
  const [hx, hy] = heading(dir);
  if(travelers[state.activeChar])return travelerStrike(mult,hx,hy,skill,charged);
  if (state.activeChar === 'lari') {
    const aim = Math.atan2(hy, hx);
    const fan = skill
      ? Array.from({ length: 10 }, (_, i) => (i * Math.PI) / 5)
      : knows('prisma') || charged || combo === 3
        ? [-0.22, 0, 0.22]
        : combo === 2
          ? [-0.08, 0.08]
          : [0];
    for (const off of fan) {
      const scale = skill ? 1 : combo === 2 && !charged && !knows('prisma') ? 0.62 : off ? 0.48 : 1;
      const shot = fire(
        state,
        aim + off,
        skill ? 390 : charged ? 590 : 510,
        stats()[1] * mult * scale,
        true,
        skill ? 1 : 0.84,
      );
      shot.charged = charged && off === 0;
      shot.chain = !skill && combo === 3 && off === 0 && knows('prisma');
    }
    if (skill) {
      runtime.ward = 1.6;
      flowEffect('proteção', state, '#ffde65', 0.4);
    }
    const target = runtime.enemies.find(
      (e) => !e.dead && ready(e) && distance(e, state) < (skill ? 300 : 265) && clearLine(state, e),
    );
    if (target && (skill || runtime.pet?.atkCd <= 0)) startPetAtk(target);
    sfx.torch();
    return;
  }
  if (counter || charged || combo === 3) {
    const step = counter ? 34 : charged ? 24 : 12;
    moveEntity(state, hx * step, hy * step, PLAYER_BOX);
  }
  sfx.hit();
  const reach = charged || counter ? 126 : 88,
    arc = [hx, hy];
  const together = runtime.owlMode === 'head' || knows('voo');
  let follow,
    blocked = false,
    missed = false,
    connected = false;
  if (combo === 3 && knows('corte')) cutCurtain();
  const dmg = (stats()[0] + (together ? 3 : 0)) * mult; // juntas: golpe mais forte; +bônus da lâmina do Ferreiro de Miralume
  for (const e of [...runtime.enemies]) {
    const dx = e.x - state.x,
      dy = e.y - state.y,
      dist = Math.hypot(dx, dy);
    const dot = (dx * arc[0] + dy * arc[1]) / (dist || 1);
    if (!e.dead && ready(e) && dist < reach + e.r + 45) {
      if (!clearLine(state, e)) blocked = true;
      else missed = true;
    }
    if (
      dist < reach + e.r &&
      (dot > -0.2 || (runtime.combo === 3 && knows('corte'))) &&
      !e.dead &&
      ready(e) &&
      clearLine(state, e)
    ) {
      connected = true;
      if (counter || (charged && !patterns[e.type]) || (charged && knows('ruptura'))) {
        e.mode = 'recuperação';
        e.wait = 0.65;
        e.zones = [];
        e.stun = 0.32;
      }
      if (charged && knows('ruptura')) state.hp = Math.min(state.maxHp, state.hp + 6);
      damageEnemy(e, dmg);
      if (!e.dead && (!follow || dist < distance(state, follow))) follow = e;
      if (!e.dead && !patterns[e.type] && e.mode !== 'preparo') {
        const kick = charged || counter ? 22 : combo === 3 ? 13 : 5;
        moveEntity(e, hx * kick, hy * kick, enemyBox(e));
      }
      runtime.hitstop = counter || combo === 3 || charged ? 0.045 : 0.02;
      state.shake = Math.max(state.shake, charged || counter ? 0.32 : 0.13);
    }
  }
  if (!connected && (missed || blocked))
    flowEffect('erro', state, missed ? 'Fora do arco' : 'Obstáculo', 0.45);
  if (connected) beep(counter ? 700 : combo === 3 ? 560 : 330, 0.06, 'triangle', 0.065);
  if (together) {
    // ATAQUE EM DUPLA: a corujinha sai da cabeça junto do golpe e lança
    // duas folhas cortantes na direção da Lia (sprites de ataque dela).
    startOwlAtk(state.x + arc[0] * 70, state.y - 44 + arc[1] * 70, 0.4);
    for (let i = 0; i < 2; i++) {
      const spread = i === 0 ? -0.16 : 0.16;
      const vx = arc[0] * 390 - Math.abs(arc[1]) * spread * 390,
        vy = arc[1] * 390 + arc[0] * spread * 390 - 10;
      runtime.leaves.push({
        x: state.x + arc[0] * 26,
        y: state.y - 52 + arc[1] * 26,
        vx,
        vy,
        life: 0.5,
        hit: new Set(),
      });
    }
    burst(state.x + arc[0] * 40, state.y - 40, '#7ed957', 8);
  } else if (follow && !runtime.owlAtk) {
    startOwlAtk(follow.x, follow.y, 0.45);
    runtime.dive = { target: follow, x: follow.x, y: follow.y, left: 0.2, assist: true };
  }
  updateHUD();
}
function damageEnemy(e, dmg, source = state) {
  // Um disparo conserva a afinidade no lançamento, inclusive após uma troca.
  if (e.dead || !ready(e) || !clearLine(source, e) || runtime.over) return;
  const id = source.hero || state.activeChar;
  const hero=travelers[id]?.[4]||id;
  const phaseWard = e.type === 'vael' && e.phaseNo > 1;
  const gold = e.phaseNo === 2 || (e.phaseNo === 4 && e.turn % 2 === 0);
  const weak = phaseWard ? gold === (hero === 'lari') : ENEMY_DEFS[e.type].weak === hero;
  if (phaseWard && !weak) dmg *= 0.42;
  const critical = Math.random() * 100 < stats()[5];
  dmg = Math.max(
    1,
    Math.round(
      dmg *
        (weak ? 1.18 : 0.88) *
        (critical ? 1.65 : 1) *
        (runtime.fury > 0 ? 1.3 : 1) *
        (e.mode === 'recuperação' ? 1.32 : 1) *
        (e.type === 'sentinel' && e.mode === 'preparo' ? 0.25 : 1),
    ),
  );
  const guarded = e.type === 'sentinel' && e.mode === 'preparo';
  e.label = (guarded ? 'Defesa · ' : weak ? 'Fraco · ' : 'Resiste · ') + (critical ? '✦ ' : '') + dmg;
  if (e.stun > 0 && patterns[e.type]) e.stun = Math.min(0.2, e.stun);
  // corpo já derrotado não leva dano de novo
  if (state.lariMet && !runtime.duet) runtime.bond = Math.min(4, (runtime.bond || 0) + 1);
  e.hp -= dmg;
  e.hitT = 0.15;
  flowEffect(
    critical ? 'crítico' : 'impacto',
    e,
    guarded ? '#c3bddd' : critical ? '#ffa322' : hero === 'lari' ? '#ffdf61' : '#78cdff',
    0.24,
  );
  if (critical) beep(815, 0.08, 'sine', 0.065);
  // ATINGIDO: as criaturas da floresta têm fileira própria de dano na
  // folha — o hurtT faz o creatureSprite tocar esses quadros
  if (e.type === 'boar' || e.type === 'trunk' || e.type === 'bossanc') e.hurtT = CREATURE_HURT_DUR;
  burst(e.x, e.y, '#fff', 6);
  if (e.hp <= 0) {
    e.dead = true;
    e.hopHeight = 0;
    if (patterns[e.type]) flowEffect('queda', e, flowTints[e.type] || '#ffe3a2', 0.74);
    if (runtime.bossIntro === e) runtime.bossIntro = null;
    e.deadT =
      e.type === 'bossanc'
        ? BOSSANC_DEAD_DUR
        : CREATURE_SETS[e.type]
          ? CREATURE_DEAD_DUR
          : patterns[e.type]
            ? 1.2
            : 0.7;
    e.zones = [];
    e.atkT = 0;
    e.prepT = 0;
    if (runtime.arena) {
      if (runtime.enemies.every((a) => a.dead)) runtime.arena.advance = 1;
      return;
    }
    state.kills[e.type] = (state.kills[e.type] || 0) + 1;
    if (patterns[e.type]) {
      state.defeated[e.type] = true;
      runtime.bullets = [];
      state.points++;
      const reward =
        gear[
          major.includes(e.type)
            ? 8 * (major.indexOf(e.type) % 6) + Math.min(7, major.indexOf(e.type) + 1)
            : optional.includes(e.type)
              ? 55
              : 52
        ];
      grant(reward);
      runtime.pickup = false;
      runtime.gesture = 1.15;
      state.hp = state.maxHp;
    }
    state.coins += e.coins;
    state.inv['Moeda de Elarien'] += e.coins;
    sfx.coin();
    burst(e.x, e.y, '#ffd23a', 16);
    toast(`💥 ${e.name} derrotado! +${e.xp} XP, +${e.coins} moedas`);
    // MISSÃO DA LARI (Campos): afastar 3 slimes roxos da fazenda dela
    if (state.area === 'campos' && state.lariQuest === 'slimes' && e.type === 'slimeRoxo') {
      state.lariSlimes++;
      if (state.lariSlimes >= 3) {
        state.lariQuest = 'done';
        state.coins += 30;
        state.inv['Moeda de Elarien'] += 30;
        openDialogue([
          {
            name: 'Lari',
            img: 'lari-expr-happy',
            text: 'Você conseguiu! Os slimes roxos fugiram da fazenda! Minhas ovelhinhas estão a salvo!',
          },
          {
            name: 'Lari',
            img: 'lari-expr-smug',
            text: 'Viu só? Juntas a gente resolve tudo. Aperte T quando quiser trocar — eu ADORO explorar no seu lugar! Toma 30 moedas da barraca, parceira!',
          },
        ]);
      } else toast(`💥 Slime roxo afastado da fazenda! (${state.lariSlimes}/3)`, 3000);
      updateObjective();
    }
    if (e.type === 'bossanc') {
      gainXp(e.xp);
      // EXPANSÃO: a queda do Guardião Ancestral NÃO encerra mais o jogo —
      // ela ABRE a saga dos Três Faróis. Ele primeiro DESMORONA na
      // animação de derrota; quando a queda termina (victoryT no update),
      // a cena da inscrição acontece e a Semente de Elarien é entregue.
      state.bossDead = true;
      state.seed = true;
      state.inv['Semente de Elarien'] = 1;
      state.quest = 'beacons';
      if (state.fragments < 3) {
        state.fragments++;
        state.inv['Fragmento de Elarien']++;
      }
      state.inv['Relíquia Solar']++;
      runtime.pendingAncestral = true;
      runtime.victoryT = BOSSANC_DEAD_DUR + 0.25;
      updateObjective();
    } else if (e.beacon) {
      // CHEFES DOS FARÓIS (Marés/Quartzo/Vendaval): derrotar o guardião
      // RESTAURA o farol dele — a Semente reage, a região muda (o rio
      // clareia, por exemplo) e a saga avança sem tela de fim.
      state.beacons[e.beacon] = true;
      if (runtime.boss === e) runtime.boss = null;
      sfx.level();
      state.shake = 0.5;
      burst(e.x, e.y - 20, '#ffd23a', 30);
      burst(e.x, e.y - 20, '#7ee7ff', 18);
      const fname =
        e.beacon === 'water'
          ? 'Farol das Águas'
          : e.beacon === 'rock'
            ? 'Farol da Rocha'
            : 'Farol dos Ventos';
      const lit = (state.beacons.water ? 1 : 0) + (state.beacons.rock ? 1 : 0) + (state.beacons.wind ? 1 : 0);
      toast(`🗼 O ${fname} FOI RESTAURADO! A Semente de Elarien pulsa em resposta. (${lit}/3 faróis)`, 4600);
      if (e.beacon === 'water')
        openDialogue([
          {
            name: 'Lia',
            img: 'lia-expr-surprised',
            text: 'A água do lago ficou límpida de repente... e o rio, lá longe, voltou a correr brilhando. O Farol das Águas acordou!',
          },
        ]);
      if (e.beacon === 'rock')
        openDialogue([
          {
            name: 'Lia',
            img: 'lia-expr-surprised',
            text: 'Um feixe de luz de pedra e cristal subiu da mina até o céu. O Farol da Rocha está aceso de novo!',
          },
        ]);
      if (e.beacon === 'wind')
        openDialogue([
          {
            name: 'Lia',
            img: 'lia-expr-surprised',
            text: 'O vento mudou — agora ele canta em vez de uivar. O Farol dos Ventos voltou a girar sobre o mundo!',
          },
        ]);
      if (lit === 3) scene('lista');
      if (lit >= 3)
        toast(
          '✨ OS TRÊS FARÓIS ESTÃO ACESOS! Algo antigo despertou sob a Cidade de Auralis… volte lá e procure o Grande Portão!',
          5200,
        );
      gainXp(e.xp);
      updateObjective();
    } else if (patterns[e.type]) {
      gainXp(e.xp);
      if (e.type === 'vael') epilogue();
      else toast(e.name + ' caiu • +1 ponto e equipamento recebido!');
    } else {
      // fragmentos caem dos slimes roxos no templo/floresta (eles
      // guardam os pontos onde ficavam as Sombras)
      if (e.type === 'slimeRoxo' && state.fragments < 3 && Math.random() < 0.5) {
        state.fragments++;
        state.inv['Fragmento de Elarien']++;
        toast(`💎 Fragmento de Elarien encontrado! (${state.fragments}/3)`, 3000);
      }
      gainXp(e.xp);
    }
    updateObjective();
    updateHUD();
    saveGame();
  }
}
function burst(x, y, color, n) {
  n = Math.min(
    options.flashes && options.particles && !runtime.economy ? n : 3,
    160 - runtime.particles.length,
  );
  for (let i = 0; i < n; i++)
    runtime.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 160,
      vy: (Math.random() - 0.5) * 160,
      life: 0.5,
      color,
    });
}
function hurtPlayer(dmg, magic = false) {
  dmg = Math.max(1, Math.round((dmg - stats()[2] * 0.65) * (magic ? 1 - stats()[4] / 100 : 1)));
  if (runtime.over) return;
  if (runtime.hitCd > 0) {
    if (runtime.evade > 0 && state.activeChar === 'lia' && !runtime.counter) {
      runtime.counter = 1.05;
      flowEffect('proteção', state, '#87ffd4', 0.31);
      beep(530, 0.11, 'triangle', 0.09);
      burst(state.x, state.y - 34, '#b7e9ff', 9);
      toast('Esquiva perfeita • contra-ataque!', 1050);
    }
    return;
  }
  if (runtime.ward > 0) {
    runtime.ward = 0;
    flowEffect('proteção', state, '#ffdf81', 0.29);
    beep(860, 0.14, 'triangle', 0.09);
    runtime.hitCd = 0.35;
    burst(state.x, state.y - 50, '#ffdc68', 12);
    toast('Proteção de Lari • golpe absorvido');
    return;
  }
  runtime.hitCd = 0.9;
  runtime.hurt = 0.24;
  state.hp -= dmg;
  sfx.hurt();
  burst(state.x, state.y, '#e5484d', 10);
  if (state.hp <= 0) {
    state.hp = 0;
    updateHUD();
    endGame(false);
  }
  updateHUD();
}

/* ---------------- Fim de jogo ---------------- */
function endGame(won) {
  cancelSwing();
  runtime.bullets.length = runtime.leaves.length = 0;
  runtime.ward = runtime.counter = runtime.evade = 0;
  runtime.dive = runtime.owlAtk = runtime.echo = null;
  runtime.over = true;
  runtime.fallStart = performance.now();
  const portrait = travelers[state.activeChar]?crop(IMG[state.activeChar+0],0,0,96,112):crop(
    IMG['moves' + (state.activeChar === 'lia' ? 1 : 9)],
    0,
    0,
    IMG.moves1.width,
    IMG.moves1.height,
  );
  $('end-screen').querySelector('canvas')?.remove();
  $('end-screen').prepend(portrait);
  resetKeys();
  stopMusic();
  $('end-title').textContent = heroName() + ' caiu em batalha';
  $('end-text').textContent =
    'A Semente guarda o caminho. Você pode voltar à entrada desta área com vida cheia.';
  $('end-stats').textContent = areaDef().name + ' • Nível ' + state.level;
  $('end-screen').classList.remove('hidden');
}

const modes = {
  historia: { label: 'História', hp: 0.8, damage: 0.55, warning: 1.4, xp: 1.15 },
  normal: { label: 'Normal', hp: 1, damage: 1, warning: 1, xp: 1 },
  desafio: { label: 'Desafio', hp: 1.28, damage: 1.34, warning: 0.83, xp: 1 },
};
function difficulty() {
  return modes[options.difficulty] || modes.normal;
}
function difficultyButtons() {
  const box = el('div', '', page, 'difficulties');
  const display = () => {
    box.replaceChildren();
    for (const [key, d] of Object.entries(modes)) {
      const b = button(
        d.label,
        () => {
          options.difficulty = key;
          if (runtime.started) {
            for (const e of runtime.enemies.filter((e) => !e.dead)) {
              const ratio = e.hp / e.maxHp;
              e.maxHp = Math.round(ENEMY_DEFS[e.type].hp * (1 + state.cycle * 0.32) * d.hp);
              e.hp = Math.max(1, Math.round(e.maxHp * ratio));
              e.dmg = Math.round(ENEMY_DEFS[e.type].dmg * (1 + state.cycle * 0.32) * d.damage);
            }
            saveGame();
          }
          display();
        },
        box,
      );
      b.setAttribute('aria-pressed', key === options.difficulty);
      if (key === options.difficulty) b.style.background = '#376951';
    }
    el(
      'p',
      {
        historia: 'Mais tempo para esquivar, menos dano e mais experiência.',
        normal: 'Perigos e recompensas clássicos de Elarien.',
        desafio: 'Criaturas mais resistentes e menos tempo para reagir.',
      }[options.difficulty],
      box,
    );
  };
  display();
}
function convergence() {
  const targets = runtime.enemies.filter(
    (e) => !e.dead && ready(e) && distance(state, e) < 350 && clearLine(state, e),
  );
  if (!targets.length) return;
  summonEcho();
  runtime.bond = 0;
  runtime.duet = 0.84;
  runtime.hitCd = Math.max(0.75, runtime.hitCd);
  const [steel, gold] = stats();
  startOwlAtk(targets[0].x, targets[0].y, 0.55);
  if (petActive()) startPetAtk(targets[0]);
  for (const e of targets) {
    e.zones = [];
    e.mode = 'recuperação';
    e.wait = 0.8;
    e.stun = patterns[e.type] ? 0.15 : 1.25;
    damageEnemy(e, Math.round((steel + gold) * (knows('salto') || knows('voo') ? 1.5 : 1.1)));
    burst(e.x, e.y, '#fbe56b', 12);
  }
  if (knows('cura')) state.hp = Math.min(state.maxHp, state.hp + 15);
  sfx.level();
  toast('Convergência • Mel e a coruja romperam a guarda!');
}
