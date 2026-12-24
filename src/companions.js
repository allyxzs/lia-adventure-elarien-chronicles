'use strict';
/* OVELHAS NPC (pedido da criadora): as ovelhas antigas eram peças fixas
   do cenário; com as folhas novas dela (a folha de andar 4×4 e os
   sprites parados de lado) elas viraram NPCs de verdade: passeiam pelo
   cercado dos Campos escolhendo destinos aleatórios dentro da cerca,
   param um pouquinho para pastar e voltam a andar — andando, mostram a
   animação de andar na direção do passo; paradas de lado, o sprite
   parado da folha nova. Elas entram na fila única de profundidade
   pelos pés, como todo mundo. */
function initSheep() {
  runtime.sheep = [];
  runtime.pet = null;
  const pen = areaDef().sheepPen;
  if (!pen) {
    runtime.pet = {
      ...safePoint(state.x - 54, state.y),
      dir: 'left',
      mode: 'idle',
      phase: 2,
      atk: null,
      atkCd: 0,
    };
    return;
  }
  for (let i = 0; i < pen.count; i++) {
    runtime.sheep.push({
      x: pen.x0 + 14 + ((pen.x1 - pen.x0 - 28) * (i + 0.5)) / pen.count,
      y: pen.y0 + 16 + i * 22,
      dir: ['down', 'left', 'right'][i % 3],
      mode: 'idle',
      t: 0.6 + i * 1.1,
      tx: 0,
      ty: 0,
      phase: Math.random() * 7,
    });
  }
  // A MEL (pedido da criadora): uma das ovelhinhas é especial — quando
  // quem está jogando é a LARI, a Mel sai do cercado e SEGUE a Lari de
  // pertinho, e ainda ajuda no combate com os sprites de ATAQUE dela
  // (a investida com estrelinhas da folha nova). Para isso, a corujinha
  // fica DESCANSANDO NA CABEÇA DA LIA companheira (ver swapChar e
  // drawMate): nada de coruja voando duplicada nem de ovelha fantasma.
  // Quando quem joga é a Lia, a Mel volta ao cercado e passeia com as
  // outras, como uma ovelhinha qualquer.
  runtime.pet = {
    x: pen.x0 + 30,
    y: pen.y0 + 58,
    dir: 'left',
    mode: 'idle',
    t: 1.4,
    tx: 0,
    ty: 0,
    phase: 2.2,
    atk: null,
    atkCd: 0,
  };
}
function petActive() {
  return !!(runtime.pet && state.lariMet && state.activeChar === 'lari');
}
function updateSheep(dt) {
  const pen = areaDef().sheepPen;
  if (!pen) return;
  for (const s of runtime.sheep) {
    s.t -= dt;
    if (s.mode === 'idle') {
      if (s.t <= 0) {
        // escolhe um novo cantinho do cercado e vai andando até lá
        s.tx = pen.x0 + Math.random() * (pen.x1 - pen.x0);
        s.ty = pen.y0 + Math.random() * (pen.y1 - pen.y0);
        s.mode = 'walk';
      }
    } else {
      const dx = s.tx - s.x,
        dy = s.ty - s.y,
        d = Math.hypot(dx, dy);
      if (d < 4) {
        s.mode = 'idle';
        s.t = 1.2 + Math.random() * 2.6;
      } // chegou: pasta um pouco
      else {
        const sp = 26; // passinho calmo de ovelha
        s.x += (dx / d) * sp * dt;
        s.y += (dy / d) * sp * dt;
        s.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      }
    }
  }
  // SEPARAÇÃO (correção da criadora — print do cercado): as ovelhas não
  // tinham NENHUMA separação entre elas, então duas podiam escolher o
  // mesmo cantinho e ficar desenhadas UMA EM CIMA DA OUTRA, parecendo
  // um sprite bugado. Agora, se duas ovelhas (a Mel incluída, quando
  // está no cercado) chegam a menos de 38 px uma da outra, elas se
  // empurram gentilmente para lados opostos — nunca mais se sobrepõem.
  const flock = runtime.pet ? [...runtime.sheep, runtime.pet] : runtime.sheep;
  for (let i = 0; i < flock.length; i++)
    for (let j = i + 1; j < flock.length; j++) {
      const a1 = flock[i],
        a2 = flock[j];
      const dx = a2.x - a1.x,
        dy = a2.y - a1.y,
        d = Math.hypot(dx, dy);
      if (d > 0.01 && d < 38) {
        const push = (38 - d) / 2,
          ux = dx / d,
          uy = dy / d;
        if (!a1.atk) {
          a1.x -= ux * push;
          a1.y -= uy * push;
        }
        if (!a2.atk) {
          a2.x += ux * push;
          a2.y += uy * push;
        }
      }
    }
  for (const s of runtime.sheep) {
    s.x = Math.max(pen.x0, Math.min(pen.x1, s.x));
    s.y = Math.max(pen.y0, Math.min(pen.y1, s.y));
  }
}
/* A MEL EM AÇÃO: seguindo a Lari (com investida de ataque nos inimigos
   que chegam perto) ou voltando ao cercado para pastar com as outras. */
function startPetAtk(e) {
  const pet = runtime.pet;
  if (!pet || pet.atk || e.dead || !clearLine(pet, e)) return;
  const dir =
    Math.abs(e.x - pet.x) > Math.abs(e.y - pet.y)
      ? e.x > pet.x
        ? 'right'
        : 'left'
      : e.y > pet.y
        ? 'down'
        : 'up';
  pet.atk = {
    t: 0.5,
    dur: 0.5,
    fromX: pet.x,
    fromY: pet.y,
    toX: e.x,
    toY: e.y,
    dir,
    target: e,
    hitDone: false,
  };
  pet.atkCd = knows('salto') ? 0.75 : 1.4;
  sfx.hit();
}
function updatePet(dt) {
  const pet = runtime.pet;
  if (!pet) return;
  const pen = areaDef().sheepPen;
  if (!pen && !petActive()) return;
  pet.atkCd = Math.max(0, pet.atkCd - dt);
  if (pet.atk) {
    // investida da Mel: ela corre até o inimigo e cabeceia ele
    const a = pet.atk;
    a.t -= dt;
    const p = 1 - Math.max(0, a.t) / a.dur;
    pet.x = a.fromX + (a.toX - a.fromX) * p;
    pet.y = a.fromY + (a.toY - a.fromY) * p;
    pet.dir = a.dir;
    if (p >= 0.55 && !a.hitDone) {
      a.hitDone = true;
      if (a.target && runtime.enemies.includes(a.target)) {
        if (knows('salto')) {
          a.target.mode = 'recuperação';
          a.target.wait = 0.5;
          a.target.zones = [];
        }
        damageEnemy(a.target, 12);
        burst(a.target.x, a.target.y, '#ffd23a', 9);
      }
    }
    if (a.t <= 0) pet.atk = null;
    return;
  }
  if (petActive()) {
    // SEGUE A LARI: fica atrás dela, no ritmo dela (corre se ficar longe)
    const back = { down: [0, -1], up: [0, 1], left: [1, 0], right: [-1, 0] }[state.dir] || [0, -1];
    const tx = state.x + back[0] * 64,
      ty = state.y + back[1] * 64 + 12;
    const dx = tx - pet.x,
      dy = ty - pet.y,
      d = Math.hypot(dx, dy);
    if (d > 460) {
      Object.assign(pet, safePoint(tx, ty));
      pet.mode = 'idle';
    } else if (d > 16) {
      const sp = d > 200 ? 255 : 125;
      moveEntity(pet, (dx / d) * sp * dt, (dy / d) * sp * dt, PLAYER_BOX);
      pet.mode = 'walk';
      pet.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    } else pet.mode = 'idle';
    // e DEFENDE a Lari: inimigo pertinho dela leva investida sozinho
    if (pet.atkCd <= 0)
      for (const e of runtime.enemies) {
        if (Math.hypot(e.x - pet.x, e.y - pet.y) < 82) {
          startPetAtk(e);
          break;
        }
      }
  } else {
    // VOLTA AO CERCADO: se ficou muito longe (a Lari explorou os Campos
    // inteiros), ela reaparece no portãozinho com um brilho; se está
    // perto, volta andando e retoma o passeio com as outras ovelhas.
    const cx = (pen.x0 + pen.x1) / 2,
      cy = (pen.y0 + pen.y1) / 2;
    const inside = pet.x > pen.x0 - 24 && pet.x < pen.x1 + 24 && pet.y > pen.y0 - 24 && pet.y < pen.y1 + 24;
    if (!inside && Math.hypot(pet.x - cx, pet.y - cy) > 300) {
      burst(pet.x, pet.y, '#fff2c9', 10);
      pet.x = cx;
      pet.y = pen.y1 - 8;
      pet.mode = 'idle';
      pet.t = 1;
      burst(pet.x, pet.y, '#fff2c9', 10);
    }
    pet.t -= dt;
    if (pet.mode === 'idle') {
      if (pet.t <= 0) {
        pet.tx = inside ? pen.x0 + Math.random() * (pen.x1 - pen.x0) : cx;
        pet.ty = inside ? pen.y0 + Math.random() * (pen.y1 - pen.y0) : cy;
        pet.mode = 'walk';
      }
    } else {
      const dx = pet.tx - pet.x,
        dy = pet.ty - pet.y,
        d = Math.hypot(dx, dy);
      if (d < 4) {
        pet.mode = 'idle';
        pet.t = 1.2 + Math.random() * 2.6;
      } else {
        const sp = inside ? 26 : 120;
        pet.x += (dx / d) * sp * dt;
        pet.y += (dy / d) * sp * dt;
        pet.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      }
    }
  }
}
function drawPet() {
  const s = runtime.pet;
  if (!s || (!petActive() && !areaDef().sheepPen)) return;
  const sx = s.x - runtime.camX,
    sy = s.y - runtime.camY;
  groundShadow(sx, sy - 1, 17, 5, 0.26); // sombrinha embaixo das patinhas da Mel
  let img = null,
    h = 54;
  if (s.atk) {
    // INVESTIDA: os quadros de ataque da folha nova da criadora
    const f = Math.min(3, Math.floor((1 - s.atk.t / s.atk.dur) * 4));
    img = IMG[`sheep-atk-${s.atk.dir}-${f}`];
    h = 52;
  } else if (s.mode === 'walk') {
    const f = Math.floor(runtime.time * 7 + s.phase) % 4;
    img = IMG[`sheep-walk-${s.dir}-${f}`] || IMG[`sheep-walk-${s.dir}-0`];
  } else if (s.dir === 'left' || s.dir === 'right') {
    img = IMG['sheep-idle-' + s.dir];
    h = 49;
  }
  img = img || IMG[`sheep-walk-${s.dir}-0`] || IMG['sheep-walk-down-0'] || IMG['sheep-idle-right'];
  if (!img) return;
  const w = (h * img.width) / img.height;
  drawSprite(img, sx, sy, w, h);
  if (petActive()) {
    // o nomezinho dela, para saber qual é a Mel
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🐑 Mel', sx, sy - h - 3);
  }
}
function drawSheep(s) {
  const sx = s.x - runtime.camX,
    sy = s.y - runtime.camY;
  groundShadow(sx, sy - 1, 17, 5, 0.26); // sombrinha embaixo das patinhas
  // CORREÇÃO DAS OVELHAS (pedido da criadora — "às vezes dá um bug"):
  // (1) a cadeia de reserva agora cobre TODOS os quadros: se um quadro
  // específico falhar, ela usa outro quadro dela mesma em vez de trocar
  // de desenho no meio do passo (junto com a retentativa do carregador,
  // o quadro faltando não acontece mais); (2) o sprite PARADO é um
  // desenho maior que o do andar — na mesma altura de 54, a ovelha
  // "crescia" de repente toda vez que parava de andar; agora a parada
  // desenha a 49, o mesmo corpo do andar, sem salto de tamanho.
  let img = null,
    h = 54;
  if (s.mode === 'walk') {
    const f = Math.floor(runtime.time * 7 + s.phase) % 4;
    img = IMG[`sheep-walk-${s.dir}-${f}`] || IMG[`sheep-walk-${s.dir}-0`];
  } else if (s.dir === 'left' || s.dir === 'right') {
    img = IMG['sheep-idle-' + s.dir]; // parada de lado: o sprite parado da folha nova
    h = 49;
  }
  img = img || IMG[`sheep-walk-${s.dir}-0`] || IMG['sheep-walk-down-0'] || IMG['sheep-idle-right'];
  if (!img) return;
  const w = (h * img.width) / img.height;
  drawSprite(img, sx, sy, w, h);
}

/* A CORUJINHA NA FILA DE PROFUNDIDADE (correção da criadora): o sprite
   dela é desenhado por esta função, chamada de DENTRO da fila única —
   antes ela era desenhada antes da fila e as casas/objetos pintavam por
   cima dela mesmo quando ela passava na frente deles. Voando, ela usa os
   4 quadros por direção da folha nova, seguindo o olhar da Lia; no
   mergulho de ataque, os 5 quadros do mergulho; na cabeça da Lia, não
   desenha (os sprites em dupla já trazem a corujinha desenhada). */
function drawOwlSprite() {
  if (!runtime.owl) return;
  const sx = runtime.owl.x - runtime.camX,
    sy = runtime.owl.y - runtime.camY;
  if (runtime.owlAtk) {
    // mergulho de ataque com os sprites novos dela (5 quadros)
    const img = owlAtkSprite();
    if (img) {
      const h = 58,
        w = (h * img.width) / img.height;
      drawSprite(img, sx, sy + 34, w, h);
    } else drawSprite(IMG['owl-fly'], sx, sy, 44, 40);
  } else if (runtime.owlMode === 'fly') {
    // voo novo: 4 quadros por direção da folha nova, seguindo a direção
    // para onde a Lia está olhando, asas batendo sem parar
    const dir = state.dir || 'down';
    const fr = Math.floor(runtime.time * 9) % 4;
    const img = IMG[`owl-fly2-${dir}-${fr}`] || IMG['owl-fly'];
    if (img) {
      const h = 50,
        w = (h * img.width) / img.height;
      drawSprite(img, sx, sy + 6, w, h);
    } else drawSprite(IMG['owl'], sx, sy, 44, 40);
  }
  if (runtime.owlT > 0 && runtime.owlMode === 'fly') {
    ctx.strokeStyle = '#ffd23a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, 60, 0, 7);
    ctx.stroke();
  }
}

/* ---------------- Objetivos / missões ---------------- */
