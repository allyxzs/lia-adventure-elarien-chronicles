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
  if (state.activeChar === 'lari') {
    state.energy -= 20;
    sfx.torch();
    runtime.atkT = ATK_DUR;
    for (let i = 0; i < 10; i++) fire(state, (i * Math.PI) / 5, 390, stats()[1], true, 1);
    const target = runtime.enemies.find((e) => !e.dead && distance(e, state) < 300 && clearLine(state, e));
    if (target) startPetAtk(target);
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
  // atordoa e fere inimigos perto
  for (const e of runtime.enemies) {
    if (clearLine(state, e) && Math.hypot(e.x - state.x, e.y - state.y) < 150) {
      e.stun = 2;
      damageEnemy(e, 8);
    }
  }
  burst(state.x, state.y - 20, '#ffd23a', 14);
  // NOVO: a corujinha ataca com os sprites dela — mergulha no inimigo mais
  // próximo cortando com as folhas; sem inimigo perto, corta o ar à frente.
  let target = null,
    best = knows('pena') ? 475 : 340;
  for (const e of runtime.enemies) {
    const d = Math.hypot(e.x - state.x, e.y - state.y);
    if (!e.dead && clearLine(state, e) && d < best) {
      best = d;
      target = e;
    }
  }
  if (runtime.owlMode === 'head') {
    // Giro em dupla: ela sai da cabeça, gira em volta da Lia e volta.
    startOwlAtk(state.x + 70, state.y - 60, 0.6);
    for (const e of [...runtime.enemies]) {
      if (Math.hypot(e.x - state.x, e.y - state.y) < 150) damageEnemy(e, 6);
    }
    burst(state.x, state.y - 40, '#7ed957', 16);
    toast('🍃 Giro em dupla! A corujinha cortou tudo em volta da Lia!');
  } else if (target) {
    startOwlAtk(target.x, target.y, OWL_ATK_DUR);
    target.stun = Math.max(target.stun, 1.2);
    damageEnemy(target, 12);
    burst(target.x, target.y, '#7ed957', 12);
  } else {
    const arc = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[state.dir];
    startOwlAtk(state.x + arc[0] * 95, state.y - 30 + arc[1] * 95, OWL_ATK_DUR);
  }
  updateHUD();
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
function attack(charged = false) {
  if (runtime.dialogue || runtime.paused || runtime.resting || runtime.atkCd > 0) return;
  runtime.atkCd = ATK_DUR;
  runtime.slashT = 0.22;
  runtime.atkT = ATK_DUR;
  if (charged && state.energy < 18) charged = false;
  state.energy = Math.max(0, state.energy - (charged ? 18 : 3));
  runtime.chargedHit = charged;
  runtime.combo = runtime.comboT > 0 ? (runtime.combo % 3) + 1 : 1;
  runtime.comboT = 1;
  const mult = charged ? 2.45 : runtime.combo === 3 ? 1.65 : 1;
  const [hx, hy] = heading();
  if (state.activeChar === 'lari') {
    const aim = Math.atan2(hy, hx);
    for (let off of knows('prisma') ? [-0.22, 0, 0.22] : [0])
      fire(state, aim + off, 510, stats()[1] * mult * (off ? 0.48 : 1), true, 0.84);
    const target = runtime.enemies.find((e) => !e.dead && distance(e, state) < 265 && clearLine(state, e));
    if (target && runtime.pet.atkCd <= 0) startPetAtk(target);
    sfx.torch();
    return;
  }
  sfx.hit();
  // INVESTIDA DA MEL (pedido da criadora): jogando com a LARI, a
  // ovelhinha que a segue avança JUNTO no inimigo mais perto dela,
  // com os sprites de ataque da folha nova (a cabeçada com estrelas).
  const reach = charged ? 126 : 82,
    arc = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[state.dir];
  const together = runtime.owlMode === 'head' || knows('voo');
  const dmg = (stats()[0] + (together ? 3 : 0)) * mult; // juntas: golpe mais forte; +bônus da lâmina do Ferreiro de Miralume
  for (const e of [...runtime.enemies]) {
    const dx = e.x - state.x,
      dy = e.y - state.y,
      dist = Math.hypot(dx, dy);
    const dot = (dx * arc[0] + dy * arc[1]) / (dist || 1);
    if (
      dist < reach + e.r &&
      (dot > -0.2 || (runtime.combo === 3 && knows('corte'))) &&
      !e.dead &&
      clearLine(state, e)
    ) {
      if ((charged && !patterns[e.type]) || (charged && knows('ruptura'))) {
        e.mode = 'recuperação';
        e.wait = 0.65;
        e.zones = [];
        e.stun = 0.32;
      }
      if (charged && knows('ruptura')) state.hp = Math.min(state.maxHp, state.hp + 6);
      damageEnemy(e, dmg);
    }
  }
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
  } else {
    // Voando, ela ajuda: mergulha no inimigo que a espada acabou de acertar.
    let target = null,
      best = 130;
    for (const e of runtime.enemies) {
      const d = Math.hypot(e.x - state.x, e.y - state.y);
      if (!e.dead && clearLine(state, e) && d < best) {
        best = d;
        target = e;
      }
    }
    if (target && !runtime.owlAtk) {
      startOwlAtk(target.x, target.y, 0.45);
      damageEnemy(target, 4);
      burst(target.x, target.y, '#7ed957', 6);
    }
  }
  updateHUD();
}
function damageEnemy(e, dmg) {
  if (e.dead || !ready(e) || !clearLine(state, e) || runtime.over) return;
  if (e.type === 'vael' && e.phaseNo > 1) {
    const gold = e.phaseNo === 2 || (e.phaseNo === 4 && e.turn % 2 === 0);
    if (gold !== (state.activeChar === 'lari')) dmg *= 0.42;
  }
  const critical = Math.random() * 100 < stats()[5];
  dmg = Math.max(
    1,
    Math.round(
      dmg *
        (ENEMY_DEFS[e.type].weak === state.activeChar ? 1.18 : 0.88) *
        (critical ? 1.65 : 1) *
        (runtime.fury > 0 ? 1.3 : 1) *
        (e.mode === 'recuperação' ? 1.32 : 1) *
        (e.type === 'sentinel' && e.mode === 'preparo' ? 0.25 : 1),
    ),
  );
  e.label = (critical ? '✦ ' : '') + dmg;
  if (e.stun > 0 && patterns[e.type]) e.stun = Math.min(0.2, e.stun);
  // corpo já derrotado não leva dano de novo
  if (state.lariMet && !runtime.duet) runtime.bond = Math.min(4, (runtime.bond || 0) + 1);
  e.hp -= dmg;
  e.hitT = 0.15;
  // ATINGIDO: as criaturas da floresta têm fileira própria de dano na
  // folha — o hurtT faz o creatureSprite tocar esses quadros
  if (e.type === 'boar' || e.type === 'trunk' || e.type === 'bossanc') e.hurtT = CREATURE_HURT_DUR;
  burst(e.x, e.y, '#fff', 6);
  if (e.hp <= 0) {
    e.dead = true;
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
  if (runtime.hitCd > 0 || runtime.over) return;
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
  runtime.over = true;
  runtime.fallStart = performance.now();
  const portrait = crop(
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
  $('end-title').textContent = (state.activeChar === 'lia' ? 'Lia' : 'Lari') + ' caiu em batalha';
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
