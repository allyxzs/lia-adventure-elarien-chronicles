'use strict';
let lastT = 0,
  animT = 0,
  animFrame = 0;
function update(dt) {
  runtime.time += dt;
  if (runtime.dialogue || runtime.paused || runtime.over || runtime.resting) return;
  // regeneração de energia
  state.playSeconds += dt;
  tickSkills(dt);
  state.energy = Math.min(state.maxEnergy, state.energy + stats()[6] * dt);
  runtime.atkCd = Math.max(0, runtime.atkCd - dt);
  runtime.hitCd = Math.max(0, runtime.hitCd - dt);
  runtime.slashT = Math.max(0, runtime.slashT - dt);
  runtime.owlT = Math.max(0, runtime.owlT - dt);
  runtime.atkT = Math.max(0, runtime.atkT - dt);
  state.shake = Math.max(0, (state.shake || 0) - dt);
  // movimento do jogador
  let dx = 0,
    dy = 0;
  if (keys.up) dy -= 1;
  if (keys.down) dy += 1;
  if (keys.left) dx -= 1;
  if (keys.right) dx += 1;
  const moving = dx || dy;
  if (moving) {
    if (Math.abs(dx) > Math.abs(dy)) state.dir = dx > 0 ? 'right' : 'left';
    else state.dir = dy > 0 ? 'down' : 'up';
    if (state.dir === 'left' || state.dir === 'right') runtime.lastSide = state.dir;
    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;
    const run = keys.run && state.energy > 1;
    const speed = ((run ? 265 : 166) + stats()[3]) * (runtime.slow > 0 ? 0.55 : 1);
    if (run) state.energy = Math.max(0, state.energy - 8 * dt);
    moveEntity(state, dx * speed * dt, dy * speed * dt, PLAYER_BOX);
    animT += dt * (run ? 1.8 : 1);
    if (animT > 0.14) {
      animT = 0;
      animFrame = (animFrame + 1) % 4;
    }
    runtime.anim8T += dt * (run ? 1.7 : 1); // ciclo de 8 quadros do novo andar lateral
    if (runtime.anim8T > 0.1) {
      runtime.anim8T = 0;
      runtime.anim8 = (runtime.anim8 + 1) % 8;
    }
    runtime.moving = true;
    runtime.running = run;
  } else {
    runtime.moving = false;
    animT += dt;
    if (animT > 0.4) {
      animT = 0;
      animFrame = (animFrame + 1) % 4;
    }
  }
  // COMPANHEIRA: a personagem que não está sendo controlada segue a
  // jogadora de pertinho, andando com os sprites dela, sem atravessar
  // casas (usa a mesma caixa de pés e a mesma colisão). Se ficar muito
  // para trás (presa num canto), ela "alcança" a jogadora.
  if (state.lariMet && runtime.mate) {
    const m = runtime.mate;
    const back = { down: [0, -1], up: [0, 1], left: [1, 0], right: [-1, 0] }[state.dir] || [0, -1];
    const tx = state.x + (back[0] ? back[0] * 86 : 79),
      ty = state.y + back[1] * 38 + 14;
    const dx = tx - m.x,
      dy = ty - m.y,
      dist = Math.hypot(dx, dy);
    if (dist > 420) {
      Object.assign(m, safePoint(tx, ty));
    } else if (dist > 12) {
      const sp = dist > 240 ? 305 : 195,
        vx = (dx / dist) * sp * dt,
        vy = (dy / dist) * sp * dt;
      moveEntity(m, vx, vy, PLAYER_BOX);
      m.moving = true;
      m.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      m.animT += dt;
      if (m.animT > 0.16) {
        m.animT = 0;
        m.frame = (m.frame + 1) % 4;
      }
    } else m.moving = false;
  }
  // RAJADAS DA PONTE DOS VENTOS (expansão): em ciclos de 7s, o vento
  // sopra forte por ~2,6s empurrando a Lia para o oeste (de volta) —
  // nas janelas de calmaria, a travessia é livre. As bandeiras e a
  // vegetação do décor balançam no mesmo ritmo (drawAreaDecor).
  if (state.area === 'ponte') {
    const ph = runtime.time % 7;
    if (ph < 2.6) {
      moveEntity(state, -95 * dt, 0, PLAYER_BOX);
      if (Math.random() < 0.35)
        runtime.particles.push({
          x: state.x + 180,
          y: state.y - 30 - Math.random() * 60,
          vx: -320,
          vy: 0,
          life: 0.4,
          color: '#dfe9f2',
        });
      if (!runtime._windWarned || runtime.time - runtime._windWarned > 7) {
        runtime._windWarned = runtime.time;
      }
    }
  }
  // OVELHAS: passeiam sozinhas pelo cercado dos Campos (ver updateSheep)
  updateSheep(dt);
  // A MEL: segue a Lari (e ataca!) ou pasta no cercado (ver updatePet)
  updatePet(dt);
  // coruja segue a Lia (voando) ou faz o mergulho de ataque
  runtime.owl = runtime.owl || { x: state.x - 40, y: state.y - 30 };
  if (runtime.owlAtk) {
    const a = runtime.owlAtk;
    a.t -= dt;
    const p = 1 - Math.max(0, a.t) / a.dur; // 0→1
    const arcH = Math.sin(p * Math.PI) * -26;
    runtime.owl.x = a.fromX + (a.toX - a.fromX) * p;
    runtime.owl.y = a.fromY + (a.toY - a.fromY) * p + arcH * p;
    if (a.t <= 0) {
      runtime.owlAtk = null;
      if (runtime.owlMode === 'fly') {
        runtime.owl.x = state.x - 44;
        runtime.owl.y = state.y - 36;
      }
    }
  } else if (runtime.owlMode === 'fly') {
    const ox = state.x - 44,
      oy = state.y - 36;
    runtime.owl.x += (ox - runtime.owl.x) * Math.min(1, dt * 4);
    runtime.owl.y += (oy - runtime.owl.y) * Math.min(1, dt * 4) + Math.sin(runtime.time * 3) * 4 * dt * 10;
  } else {
    runtime.owl.x = state.x;
    runtime.owl.y = state.y - 100; // pousada (sprite já inclui a coruja)
  }
  // folhas cortantes do ataque em dupla
  for (const lf of [...runtime.leaves]) {
    lf.x += lf.vx * dt;
    lf.y += lf.vy * dt;
    lf.life -= dt;
    if (collides(lf.x, lf.y + 30)) {
      runtime.leaves = runtime.leaves.filter((x) => x !== lf);
      continue;
    }
    for (const e of [...runtime.enemies]) {
      if (!lf.hit.has(e) && Math.hypot(e.x - lf.x, e.y - (lf.y + 30)) < e.r + 14) {
        lf.hit.add(e);
        damageEnemy(e, 6);
        burst(e.x, e.y, '#7ed957', 5);
      }
    }
    if (lf.life <= 0) runtime.leaves = runtime.leaves.filter((x) => x !== lf);
  }
  // VITÓRIA ADIADA DO TEMPLO: enquanto o corpo do Guardião Ancestral
  // desmorona na arena, o jogo continua rodando; a tela de vitória
  // abre quando a animação de derrota dele termina
  if (runtime.victoryT > 0) {
    runtime.victoryT -= dt;
    if (runtime.victoryT <= 0) {
      if (runtime.pendingAncestral) {
        // A CENA DA INSCRIÇÃO (expansão): o Guardião, já caído, revela os
        // Três Faróis e entrega a Semente — a porta atrás do altar se abre.
        runtime.pendingAncestral = false;
        runtime.boss = null;
        state.seed = true;
        state.inv['Semente de Elarien'] = 1;
        state.quest = 'beacons';
        sfx.level();
        openDialogue([
          {
            name: 'Guardião Ancestral',
            img: 'lia-expr-normal',
            text: '…chega. Você venceu, pequena luz. Eu não guardava um tesouro — guardava um AVISO.',
          },
          {
            name: 'Guardião Ancestral',
            img: 'lia-expr-normal',
            text: 'O cristal do meu peito era uma das chaves do selo que protege o mundo. Atrás de mim, a inscrição conta: três Faróis Ancestrais — das ÁGUAS, da ROCHA e dos VENTOS — mantinham o equilíbrio das terras.',
          },
          {
            name: 'Guardião Ancestral',
            img: 'lia-expr-normal',
            text: 'Eles estão apagando. A névoa que já cobre os vales é só o primeiro sinal. Tome a SEMENTE DE ELARIEN: ela reage à presença dos faróis e vai guiar você.',
          },
          {
            name: 'Lia',
            img: 'lia-expr-surprised',
            text: 'Três faróis… um mundo inteiro além do templo?! A porta atrás do altar se abriu — tem uma cripta lá embaixo!',
          },
          {
            name: 'Lia',
            img: 'lia-expr-happy',
            text: 'Nova missão: O Despertar dos Três Faróis. Explorar as novas terras, restaurar os três faróis e descobrir quem está causando o desequilíbrio!',
          },
        ]);
        toast(
          '🌱 Você recebeu a SEMENTE DE ELARIEN! A porta atrás do altar se abriu para a Cripta das Raízes.',
          4600,
        );
        updateObjective();
        updateHUD();
      } else endGame(true);
    }
  }
  // inimigos
  for (const e of [...runtime.enemies]) {
    // DERROTADO (as criaturas da floresta e o chefe do templo têm
    // fileira de derrotado): o corpo fica no chão tocando a animação
    // de derrota até sumir — não anda, não ataca e não pode ser
    // atingido de novo
    if (e.dead) {
      e.deadT -= dt;
      e.moving = false;
      if (e.deadT <= 0) {
        runtime.enemies = runtime.enemies.filter((x) => x !== e);
        if (e.type === 'bossanc') {
          burst(e.x, e.y - 24, '#ffd23a', 26);
          burst(e.x, e.y - 12, '#78f0ff', 14);
        } // o chefe se desfaz em luz dourada e cristal
        else burst(e.x, e.y, '#b08968', 10);
      }
      continue;
    }
    if (e.stun > 0) {
      e.stun -= dt;
      e.moving = false;
      continue;
    }
    e.hitT = Math.max(0, e.hitT - dt);
    e.hurtT = Math.max(0, (e.hurtT || 0) - dt);
    e.atkT = Math.max(0, (e.atkT || 0) - dt);
    e.atkCd = Math.max(0, (e.atkCd || 0) - dt);
    think(e, dt);
    if (runtime.over) break;
  }
  projectileTick(dt);
  for (const p of [...runtime.particles]) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) runtime.particles = runtime.particles.filter((x) => x !== p);
  }
  // câmera
  runtime.camX = Math.max(0, Math.min(areaDef().w - VW, state.x - VW / 2));
  runtime.camY = Math.max(0, Math.min(areaDef().h - VH, state.y - VH / 2));
  if (options.shake && state.shake > 0) {
    runtime.camX += (Math.random() - 0.5) * 10 * state.shake * 2;
    runtime.camY += (Math.random() - 0.5) * 8 * state.shake * 2;
  }
  if (runtime.time - (runtime.hudTime || 0) > 0.1) {
    updateHUD();
    runtime.hudTime = runtime.time;
  }
}

/* ---------------- Render ---------------- */
