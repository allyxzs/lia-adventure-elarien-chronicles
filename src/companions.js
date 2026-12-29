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
    y: pen.y0 + 29,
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
// As poses de afeto já contêm o bichinho. Só suprimimos a figura separada
// depois que ele de fato chegou, e nunca durante um golpe ou uma queda.
function sharingPose(hero) {
  if (state.activeChar !== hero || heroAction() !== 'bond') return false;
  if (hero === 'lia')
    return (
      !!runtime.owl &&
      !runtime.owlAtk &&
      !runtime.landing &&
      (runtime.owlMode === 'head' || distance(state, runtime.owl) < 70)
    );
  return petActive() && !runtime.pet.atk && distance(state, runtime.pet) < 72 && footpath(state, runtime.pet);
}
function bondHeart(x, y) {
  const t = options.motion === false ? 0.45 : (2 - runtime.affection) % 1;
  const cx = Math.round(x + Math.sin(t * 6) * 3),
    cy = Math.round(y - t * 18);
  ctx.save();
  ctx.globalAlpha *= Math.min(1, Math.max(0, (1 - t) * 4));
  ctx.fillStyle = '#e74d7e';
  ctx.fillRect(cx - 7, cy, 6, 4);
  ctx.fillRect(cx + 1, cy, 6, 4);
  ctx.fillRect(cx - 7, cy + 3, 14, 3);
  for (let i = 0; i < 3; i++) ctx.fillRect(cx - 5 + 2 * i, cy + 6 + 2 * i, 10 - 4 * i, 2);
  ctx.fillStyle = '#ffe3d5';
  ctx.fillRect(cx - 5, cy + 1, 3, 3);
  ctx.restore();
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
  const flock = runtime.pet && !petActive() ? [...runtime.sheep, runtime.pet] : runtime.sheep;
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
        if (!a2.atk && (a2 !== runtime.pet || !collides(a2.x + ux * push, a2.y + uy * push, PLAYER_BOX))) {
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
  if (!pet || pet.atk || e.dead || !footpath(pet, e) || !ready(e)) return;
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
    if (p >= 0.64 && !a.hitDone && distance(pet, a.target) < a.target.r + 38 && clearLine(pet, a.target)) {
      a.hitDone = true;
      a.contact = a.dur - a.t;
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
    const [fx, fy] = heading();
    const clue = echoes[state.area];
    const greeting = heroAction() === 'bond';
    const sniff =
      !greeting &&
      clue &&
      !state.secrets[state.area] &&
      Math.hypot(clue[0] - state.x, clue[1] - state.y) < 175;
    const side = pet.x < state.x ? -1 : 1;
    const space = runtime.running ? 1.22 : 1;
    const tx = sniff ? clue[0] : greeting ? state.x + side * 44 : state.x - (fx * 44 + fy * 53) * space;
    const ty = sniff ? clue[1] : greeting ? state.y + 3 : state.y + (-fy * 52 + fx * 43) * space + 20;
    followTrail(pet, tx, ty, dt, greeting ? 205 : 158);
    pet.mode = pet.moving ? 'walk' : 'idle';
    pet.sniff = !!sniff;
    pet.run = pet.moving && distance(pet, state) > 158;
    if (pet.sniff && !pet.moving) pet.dir = 'down';
    else if (!pet.moving && !runtime.moving) pet.dir = side < 0 ? 'right' : 'left';
    // e DEFENDE a Lari: inimigo pertinho dela leva investida sozinho
    if (pet.atkCd <= 0)
      for (const e of runtime.enemies) {
        if (Math.hypot(e.x - pet.x, e.y - pet.y) < 82) {
          startPetAtk(e);
          break;
        }
      }
  } else {
    const cx = (pen.x0 + pen.x1) / 2,
      cy = pen.y0 + 20;
    const inside =
      pet.x >= pen.x0 - 14 && pet.x <= pen.x1 + 14 && pet.y >= pen.y0 - 16 && pet.y <= pen.y0 + 42;
    pet.sniff = false;
    pet.run = false;
    if (!inside) {
      followTrail(pet, cx, cy, dt, 155);
      pet.mode = pet.moving ? 'walk' : 'idle';
      pet.t = 0.7;
      pet.tx = cx;
      pet.ty = cy;
      return;
    }
    pet.t -= dt;
    if (pet.mode === 'idle') {
      if (pet.t <= 0) {
        pet.tx = inside ? pen.x0 + Math.random() * (pen.x1 - pen.x0) : cx;
        pet.ty = pen.y0 + Math.random() * 37;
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
  if (!s || (!petActive() && !areaDef().sheepPen) || sharingPose('lari')) return;
  const sx = s.x - runtime.camX,
    sy = s.y - runtime.camY;
  groundShadow(sx, sy - 1, 17, 5, 0.26); // sombrinha embaixo das patinhas da Mel
  const attack=s.atk;
  const motion=options.motion!==false;
  const fear=runtime.hurt>0&&petActive();
  const joy=runtime.ward>1.26&&petActive();
  let action,age,dir=s.dir;
  if(attack){
    action='attack';
    age=attack.dur-attack.t;
    dir=attack.dir;
  }else if(fear||joy){
    action=fear?'fear':'joy';
    age=fear?.24-runtime.hurt:1.6-runtime.ward;
    dir='down';
  }else if(s.mode==='walk'){
    action=s.run?'run':'walk';
    age=runtime.time+s.phase*.1;
  }else{
    action=s.sniff?'sniff':'idle';
    age=motion?runtime.time+s.phase*.1:0;
    if(s.sniff)dir='down';
  }
  const t=actorTrack305('mel',action,dir);
  let i=actorPhase305(t,age);
  if(attack){
    // Sem contato não pintar as estrelas de impacto. Um acerto tardio
    // precisa de um quadro de contato mesmo no último passo da investida.
    if(!attack.hitDone)i=age<.415?Math.min(1,i):3;
    else if(age-(attack.contact??.32)<.055)i=2;
  }
  let leap=0;
  if(motion){
    if(attack)leap=Math.sin(Math.min(1,age/.32)*Math.PI)*11;
    else if(action==='run')leap=Math.abs(Math.sin(age/t.duration*Math.PI*2))*4;
    else if(action==='joy')leap=Math.sin(age/t.duration*Math.PI)*8;
  }
  drawActor305(t,i,sx,sy-leap);
  if(petActive()){
    if(s.sniff)drawSprite(IMG.glowflower,sx,sy-64,17,21);
    else if(fear||joy)companionSign305(sx,sy-79,joy);
    ctx.fillStyle='#ffe9a8';
    ctx.font='bold 11px sans-serif';
    ctx.textAlign='center';
    ctx.fillText(ptBR.companions_mel,sx,sy-57-leap);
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
    const f = Math.floor(runtime.time * (s.run ? 11 : 7) + s.phase) % 4;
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
  if (!runtime.owl || sharingPose('lia')) return;
  const sx = runtime.owl.x - runtime.camX,
    sy = runtime.owl.y - runtime.camY;
  if (runtime.owlAtk) {
    // O centro da coruja coincide com o alvo no quadro de contato.
    const img=owlAtkSprite();
    drawSprite(img,sx,sy+41,112,112);
  } else if(runtime.owlMode==='fly'||runtime.landing){
    const bird=runtime.owl;
    const landing=runtime.landing>0;
    const lift=bird.takeoff>0;
    const drift=runtime.time%4.8;
    const glide=!runtime.moving&&!bird.scouting&&drift>4.1;
    const action=landing?'landing':lift?'takeoff':glide?'glide':'fly';
    const carrier=state.activeChar!=='lia'?runtime.mate:state;
    const dir=landing?carrier?.dir||'down':bird.dir||state.dir||'down';
    const t=actorTrack305('owl',action,dir);
    const age=landing?.28-runtime.landing:lift?.22-bird.takeoff:drift-4.1;
    const i=action==='fly'?Math.floor(bird.wing||0)%4:actorPhase305(t,age);
    const rising=lift&&options.motion!==false?Math.sin(Math.PI*age/.22)*8:0;
    const onHead=landing&&i===3||lift&&i===0;
    drawActor305(t,i,sx,onHead?sy-5:sy+6-rising);
    if(bird.scouting||runtime.hurt>0)companionSign305(sx,sy-58,bird.scouting);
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
// Caminho local com folga para os pés. Usa segmentos curtos também nos cantos de portões.
function footpath(from, to) {
  const n = Math.max(1, Math.ceil(distance(from, to) / 6));
  for (let i = 1; i <= n; i++)
    if (collides(from.x + ((to.x - from.x) * i) / n, from.y + ((to.y - from.y) * i) / n, PLAYER_BOX))
      return false;
  return true;
}
function trailRoute(actor, goal) {
  const open = [{ x: actor.x, y: actor.y, cost: 0, rank: 0 }],
    visited = new Set();
  const stride = 24;
  // Busca local limitada. A rota persiste entre quadros e só é refeita quando necessário.
  while (open.length && visited.size < 360) {
    let best = 0;
    for (let j = 1; j < open.length; j++) if (open[j].rank < open[best].rank) best = j;
    let p = open.splice(best, 1)[0];
    const id = Math.round(p.y) * 8192 + Math.round(p.x);
    if (visited.has(id)) continue;
    visited.add(id);
    if (p.parent && footpath(p, goal)) {
      const path = [goal];
      while (p.parent) {
        path.unshift(p);
        p = p.parent;
      }
      return path;
    }
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const x = p.x + dx * stride,
        y = p.y + dy * stride;
      if (visited.has(Math.round(y) * 8192 + Math.round(x))) continue;
      const q = { x, y, parent: p, cost: p.cost + stride };
      if (!footpath(p, q)) continue;
      q.rank = q.cost + distance(q, goal) * 1.3;
      open.push(q);
    }
  }
  return [];
}
function followTrail(actor, tx, ty, dt, speed) {
  const goal = { x: tx, y: ty };
  if (collides(tx, ty, PLAYER_BOX)) Object.assign(goal, safePoint(tx, ty));
  const d = distance(actor, goal);
  actor.moving = false;
  if (d < 11) return;
  let target = goal;
  if (!footpath(actor, goal)) {
    actor.reroute = (actor.reroute || 0) - dt;
    if (actor.reroute <= 0 || !actor.route) {
      actor.route = trailRoute(actor, goal);
      actor.reroute = 0.58;
    }
    while (actor.route.length && distance(actor, actor.route[0]) < 3) actor.route.shift();
    if (!actor.route.length) {
      const off =
        actor.x < runtime.camX - 80 ||
        actor.x > runtime.camX + VW + 80 ||
        actor.y < runtime.camY - 40 ||
        actor.y > runtime.camY + VH + 130;
      if (off && d > 550) Object.assign(actor, goal);
      return;
    }
    target = actor.route[0];
  } else actor.route = null;
  const dx = target.x - actor.x,
    dy = target.y - actor.y;
  const stride = Math.min(1, (dt * (d > 192 ? 318 : speed)) / Math.max(1, Math.hypot(dx, dy)));
  const prevX = actor.x,
    prevY = actor.y;
  moveEntity(actor, dx * stride, dy * stride, PLAYER_BOX);
  actor.moving = actor.x !== prevX || actor.y !== prevY;
  if (actor.moving)
    actor.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
  else actor.reroute = 0;
}
function updateParty(dt) {
  if (!state.lariMet || !runtime.mate) return;
  const m = runtime.mate;
  const [fx, fy] = heading();
  followTrail(m, state.x + (fx ? -86 * fx : 79), state.y - fy * 38 + 14, dt, 196);
  if (m.moving) {
    m.animT = (m.animT || 0) + dt;
    if (m.animT > (runtime.running ? 0.09 : 0.15)) {
      m.animT = 0;
      m.frame = (m.frame + 1) % 4;
    }
  }
}
function tickOwl(dt) {
  const owl = (runtime.owl ??= { x: state.x - 44, y: state.y - 36 });
  const { x, y } = owl;
  owl.takeoff=Math.max(0,(owl.takeoff||0)-dt);
  const vigorous = runtime.landing || owl.takeoff || runtime.running || owl.scouting;
  owl.wing = ((owl.wing || 0) + dt * (vigorous ? 12 : 8)) % 4;
  owl.scouting = false;
  if (runtime.owlAtk) {
    const a = runtime.owlAtk;
    // tickAttack já consumiu dt do mergulho. Capturamos o instante de contato
    // uma única vez e usamos o restante do movimento para a curva de retorno.
    a.contact ??= runtime.dive ? runtime.dive.left + dt : a.dur * 0.54;
    a.t = Math.max(0, a.t - dt);
    const age = a.dur - a.t;
    const p = Math.min(1, age / a.contact);
    const back = Math.max(0, (age - a.contact) / (a.dur - a.contact));
    const recovery = back * back * (3 - 2 * back);
    const carrier = state.activeChar !== 'lia' ? runtime.mate : state;
    const perched = runtime.owlMode === 'head';
    const bx = perched ? carrier.x : state.x + (state.dir === 'left' ? 54 : -54);
    const by = perched ? carrier.y - 92 : state.y - 45;
    const arc = options.motion === false ? 0 : Math.sin((back || p) * Math.PI) * 32;
    owl.x = a.fromX + (a.toX - a.fromX) * p + (bx - a.toX) * recovery;
    owl.y = a.fromY + (a.toY - a.fromY) * p + (by - a.toY) * recovery - arc;
    if (back > 0.1) a.dir = bx < a.toX ? 'left' : 'right';
    if (a.t === 0) {
      runtime.owlAtk = null;
      runtime.landing = 0;
    }
  } else if (runtime.owlMode === 'fly') {
    const clue = echoes[state.area],
      greeting = heroAction() === 'bond' && state.activeChar === 'lia',
      around =
        !greeting &&
        clue &&
        !state.secrets[state.area] &&
        Math.hypot(clue[0] - state.x, clue[1] - state.y) < 196;
    const gain = 1 - Math.exp(-dt * (runtime.running ? 7 : 6));
    const side = greeting ? (x < state.x ? -36 : 36) : state.dir === 'left' ? 54 : -54;
    const ox = around ? (state.x + clue[0]) / 2 : state.x + side;
    const bob = options.motion === false ? 0 : Math.sin(runtime.time * 3.6) * 6;
    const oy = (around ? (state.y + clue[1]) / 2 - 59 : state.y - (greeting ? 21 : 45)) + bob;
    owl.x += (ox - x) * gain;
    owl.y += (oy - y) * gain;
    owl.scouting = !!around;
  } else {
    const carrier = state.activeChar !== 'lia' ? runtime.mate : state;
    const gain = runtime.landing ? Math.min(1, dt / runtime.landing) : 1;
    owl.x += (carrier.x - x) * gain;
    owl.y += (carrier.y - 92 - y) * gain;
    runtime.landing = Math.max(0, (runtime.landing || 0) - dt);
  }
  const dx = owl.x - x,
    dy = owl.y - y;
  // A oscilação vertical de repouso não é uma troca de direção.
  if (Math.hypot(dx, dy) > dt * 38)
    owl.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
  else if (owl.scouting) owl.dir = 'down';
  else if (!runtime.moving) owl.dir = owl.x < state.x ? 'right' : 'left';
}
