'use strict';
function drawGround() {
  const a = areaDef();
  // chão com arte própria (a grama e as trilhas da vila): cobre o mundo
  // inteiro e dispensa o xadrez de grama e as florzinhas decorativas.
  if (a.groundImg && IMG[a.groundImg]) {
    ctx.drawImage(IMG[a.groundImg], -runtime.camX, -runtime.camY, a.w, a.h);
    return;
  }
  // O RIO VOLTA A CANTAR (expansão): com o Farol das Águas aceso, a
  // Rota do Rio Prateado clareia — o chão e a água mudam de verdade.
  surface(a.tile ?? 0, 0, 0, a.w, a.h);
  for (const p of a.patches || []) drawPathTile(a, p);
}
function drawObstacle(o) {
  const sx = o.x - runtime.camX,
    sy = o.y - runtime.camY;
  if (sx < -120 || sy < -120 || sx > VW + 120 || sy > VH + 120) return;
  groundShadow(sx + o.w / 2 + 3, sy + o.h - 2, Math.max(12, o.w * 0.55), 6, 0.16); // sombra no chão (floresta/templo)
  if (state.area === 'temple') {
    ctx.fillStyle = '#8a8f9c';
    ctx.fillRect(sx, sy, o.w, o.h);
    ctx.fillStyle = '#5b5f6b';
    ctx.fillRect(sx, sy, o.w, 10);
  } else if (o.w === 180) {
    // lagoa
    ctx.fillStyle = '#3a7bd5';
    ctx.fillRect(sx, sy, o.w, o.h);
    ctx.fillStyle = '#7ab8ff';
    ctx.fillRect(sx + 10, sy + 10, o.w - 20, 12);
  } else if (o.w > 200 && o.h <= 70) {
    // tronco caído (floresta): cilindro de madeira, não casa
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(sx, sy + 12, o.w, o.h - 16);
    ctx.fillStyle = '#96683c';
    ctx.fillRect(sx, sy + 12, o.w, 9);
    ctx.fillStyle = '#5d3d22';
    ctx.fillRect(sx, sy + o.h - 8, o.w, 4);
    ctx.fillStyle = '#c9a06a';
    ctx.beginPath();
    ctx.arc(sx + 15, sy + o.h / 2, 12, 0, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(sx + o.w - 15, sy + o.h / 2, 12, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#96683c';
    ctx.beginPath();
    ctx.arc(sx + 15, sy + o.h / 2, 6, 0, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(sx + o.w - 15, sy + o.h / 2, 6, 0, 7);
    ctx.fill();
  } else if (o.w > 200) {
    // casa
    ctx.fillStyle = '#8a5a3a';
    ctx.fillRect(sx, sy, o.w, o.h);
    ctx.fillStyle = '#c96a4a';
    ctx.fillRect(sx - 8, sy - 24, o.w + 16, 30);
    ctx.fillStyle = '#ffd23a';
    ctx.fillRect(sx + 20, sy + 30, 34, 34);
    ctx.fillRect(sx + o.w - 54, sy + 30, 34, 34);
  } else {
    // árvore
    ctx.fillStyle = '#6b4a2a';
    ctx.fillRect(sx + 26, sy + 40, 18, 30);
    ctx.fillStyle = state.area === 'forest' ? '#1e4d24' : '#3a7a3a';
    ctx.beginPath();
    ctx.arc(sx + 35, sy + 28, 32, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#5da85d';
    ctx.beginPath();
    ctx.arc(sx + 22, sy + 18, 16, 0, 7);
    ctx.fill();
  }
}
/* Arco de espada desenhado no canvas — só aparece se o sprite de ataque
   novo não tiver carregado (reserva). */
function drawSlashFallback(px, py) {
  const arc = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[state.dir];
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(px + arc[0] * 30, py - 40 + arc[1] * 30, 34, 0, 7);
  ctx.stroke();
  ctx.fillStyle = '#ffd23a';
  ctx.font = '20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('⚔️', px + arc[0] * 44, py - 30 + arc[1] * 44);
}
function drawSprite(img, x, y, w, h, flip) {
  if (!img) return;
  x = Math.round(x);
  y = Math.round(y);
  w = Math.round(w);
  h = Math.round(h);
  ctx.save();
  if (flip) {
    ctx.translate(x, y);
    ctx.scale(-1, 1);
    ctx.drawImage(img, -Math.floor(w / 2), -h, w, h);
  } else ctx.drawImage(img, x - Math.floor(w / 2), y - h, w, h);
  ctx.restore();
}
/* SOMBRAS (pedido da criadora): sombra de pixel no chão, embaixo dos pés
   de TODAS as personagens e NPCs e na base das casas, construções e
   peças do mapa — uma elipse escura suave, levemente deslocada, que
   ancora cada sprite no chão. (Os slimes já tinham a sombrinha deles em
   drawEnemy; agora todo o resto ganhou também.) */
function groundShadow(x, y, rx, ry, a) {
  ctx.fillStyle = `rgba(16,30,14,${a || 0.28})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, 7);
  ctx.fill();
}
/* Mapa desenhado (vila): arte enviada pela criadora + animações por cima —
   cachoeira correndo, brilho na lagoa, fumaça nas chaminés, lampiões
   pulsando e pólen mágico flutuando sobre a vila. */
function drawMapImage(a) {
  ctx.drawImage(IMG[a.map], -runtime.camX, -runtime.camY, a.w, a.h);
  const t = runtime.time,
    cx = runtime.camX,
    cy = runtime.camY;
  if (a.pond) {
    const px = a.pond.x - cx,
      py = a.pond.y - cy;
    ctx.save();
    ctx.beginPath();
    ctx.rect(px, py, a.pond.w, a.pond.h);
    ctx.clip();
    // reflexos deslizando na superfície da lagoa
    ctx.fillStyle = 'rgba(170,225,255,0.20)';
    for (let i = 0; i < 7; i++) {
      const yy = py + 26 + ((t * 34 + i * 47) % (a.pond.h - 36));
      ctx.fillRect(px + 14 + ((i * 71) % (a.pond.w - 130)), yy, 66, 4);
    }
    // cachoeira: faixas de água descendo sem parar
    ctx.fillStyle = 'rgba(235,250,255,0.55)';
    const fx = px + a.pond.w * 0.67; // faixa da cachoeira desenhada no mapa
    for (let i = 0; i < 4; i++) {
      const yy = py + ((t * 140 + i * 32) % 124);
      ctx.fillRect(fx, yy, 30, 17);
    }
    ctx.restore();
  }
  // fumaça subindo das chaminés
  for (const s of a.smoke || []) {
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.32 + i / 3 + (s[0] % 7) * 0.05) % 1;
      ctx.fillStyle = `rgba(246,246,246,${0.5 * (1 - ph)})`;
      ctx.beginPath();
      ctx.arc(s[0] - cx + Math.sin(ph * 5 + s[0]) * 9 * ph, s[1] - cy - ph * 58, 5 + ph * 12, 0, 7);
      ctx.fill();
    }
  }
  // lampiões com brilho quente pulsante
  for (const l of a.lamps || []) {
    const pulse = 0.5 + 0.28 * Math.sin(t * 2.4 + l[0]);
    const g = ctx.createRadialGradient(l[0] - cx, l[1] - cy, 2, l[0] - cx, l[1] - cy, 32);
    g.addColorStop(0, `rgba(255,206,92,${pulse})`);
    g.addColorStop(1, 'rgba(255,206,92,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(l[0] - cx, l[1] - cy, 32, 0, 7);
    ctx.fill();
  }
  // pólen mágico dourado flutuando pela vila
  ctx.fillStyle = 'rgba(255,240,170,0.85)';
  for (let i = 0; i < 26; i++) {
    const wx = (i * 389 + t * 13 * (1 + (i % 3))) % a.w,
      wy = (i * 271 + Math.sin(t * 0.9 + i) * 12) % a.h;
    const sx2 = wx - cx,
      sy2 = wy - cy;
    if (sx2 > -8 && sx2 < VW + 8 && sy2 > -8 && sy2 < VH + 8) ctx.fillRect(sx2, sy2, 3, 3);
  }
}
/* PROFUNDIDADE (pedido da criadora): o que está NA FRENTE da Lia tem que
   aparecer na frente dela. Na vila o cenário é uma arte só, então, quando os
   pés da Lia estão ATRÁS da base de um objeto (poste, árvore, casa, poço),
   redesenhamos aquele pedaço do mapa POR CIMA dela. Nas áreas desenhadas
   (floresta/templo), os obstáculos com base abaixo dos pés dela são
   desenhados depois dela, no render. */
function drawForeground(a) {
  const img = IMG[a.map];
  if (!img) return;
  const kx = img.width / a.w,
    ky = img.height / a.h;
  const paint = (f, clipFn) => {
    if (state.y >= f.base) return; // Lia na frente do objeto: nada a cobrir
    const dx = f.x - runtime.camX,
      dy = f.y - runtime.camY;
    if (dx + f.w < 0 || dy + f.h < 0 || dx > VW || dy > VH) return;
    ctx.save();
    if (clipFn) clipFn(dx, dy, f);
    ctx.drawImage(img, f.x * kx, f.y * ky, f.w * kx, f.h * ky, dx, dy, f.w, f.h);
    ctx.restore();
  };
  for (const o of a.obstacles) {
    // só objetos marcados com fg entram na profundidade; cercas, bancos,
    // canteiros e a lagoa ficam sempre ao fundo. Objetos com sprite próprio
    // do lote 1 (noPaint) não são repintados: o sprite deles cuida disso.
    if (o.noPaint) continue;
    if (o.fg === 'house') {
      // casas, moinho e celeiro por cima quando a Lia passa atrás
      paint({ x: o.x - 14, y: o.y - 44, w: o.w + 28, h: o.h + 44, base: o.y + o.h });
    } else if (o.fg === 'tall') {
      // poço e placa: estrutura alta e estreita
      paint({ x: o.x - 6, y: o.y - 34, w: o.w + 12, h: o.h + 34, base: o.y + o.h });
    } else if (o.fg === 'tree') {
      // árvore: a colisão é só o tronco, a copa é desenhada por cima
      const cw = o.cw || 150,
        cx = o.x + o.w / 2,
        base = o.y + o.h,
        hh = cw + 26;
      paint({ x: cx - cw / 2 - 8, y: base - hh, w: cw + 16, h: hh, base: base - 2 }, (dx, dy, f) => {
        ctx.beginPath();
        ctx.ellipse(dx + f.w / 2, dy + hh * 0.44, f.w / 2, hh * 0.44, 0, 0, 7);
        ctx.rect(dx + f.w / 2 - 11, dy + hh * 0.38, 22, f.h - hh * 0.38);
        ctx.clip();
      });
    }
  }
  // postes da praça e lampiões das ruas: o poste fica na frente da Lia
  for (const l of a.lamps || []) {
    paint({ x: l[0] - 14, y: l[1] - 10, w: 28, h: 58, base: l[1] + 46 });
  }
}
/* PEÇAS DO MAPA (lotes 1, 2 e o banco da criadora): a vila é só grama +
   estes sprites, cada um com a sua base no chão. As peças entram na FILA
   ÚNICA de profundidade do render() (ordenada pela base), junto com os
   NPCs e a Lia. Peças com flat ficam sempre ao fundo: a Lia pisa nelas. */
function obscuresGuardian(p, boss) {
  return boss?.type === 'bossanc' && p.img?.startsWith('t5-colpair') &&
    boss.y < p.base && boss.y > p.y - boss.r && boss.x > p.x - 54 && boss.x < p.x + p.w + 54;
}
function drawOneProp(p) {
  // PEÇAS ANIMADAS (folhas novas da criadora): moinho girando, cachoeira
  // caindo, chaminé soltando fumaça, lanterna acesa e as árvores
  // balançando — o quadro vem do relógio do jogo, na velocidade de cada
  // peça (p.fps), e p.img fica como reserva do primeiro quadro.
  let img = null;
  if (p.anim) img = IMG[p.anim[weatherFrame(p)]];
  img = img || IMG[p.img];
  if (!img) return;
  const sx = p.x - runtime.camX,
    sy = p.y - runtime.camY;
  if (sx + p.w < 0 || sy + p.h < 0 || sx > VW || sy > VH) return;
  if (windBloom(p,img,sx,sy)) return;
  if (p.rot) {
    // peça girada em torno do centro (o trecho diagonal do rio dos Campos)
    ctx.save();
    ctx.translate(sx + p.w / 2, sy + p.h / 2);
    ctx.rotate(p.rot);
    ctx.drawImage(img, -p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
    return;
  }
  const overBoss = obscuresGuardian(p, runtime.boss);
  const overHero = p.h > 122 && state.y < p.base - 25 && state.y > p.y - 12 &&
    Math.abs(p.x + p.w / 2 - state.x) < p.w * 0.47;
  if (overBoss || overHero) {
    ctx.save();
    ctx.globalAlpha = overBoss ? 0.19 : 0.42;
    ctx.drawImage(img, sx, sy, p.w, p.h);
    ctx.restore();
  } else ctx.drawImage(img, sx, sy, p.w, p.h);
}
function drawFlatProps() {
  const a = areaDef();
  for (const p of a.props || []) if (p.flat) drawOneProp(p);
}
/* CERCADO EM DUAS CAMADAS (correção da criadora): desenha SÓ uma faixa
   horizontal da peça do cercado — a faixa de trás (back=true, a cerca do
   norte e o alto dos postes laterais) entra na fila com a chave
   p.penBack, atrás de quem está dentro do cercado; a faixa da frente
   (a cerca do sul e o portão) entra com a chave p.base, na frente de
   todo mundo que está dentro. Assim nenhuma parte do cercado cobre uma
   ovelhinha que está ATRÁS da cerca do sul — e a cerca do sul continua
   cobrindo quem passa atrás dela, como tem que ser. */
function drawOnePropPart(p, back) {
  let img = null;
  if (p.anim) img = IMG[p.anim[weatherFrame(p)]];
  img = img || IMG[p.img];
  if (!img) return;
  const sx = p.x - runtime.camX,
    sy = p.y - runtime.camY;
  if (sx + p.w < 0 || sy + p.h < 0 || sx > VW || sy > VH) return;
  const split = p.penSplit || Math.floor(p.h / 2);
  ctx.save();
  ctx.beginPath();
  if (back) ctx.rect(sx - 2, sy - 2, p.w + 4, split + 2);
  else ctx.rect(sx - 2, sy + split - 1, p.w + 4, p.h - split + 3);
  ctx.clip();
  ctx.drawImage(img, sx, sy, p.w, p.h);
  ctx.restore();
}
function drawNPC(n) {
  const sx = n.x - runtime.camX,
    sy = n.y - runtime.camY;
  groundShadow(sx, sy - 2, 20, 6, 0.3); // sombra embaixo dos pés do NPC
  const f = n.walk ? Math.floor(runtime.time * 7) % 4 : 0;
  const talking = runtime.dialogue?.[runtime.dlgIdx]?.name === n.name;
  if(talking){
    const dx=state.x-n.x,dy=state.y-n.y;
    n.dir = Math.abs(dx)>Math.abs(dy) ? (dx<0?'left':'right') : (dy<0?'up':'down');
  }
  const near = talking || distance(n, state) < 112,
    left = n.dir === 'left';
  let img;
  if (n.face == null)
    img =
      IMG[n.img + '-walk-' + (n.walk || near ? n.dir : 'down') + '-' + f] ||
      IMG[n.img + '-walk-down-' + f] ||
      IMG[n.img];
  else if (n.face >= 36) img = IMG['tide' + (4 * (n.face - 36) + (n.walk ? [0, 1, 0, 2][f] : near ? 3 : 0))];
  else if (talking || (near && Math.floor(runtime.time * 2+n.face) % 5 < 3)) img = IMG['greet' + n.face];
  else if (n.walk && n.face < 6 && f % 2) img = IMG['cast' + n.face];
  else img = IMG['folk' + n.face];
  if (!img) return;
  const h = n.id === 'filhote' ? 52 : 92;
  const nod=options.motion && !n.walk ? Math.round(Math.sin(n.x+runtime.time*(talking?7:2.5))*(talking?2:1)):0;
  if(talking) {
    ctx.fillStyle='#ffe788';
    for(let j=0;j<3;j++)ctx.fillRect(Math.round(sx+23+j*5),Math.round(sy-h+5+Math.sin(j+runtime.time*9)*2),3,3);
  }
  if (n.walk && n.face >= 6 && n.face < 36) stepped(img, sx, sy, h, Math.sin(runtime.time * 11), left);
  else
    drawSprite(
      img,
      sx,
      sy - (n.walk ? (f % 2) * 2 : nod),
      (h * img.width) / img.height,
      h,
      n.walk && n.face != null && left,
    );
  if(n.busy && !near){
    const icon={forge:'icons1',brew:'icons57',notes:'land3',garden:'glowflower',rest:'icons50'}[n.busy];
    const phase=Math.sin(runtime.time*(n.busy==='forge'?8:3));
    if(n.busy==='rest'){
      if(phase>.1)label('z Z',sx+25,sy-60-phase*8);
    }else drawSprite(IMG[icon],sx+25,sy-15+phase*5,31,31);
  }
  label(
    (n.job != null
      ? state.contracts[n.job] === 'feita'
        ? '✓ '
        : state.contracts[n.job]
          ? '? '
          : '! '
      : '') + n.name,
    sx,
    sy - h - 5,
  );
}
function drawMate() {
  const m = runtime.mate;
  if (!m || !state.lariMet) return;
  const x = m.x - runtime.camX,
    y = m.y - runtime.camY;
  const hero = state.activeChar === 'lia' ? 'lari' : 'lia';
  groundShadow(x, y - 2, 19, 6, 0.3);
  heroLocomotion(
    hero,
    x,
    y,
    m.dir,
    m.moving,
    runtime.running && runtime.moving,
    hero === 'lia' ? m.frame * 2 : m.frame,
  );
  ctx.fillStyle = '#ffd9ec';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    hero === 'lia' ? 'Lia' : 'Lari',
    x,
    y - (hero === 'lia' && runtime.owlMode === 'head' ? 136 : 108),
  );
}
function drawLia(x, y) {
  groundShadow(x, y - 2, 21, 6, 0.3);
  if (actionPose(x, y)) return;
  heroLocomotion(
    state.activeChar,
    x,
    y,
    state.dir,
    runtime.moving,
    runtime.running,
    state.activeChar === 'lia' ? runtime.anim8 : animFrame,
  );
}
/* Âncora vertical compartilhada pela sombra e a ordenação. */
function enemyBaseY(e) {
  return e.y + e.r * 0.9;
}

/* INIMIGOS DO TEMPLO (sprites criados em pixel art para esta
   atualização): cada um com identidade e pose própria — o Guardião de
   Pedra levanta o braço no golpe, o Espírito Rúnico brilha ao disparar,
   a Aranha das Ruínas mexe as pernas andando e o Guardião Ancestral
   mostra as poses de golpe, de raízes e de dano.
   CORREÇÃO: os três inimigos que se movem direcionalmente ganharam os
   conjuntos de 8 RUMOS (o mesmo padrão do Tronco Vivo): andando,
   alternam os quadros de passo da fileira do rumo (0, 1, 4, 1); parados,
   respiram entre os quadros 0 e 4; atacando, tocam a fileira inteira
   daquele rumo — o Guardião ergue o braço no quadro 2 e DESCE o golpe
   no quadro 3 (é quando a onda de impacto chega), a Aranha se encolhe
   no 2 e AVANÇA no 3, e o Espírito carrega a esfera no 2 e a solta no
   3, sempre virados para onde estão mirando (e.dir8, atualizado no
   update mirando a Lia). Se algum quadro direcional faltar, o sprite
   antigo de uma direção entra como reserva. E o CHEFE ganhou a fileira
   de DERROTA: ao cair, ele fica no chão desmoronando pelos 5 quadros
   de bossanc-dead antes de sumir — a tela de vitória espera a queda
   terminar (runtime.victoryT, em damageEnemy/update). */
function templeSprite(e) {
  if (e.type === 'bossanc') {
    if (e.dead) {
      // DERROTA DO CHEFE: cambaleia, racha, ajoelha e desmorona em entulho
      const i = Math.min(4, Math.floor(((BOSSANC_DEAD_DUR - (e.deadT || 0)) / BOSSANC_DEAD_DUR) * 5));
      return IMG['ancient' + (4 + Math.max(0, i))] || IMG['bossanc-dead-' + i] || IMG['bossanc-hurt'] || null;
    }
    // A preparação sobe o punho. Só na resolução do golpe há contato com o piso.
    const pose = e.hurtT > 0 ? 4 : e.rootT > 0 ? 3 : e.atkT > 0 ? 2 : e.mode === 'preparo' ? 1 : 0;
    return (
      IMG['ancient' + pose] ||
      IMG[
        e.hurtT > 0
          ? 'bossanc-hurt'
          : (e.rootT || 0) > 0
            ? 'bossanc-roots'
            : e.atkT > 0
              ? 'bossanc-atk'
              : 'bossanc-idle'
      ] || null
    );
  }
  if (e.type === 'guardian' || e.type === 'spider' || e.type === 'spirit') {
    const pre = e.type + '-dir-' + (e.dir8 || 's') + '-';
    if (e.atkT > 0) {
      // ATAQUE: a fileira inteira do rumo, do começo ao fim
      const dur = e.type === 'spider' ? 0.4 : e.atkDur || 0.55;
      const i = Math.min(4, Math.floor(((dur - e.atkT) / dur) * 5));
      return IMG[pre + i] || IMG[e.type + '-idle'] || null;
    }
    if (e.type === 'spirit' && (e.shootT || 9) < 0.55)
      // a esfera CARREGA (quadro 2) e SOLTA (quadro 3), na direção do disparo
      return IMG[pre + (e.shootT < 0.24 ? 3 : 2)] || IMG['spirit-shoot'] || null;
    if (e.moving) {
      // ANDANDO: os quadros de passo da fileira do rumo
      const seq = [0, 1, 4, 1];
      const i = seq[Math.floor(runtime.time * (e.type === 'spider' ? 11 : 7) + (e.phase || 0)) % 4];
      return IMG[pre + i] || IMG[e.type + '-idle'] || null;
    }
    const i = [0, 4][Math.floor(runtime.time * 2 + (e.phase || 0)) % 2]; // parado: respira entre a postura e o passo
    return IMG[pre + i] || IMG[e.type + '-idle'] || null;
  }
  return null;
}
function drawEnemy(e) {
  const sx = e.x - runtime.camX,
    sy = e.y - runtime.camY;
  const spr = slimeSprite(e) || creatureSprite(e) || templeSprite(e);
  ctx.save();
  if (options.flashes && e.hitT > 0) ctx.globalAlpha = 0.65;
  const special = patterns[e.type];
  const flipAim = e.mode === 'preparo' || e.mode === 'golpe' ? Math.cos(e.aim) > 0 : state.x > e.x;
  if (special && !e.dead && (e.phaseFlash > 0 || runtime.bossIntro === e)) {
    const progress = e.phaseFlash > 0 ? 1 - e.phaseFlash / 0.7 : 1 - e.wait / 1.25;
    const sigil = IMG['icons' + (major.includes(e.type) ? major.indexOf(e.type) + 40 : 49)];
    ctx.save();
    ctx.globalAlpha = options.flashes ? 0.92 : 0.6;
    for (let i = 0; i < 4; i++) {
      const t = i * Math.PI * 0.5 + progress * 1.6;
      const r = 60 + Math.round(40 * Math.sin(progress * Math.PI));
      drawSprite(sigil, sx + Math.cos(t) * r, sy - 45 + Math.sin(t) * r * 0.64, 28, 28);
    }
    ctx.restore();
  }
  let barY;
  if (spr) {
    // SLIMES COM SPRITE (folhas da criadora): sombrinha no chão e o corpo
    // apoiado pela base — parado, andando ou atacando conforme o estado.
    // O Rei Slime Roxo usa o sprite do slime roxo em tamanho gigante.
    const h =
        e.type === 'boss'
          ? 108
          : e.type === 'bossanc'
            ? 186
            : e.type === 'guardian'
              ? 94
              : e.type === 'spirit'
                ? 76
                : e.type === 'spider'
                  ? 54
                  : e.dead && e.type === 'trunk'
                    ? 148
                    : e.type === 'trunk'
                      ? e._dirSpr
                        ? 126
                        : 106
                      : e.type === 'boar'
                        ? 78
                        : e.type === 'slimeRoxo'
                          ? 62
                          : 56,
      w = (h * spr.width) / spr.height;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(sx, sy + e.r * 0.8, e.r * 1.05, 6, 0, 0, 7);
    ctx.fill();
    // o JAVALI é arte de lado: quem decide o espelho é o
    // creatureSprite (e._cflip), porque cada fileira da folha nasce
    // olhando para um lado — andar/investida para a direita, parado e
    // derrotado para a esquerda
    const flipE = e.type === 'boar' ? !!e._cflip : false;
    const fall = e.dead && !CREATURE_SETS[e.type] && !special;
    if (fall) ctx.globalAlpha = Math.min(1, e.deadT * 2);
    drawSprite(spr, sx, sy + e.r * 0.9 - (e.hopHeight || 0), w, fall ? h * Math.min(1, 0.25 + e.deadT) : h, flipE);
    barY = sy + e.r * 0.9 - h - 10;
  } else {
    const img = battlePose(e);
    let h = patterns[e.type] ? (major.includes(e.type) ? 178 : 136) : Math.max(68, e.r * 3);
    const t = runtime.time + e.phase,
      bob = e.moving ? Math.abs(Math.sin(t * 10)) * 9 : Math.sin(t * 3) * 2;
    if (e.dead) ctx.globalAlpha = Math.max(0, Math.min(1, e.deadT * 1.6));
    if (options.flashes && e.mode === 'preparo') ctx.filter = 'brightness(1.38)';
    if (e.mode === 'alerta') h *= 1 + 0.12 * Math.sin(e.wait * 6);
    groundShadow(sx, sy + e.r * 0.85, e.r * 1.22, 8, 0.34);
    ctx.translate(sx, sy + e.r * 0.9);
    const flip = flipAim;
    if (e.dead) {
      const fade = Math.max(0, e.deadT - 0.86);
      drawSprite(img, 0, -Math.round(14 * Math.sin(9 * fade)), h, h, flip);
    } else if (e.hitT > 0 || e.stun > 0) {
      const push = Math.round(Math.min(1, e.hitT / 0.15) * 9) * (flip ? -1 : 1);
      drawSprite(img, push, Math.round(2 * Math.sin(t * 28)), h, h, flip);
    } else if (e.mode === 'golpe' || e.mode === 'preparo') {
      const thrust = e.mode === 'golpe' ? 12 : -4;
      drawSprite(img, flip ? thrust : -thrust, thrust > 0 ? -4 : 3, h, h, flip);
    } else if (
      e.moving &&
      !['voo'].includes(e.style) &&
      !['moth', 'lumefish', 'misteel', 'stormcrow', 'ray', 'griffinboss'].includes(e.type) &&
      e.type !== 'bordador'
    ) {
      stepped(img, 0, -bob * 0.3, h, Math.sin(t * 10), flip);
    } else if (e.mode === 'recuperação' && e.wait > 0) {
      const bend = Math.round(8 * Math.min(1, e.wait * 3));
      drawSprite(img, 0, bend, h, h, flip);
    } else if (e.moving && ['lumefish', 'misteel', 'ray'].includes(e.type)) {
      // Nado em onda. Os cortes seguem a coluna da cabeça até a cauda.
      ctx.save();
      if (flip) ctx.scale(-1, 1);
      for (let i = 0; i < 8; i++) {
        const x = Math.round((h * i) / 8),
          w = Math.round((h * (i + 1)) / 8) - x;
        ctx.drawImage(
          img,
          (img.width * i) / 8,
          0,
          img.width / 8,
          img.height,
          x - Math.round(h / 2),
          -h + Math.round(Math.sin(t * 12 - i * 0.6) * 4),
          w,
          h,
        );
      }
      ctx.restore();
    } else drawSprite(img, 0, -bob, h, h, flip);
    barY = sy + e.r * 0.9 - h - 9;
  }
  ctx.restore();
  if (e.dead) return; // corpo derrotado no chão não tem barra de HP
  if (e.mode === 'preparo' && e.type === 'bossanc') {
    label('! ' + e.kind, sx, Math.max(18, barY - 12));
  } else if (runtime.bossIntro === e) {
    const affinity = ENEMY_DEFS[e.type].weak === 'lia' ? 'Aço' : 'Ouro';
    label(affinity + ' • E para pular', Math.min(VW - 75, Math.max(75, sx)), Math.max(76, barY - 14));
  } else if (e.hitT > 0 && e.label) label(e.label, sx, barY - 13);
  else if (special && e.mode === 'recuperação' && e.wait > 0)
    label('Guarda aberta', sx, barY - 12, '#9bf9c7');
  else if (e.mode === 'alerta') label(e.phaseFlash > 0 ? 'Fase ' + e.phaseNo : '!', sx, barY - 12);
  const bw = e.type === 'boss' || e.type === 'bossanc' ? 110 : 44; // barra de HP do chefe é maior, como ele
  ctx.fillStyle = '#111';
  ctx.fillRect(sx - bw / 2, barY, bw, 6);
  ctx.fillStyle = '#e5484d';
  ctx.fillRect(sx - bw / 2, barY, bw * Math.max(0, e.hp / e.maxHp), 6);
  if (e.stun > 0) drawStunned(sx, barY);
}
/* DÉCOR DAS REGIÕES NOVAS (expansão): o que os mapas 6–19 desenham no
   canvas por baixo das peças — águas com brilho em movimento (escuras
   e paradas na Rota enquanto o Farol das Águas dorme; vivas depois),
   paredes de pedra das dungeons, o abismo e o convés da Ponte dos
   Ventos, os penhascos das Montanhas e a névoa/vagalumes do Vale. */
function drawAreaDecor(a) {
  const t = runtime.time,
    cx = runtime.camX,
    cy = runtime.camY;
  const darkWater = state.area === 'rota' && !(state.beacons && state.beacons.water);
  for (const w of a.waters || []) {
    const sx = w.x - cx,
      sy = w.y - cy;
    if (sx + w.w < 0 || sy + w.h < 0 || sx > VW || sy > VH) continue;
    surface(darkWater || state.area === 'pantano' || state.area === 'cinzas' ? 5 : 4, w.x, w.y, w.w, w.h);
    tideSurface(w,sx,sy,t);
    if (a.expedition) riverBank(a, w, sx, sy);
    ctx.fillStyle = darkWater ? 'rgba(140,170,190,0.18)' : 'rgba(190,230,255,0.35)';
    const n = Math.max(2, Math.floor(w.w / 90));
    for (let i = 0; i < n; i++) {
      const yy = sy + 8 + ((i * 53) % Math.max(20, w.h - 16));
      const xx = sx + ((i * 97 + (darkWater ? t * 6 : t * 26)) % Math.max(30, w.w - 50));
      ctx.fillRect(xx, yy, 42, 3);
    }
  }
  for (const w of a.walls || []) {
    const sx = w.x - cx,
      sy = w.y - cy;
    if (sx + w.w < 0 || sy + w.h < 0 || sx > VW || sy > VH) continue;
    surface(11, w.x, w.y, w.w, w.h);
    ctx.fillStyle = '#5d5468';
    ctx.fillRect(sx, sy, w.w, 8);
    ctx.fillStyle = '#3a3442';
    for (let x = sx + 14; x < sx + w.w - 10; x += 44) ctx.fillRect(x, sy + w.h - 12, 26, 5);
  }
  if (a.chasm) {
    // Ponte dos Ventos: abismo dos dois lados do convés + tábuas e cordas
    ctx.fillStyle = '#2c3242';
    ctx.fillRect(0, 300 - cy, VW, Math.max(0, Math.min(VH, 780 - cy) - (300 - cy)));
    ctx.fillStyle = '#39415a';
    ctx.fillRect(0, 0, VW, Math.max(0, 300 - cy));
    ctx.fillStyle = '#39415a';
    ctx.fillRect(0, 780 - cy, VW, Math.max(0, VH - (780 - cy)));
    ctx.fillStyle = '#8a6f4d';
    ctx.fillRect(0, 428 - cy, VW, 224);
    ctx.fillStyle = '#755c3e';
    for (let x = -(cx % 64); x < VW; x += 64) ctx.fillRect(x, 428 - cy, 4, 224);
    ctx.fillStyle = '#5d4a30';
    ctx.fillRect(0, 424 - cy, VW, 6);
    ctx.fillRect(0, 646 - cy, VW, 6);
    const sway = Math.sin(t * 1.7) * 3;
    ctx.strokeStyle = 'rgba(60,45,28,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 418 - cy + sway);
    ctx.lineTo(VW, 418 - cy - sway);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 656 - cy - sway);
    ctx.lineTo(VW, 656 - cy + sway);
    ctx.stroke();
    const gust = t % 7 < 2.6;
    ctx.fillStyle = gust ? '#e5484d' : '#ffd23a';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      gust ? '💨 RAJADA! O vento empurra para trás…' : '🍃 Calmaria — hora de atravessar!',
      VW / 2,
      36,
    );
  }
  if (state.area === 'montanhas') {
    // faixas de penhasco (as colisões longas) ganham pedra e neve
    for (const o of a.obstacles) {
      if (o.w < 400) continue;
      const sx = o.x - cx,
        sy = o.y - cy;
      ctx.fillStyle = '#59687c';
      ctx.fillRect(sx, sy, o.w, o.h);
      ctx.fillStyle = '#e8eef4';
      ctx.fillRect(sx, sy, o.w, 7);
      ctx.fillStyle = '#46536a';
      for (let x = sx + 20; x < sx + o.w - 16; x += 90) ctx.fillRect(x, sy + o.h - 9, 44, 5);
    }
    ctx.fillStyle = 'rgba(240,246,252,0.5)'; // nuvens passando perto do jogador
    for (let i = 0; i < 5; i++) {
      const wx = ((i * 613 + t * 22) % (a.w + 300)) - 150,
        wy = (i * 389) % a.h;
      const sx = wx - cx,
        sy = wy - cy;
      if (sx > -160 && sx < VW + 160 && sy > -40 && sy < VH + 40) {
        ctx.beginPath();
        ctx.ellipse(sx, sy, 90, 20, 0, 0, 7);
        ctx.fill();
      }
    }
  }
  if (state.area === 'vale' && options.weather && !runtime.economy && options.particles) {
    // névoa da manhã + vagalumes + borboletas
    for (let i = 0; i < 6; i++) {
      const wx = ((i * 431 + t * 14) % (a.w + 200)) - 100,
        wy = 200 + ((i * 277) % (a.h - 400));
      const sx = wx - cx,
        sy = wy - cy + Math.sin(t * 0.6 + i) * 10;
      if (sx > -220 && sx < VW + 220 && sy > -60 && sy < VH + 60) {
        const g = ctx.createRadialGradient(sx, sy, 4, sx, sy, 120);
        g.addColorStop(0, 'rgba(235,242,248,0.20)');
        g.addColorStop(1, 'rgba(235,242,248,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, sy, 120, 0, 7);
        ctx.fill();
      }
    }
    for (let i = 0; i < 10; i++) {
      const wx = (i * 197 + Math.sin(t * 0.9 + i * 2) * 36) % a.w,
        wy = (i * 283 + Math.cos(t * 0.7 + i) * 24) % a.h;
      const sx = wx - cx,
        sy = wy - cy;
      if (sx > -8 && sx < VW + 8 && sy > -8 && sy < VH + 8) {
        ctx.fillStyle = i % 3 ? 'rgba(200,255,170,0.9)' : 'rgba(255,190,220,0.9)';
        ctx.fillRect(sx, sy, 3, 3);
      }
    }
  }
  if (state.area === 'bosque') {
    // o bosque é escuro; lanternas acesas clareiam o caminho
    ctx.fillStyle = 'rgba(8,20,12,0.30)';
    ctx.fillRect(0, 0, VW, VH);
    for (const s of a.sites || []) {
      const sx = s.x - cx,
        sy = s.y - cy;
      const g = ctx.createRadialGradient(sx, sy - 14, 2, sx, sy - 14, 90);
      g.addColorStop(0, 'rgba(255,220,130,0.35)');
      g.addColorStop(1, 'rgba(255,220,130,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy - 14, 90, 0, 7);
      ctx.fill();
    }
  }
  if (state.area === 'mina' || state.area === 'galerias') {
    // trilhos ligando as salas
    ctx.strokeStyle = 'rgba(120,100,80,0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, (state.area === 'mina' ? 1180 : 660) - cy);
    ctx.lineTo(VW, (state.area === 'mina' ? 1180 : 660) - cy);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(70,58,48,0.8)';
    for (let x = -(cx % 52); x < VW; x += 52) {
      ctx.beginPath();
      ctx.moveTo(x, (state.area === 'mina' ? 1168 : 648) - cy);
      ctx.lineTo(x, (state.area === 'mina' ? 1192 : 672) - cy);
      ctx.stroke();
    }
  }
}
// Baú de nogueira com cantoneiras de latão. O desenho é convertido uma vez.
function chestArt(){
  if(chestArt.tile)return chestArt.tile;
  const tile=document.createElement('canvas');
  tile.width=24;tile.height=18;
  const pen=tile.getContext('2d');
  const inks={x:'#25182b',a:'#503034',b:'#8d4935',c:'#bd6840',d:'#e88e51',g:'#c1863e',h:'#ffcc64',i:'#fff2b5',s:'#692f38'};
  [
    '...xxxxxxxxxxxxxxxxxx...',
    '..xghhgggggggggggghhgx..',
    '.xhiigcddddddddddcgiihx.',
    '.xhihgbcccbccbcccbghihx.',
    'xghhgbbbbbbbbbbbbbbgghgx',
    'xghhgaaaaaaaaabaaaagghgx',
    'xghhgbbbbbbbbbbbbbbgghgx',
    'xihhhhhhhhiiiihhhhhhhhix',
    'xggggggggghhhggggggggggx',
    'xxxxxxxxxghxxhgxxxxxxxxx',
    'xghhgaaaaahxxhaaaaagghgx',
    'xghhgcccbaghhgabcccgghgx',
    'xghhgbbbbbxxxxbbbbbgghgx',
    'xggggbaabbbbbbbbaabggggx',
    'xghhgaaaaaaaaaaaaaagghgx',
    'xgihhgggggggggggggghhigx',
    '.xxxxxxxxxxxxxxxxxxxxxx.',
    '..xxx..............xxx..'
  ].forEach((row,y)=>[...row].forEach((k,x)=>{
    if(inks[k]){pen.fillStyle=inks[k];pen.fillRect(x,y,1,1)}
  }));
  return chestArt.tile=tile;
}
function render() {
  const a = areaDef();
  ctx.clearRect(0, 0, VW, VH);
  if (a.map && IMG[a.map]) drawMapImage(a);
  else drawGround(); // os obstáculos desenhados entram na fila de profundidade abaixo
  drawAreaDecor(a); // águas, paredes, abismo, névoa e trilhos das regiões novas
  for (const o of a.obstacles)
    if (o.gateFlag && !state.side[o.gateFlag]) {
      surface(11, o.x, o.y, o.w, o.h);
      label('⛓', o.x + o.w / 2 - runtime.camX, o.y + 26 - runtime.camY);
    }
  fringe(a);
  drawFlatProps(); // peças planas (decks) sempre ao fundo
  floorTrim(a);
  weatherGround(a);
  paintUnderstory(a);
  drawGarden(a);
  // SOMBRAS DAS CONSTRUÇÕES E PEÇAS (pedido da criadora): cada peça com
  // base no chão (casas, celeiro, ferreiro, barracas, árvores, cercas,
  // poço, moinho, o cercado das ovelhas...) ganha uma sombra suave na
  // base, desenhada no chão ANTES da fila de profundidade — assim a
  // sombra nunca cobre quem passa na frente. As pecinhas de efeito que
  // flutuam sobre outras (fumaça e lanterna animadas) não têm sombra.
  for (const p of a.props || []) {
    if (
      p.flat ||
      p.img.startsWith('anim-smoke') ||
      p.img.startsWith('anim-lantern') ||
      p.img.startsWith('anim-chimney')
    )
      continue; // chaminé fica SOBRE o telhado: sem sombra no chão
    const shx = p.x + p.w / 2 - runtime.camX + 3,
      shy = p.base - runtime.camY - 2;
    if (shx < -p.w || shx > VW + p.w || shy < -30 || shy > VH + 30) continue;
    groundShadow(shx, shy, Math.max(11, p.w * 0.5), Math.max(4, Math.min(11, p.w * 0.045)), 0.17);
  }
  // fogueira — AGORA COM OS SPRITES DA CRIADORA: a folha nova dela tem 6
  // quadros da fogueira (os troncos cruzados e a chama dançando), que
  // ciclam sem parar nas fogueiras da Floresta, do Templo e dos Campos.
  // O desenho antigo no canvas ficou só como reserva, se algum quadro
  // não carregar.
  if (a.campfire) {
    const sx = a.campfire.x - runtime.camX,
      sy = a.campfire.y - runtime.camY;
    groundShadow(sx, sy + 13, 30, 7, 0.22); // sombra da fogueira no chão
    const fim = IMG['campfire-' + (Math.floor(runtime.time * 7) % 6)];
    if (fim) {
      const fh = 86,
        fw = (fh * fim.width) / fim.height;
      ctx.drawImage(fim, sx - fw / 2, sy + 16 - fh, fw, fh);
    } else {
      ctx.fillStyle = '#6b4a2a';
      ctx.fillRect(sx - 22, sy - 6, 44, 12);
      ctx.fillStyle = ['#ff9d00', '#ffb52e', '#ff6a00'][Math.floor(runtime.time * 6) % 3];
      ctx.beginPath();
      ctx.arc(sx, sy - 14, 14 + Math.sin(runtime.time * 5) * 2, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd23a';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🔥 fogueira (E)', sx, sy + 32);
  }
  // flores
  (a.flowers || []).forEach((f, i) => {
    if (flagList('flowers').includes(i)) return;
    const sx = f.x - runtime.camX,
      sy = f.y - runtime.camY;
    const bloom=IMG.glowflower;
    const lean=options.motion ? Math.sin(runtime.time*2.1+i*1.7)*2 : 0;
    groundShadow(sx,sy+3,11,4,.26);
    drawSprite(bloom,sx+lean,sy+5,46*bloom.width/bloom.height,46);
  });
  // tochas
  (a.torches || []).forEach((t, i) => {
    const sx = t.x - runtime.camX,
      sy = t.y - runtime.camY,
      lit = flagList('torches').includes(i);
    const art = IMG[lit?'t5-brazier':'t5-brazier-off'];
    groundShadow(sx,sy,15,5,.25);
    drawSprite(art,sx,sy+5,56*art.width/art.height,56);
    if (!lit) {
      ctx.fillStyle = '#fff';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('tocha apagada (Q)', sx, sy + 16);
    }
  });
  // baús
  (a.chests || []).forEach((c, i) => {
    if (flagList('chests').includes(i)) return;
    const sx = c.x - runtime.camX,
      sy = c.y - runtime.camY;
    groundShadow(sx,sy+4,24,6,.32);
    drawSprite(chestArt(),sx,sy+6,48,36);
    if(options.particles && !runtime.economy && Math.sin(runtime.time*3+c.x)>.68){
      ctx.fillStyle='#fff8b3';
      ctx.fillRect(sx+10,sy-31,2,10);
      ctx.fillRect(sx+6,sy-27,10,2);
    }
  });
  // LUGARES INTERATIVOS DOS MAPAS NOVOS: pedras rúnicas (apagadas ou
  // acesas), cristais do enigma nos pedestais, inscrições e o fragmento
  // da Relíquia — desenhados com os sprites próprios, com um brilho
  // suave pulsando para indicar que dá para interagir (E)
  if (a.sites)
    a.sites.forEach((s, i) => {
      const sx = s.x - runtime.camX,
        sy = s.y - runtime.camY;
      if (sx < -90 || sy < -90 || sx > VW + 90 || sy > VH + 90) return;
      const done = flagList('sites').includes(i);
      if (s.kind === 'seal') {
        const lit = state.side[state.area] || String(state.side['seq' + state.area] || '').includes(s.num);
        drawSprite(IMG[lit ? 'runestone-on' : 'runestone-off'], sx, sy, 74, 90);
        label('◆ ' + s.num, sx, sy - 96);
      } else if (s.kind === 'rune') {
        const im = IMG[done ? 'runestone-on' : 'runestone-off'];
        if (!im) return;
        groundShadow(sx, sy + 16, 26, 6, 0.22);
        drawSprite(im, sx, sy + 18, 54, 65, false);
        if (done) {
          ctx.fillStyle = 'rgba(126,231,255,' + (0.35 + 0.2 * Math.sin(runtime.time * 3 + i)) + ')';
          ctx.beginPath();
          ctx.arc(sx, sy - 16, 5, 0, 7);
          ctx.fill();
        }
      } else if (s.kind === 'crystal') {
        const on = flagList('crystalsOn').includes(s.color);
        const im = IMG[`crystal-${s.color}-${on ? 'on' : 'off'}`];
        if (!im) return;
        groundShadow(sx, sy + 16, 24, 6, 0.22);
        drawSprite(im, sx, sy + 18, 50, 73, false);
        if (on) {
          ctx.fillStyle = 'rgba(255,255,255,' + (0.3 + 0.18 * Math.sin(runtime.time * 3.4)) + ')';
          ctx.beginPath();
          ctx.arc(sx, sy - 22, 6, 0, 7);
          ctx.fill();
        }
      } else if (s.kind === 'lantern') {
        // lanternas do Bosque e cristais estelares do Observatório
        const isStar = s.label === 'Cristal estelar';
        const im = isStar ? IMG[done ? 'crystal-blue-on' : 'crystal-blue-off'] : IMG['flantern-2'];
        groundShadow(sx, sy + 16, 22, 6, 0.22);
        if (im) drawSprite(im, sx, sy + 18, isStar ? 46 : 64, isStar ? 68 : 76, false);
        else {
          ctx.fillStyle = done ? '#ffd23a' : '#777';
          ctx.beginPath();
          ctx.arc(sx, sy - 10, 9, 0, 7);
          ctx.fill();
        }
        if (done) {
          ctx.fillStyle = 'rgba(255,233,138,' + (0.4 + 0.2 * Math.sin(runtime.time * 3 + i)) + ')';
          ctx.beginPath();
          ctx.arc(sx, sy - 18, 6, 0, 7);
          ctx.fill();
        }
        ctx.fillStyle = '#fff';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(done ? '✓ aceso' : '✦ ' + (s.label || 'lanterna'), sx, sy + 34);
      } else if (s.kind === 'mech') {
        const im = IMG['crystal-blue-on'];
        if (!im) return;
        groundShadow(sx, sy + 16, 24, 6, 0.22);
        drawSprite(im, sx, sy + 18, 50, 73, false);
        ctx.fillStyle = 'rgba(126,231,255,' + (0.3 + 0.18 * Math.sin(runtime.time * 3.2 + i)) + ')';
        ctx.beginPath();
        ctx.arc(sx, sy - 22, 7, 0, 7);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✦ mecanismo', sx, sy + 36);
      } else if (s.kind === 'seedgift') {
        if (done) return;
        const im = IMG['relic'];
        if (!im) return;
        const bob = Math.sin(runtime.time * 2.2) * 3;
        ctx.save();
        if (!state.bossDead) ctx.globalAlpha = 0.35;
        ctx.fillStyle = 'rgba(168,240,122,' + (0.35 + 0.15 * Math.sin(runtime.time * 3)) + ')';
        ctx.beginPath();
        ctx.arc(sx, sy - 12 + bob, 18, 0, 7);
        ctx.fill();
        drawSprite(im, sx, sy + bob, 42, 42, false);
        ctx.restore();
        ctx.fillStyle = '#dfffc9';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(state.bossDead ? '🌱 a Semente de Elarien' : '🌱 algo pulsa no altar…', sx, sy + 30);
      } else if (s.kind === 'sign') {
        ctx.fillStyle = '#8a7a5f';
        ctx.fillRect(sx - 16, sy - 8, 32, 20);
        ctx.fillStyle = '#e8d9a8';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✦', sx, sy + 6);
      } else if (s.kind === 'relic' && !done) {
        const im = IMG['relic'];
        if (!im) return;
        const bob = Math.sin(runtime.time * 2.4 + i) * 4;
        ctx.fillStyle = 'rgba(255,210,58,' + (0.35 + 0.15 * Math.sin(runtime.time * 3)) + ')';
        ctx.beginPath();
        ctx.arc(sx, sy - 14 + bob, 17, 0, 7);
        ctx.fill();
        drawSprite(im, sx, sy + bob, 40, 40, false);
      }
    });
  // a PORTA ANCESTRAL do templo: fechada, ela aparece como um paredão
  // de pedra com o símbolo do sol; aberta, some e deixa o caminho livre
  if (state.area === 'temple' && !state.doorOpen) {
    const gx = 1004 - runtime.camX,
      gy = 470 - runtime.camY;
    ctx.fillStyle = '#7d7264';
    ctx.fillRect(gx, gy, 296, 76);
    ctx.fillStyle = '#5d5546';
    ctx.fillRect(gx, gy, 296, 10);
    ctx.fillRect(gx, gy + 66, 296, 10);
    ctx.fillStyle = '#e8b23c';
    ctx.font = '26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('☀', gx + 148, gy + 50);
  }
  // portal
  if (a.portal) {
    const sx = a.portal.x - runtime.camX,
      sy = a.portal.y - runtime.camY;
    const open =
      (state.area === 'village' &&
        state.quest !== 'talk-yume' &&
        state.quest !== 'flowers' &&
        state.quest !== 'talk-tatsuya') ||
      (state.area === 'forest' && state.quest !== 'torches') ||
      state.area === 'templepath' ||
      state.area === 'temple' ||
      state.area === 'campos';
    // PORTAIS ANIMADOS (folha nova da criadora): os 8 quadros da cor do
    // portal giram em vai-e-volta sem parar enquanto ele está ativo;
    // selado, ele fica parado no primeiro quadro, bem apagado. Perto
    // dele, faíscas de energia sobem de vez em quando.
    const pc = a.portal.pc || 'green';
    const fr = open ? Math.floor(runtime.time * 5) % 8 : 0;
    const pimg = IMG[`portal-${pc}-${fr}`];
    if (pimg) {
      ctx.save();
      if (!open) ctx.globalAlpha = 0.4;
      if (open && Math.hypot(state.x - a.portal.x, state.y - a.portal.y) < 110 && Math.random() < 0.12)
        burst(a.portal.x + (Math.random() - 0.5) * 36, a.portal.y + 20, '#b388ff', 1);
      drawSprite(pimg, sx, sy + 34, 74, 104, false);
      ctx.restore();
    } else {
      ctx.fillStyle = open ? '#7CFC00' : '#888';
      ctx.beginPath();
      ctx.ellipse(sx, sy, 26, 40, 0, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(open ? '➜ ' + a.portal.label : '🔒 ' + a.portal.label, sx, sy + 58);
  }
  // portal 2 (trilha do leste da vila → Campos de Elarien)
  if (a.portal2) {
    const sx = a.portal2.x - runtime.camX,
      sy = a.portal2.y - runtime.camY;
    const open2 =
      state.area === 'templepath' ||
      ['torches', 'temple', 'boss', 'done'].includes(state.quest) ||
      state.lariMet;
    const pc2 = a.portal2.pc || 'orange';
    const fr2 = open2 ? Math.floor(runtime.time * 5) % 8 : 0;
    const pimg2 = IMG[`portal-${pc2}-${fr2}`];
    if (pimg2) {
      ctx.save();
      if (!open2) ctx.globalAlpha = 0.4;
      drawSprite(pimg2, sx, sy + 34, 74, 104, false);
      ctx.restore();
    } else {
      ctx.fillStyle = open2 ? '#7CFC00' : '#888';
      ctx.beginPath();
      ctx.ellipse(sx, sy, 26, 40, 0, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      open2 ? '➜ ' + a.portal2.label : '🔒 ' + a.portal2.label + ' (missões da vila!)',
      sx,
      sy + 58,
    );
  }
  // SAÍDAS DAS REGIÕES NOVAS (expansão): portais nomeados, cada um com
  // sua cor e seu destino — trancados mostram o cadeado (o motivo está
  // em exitLockReason, na interação)
  if (a.exits)
    for (const ex of a.exits) {
      const sx = ex.x - runtime.camX,
        sy = ex.y - runtime.camY;
      if (sx < -90 || sy < -90 || sx > VW + 90 || sy > VH + 90) continue;
      const locked = !!exitLockReason(ex);
      // O portal da cripta coincide com os pés do Guardião no altar.
      if (locked && ex.req === 'ancestral' && runtime.boss && distance(runtime.boss, ex) < 132) continue;
      const pc = ex.pc || 'green';
      const fr = locked ? 0 : Math.floor(runtime.time * 5) % 8;
      const pimg = IMG[`portal-${pc}-${fr}`];
      if (pimg) {
        ctx.save();
        if (locked) ctx.globalAlpha = 0.4;
        drawSprite(pimg, sx, sy + 34, 74, 104, false);
        ctx.restore();
      } else {
        ctx.fillStyle = locked ? '#888' : '#7CFC00';
        ctx.beginPath();
        ctx.ellipse(sx, sy, 26, 40, 0, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = '#fff';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      label(
        (locked ? '× ' : '➜ ') + ex.label,
        Math.min(VW - 114, Math.max(114, sx)),
        Math.max(23, Math.min(VH - 16, sy + 58)),
      );
    }
  // (os inimigos NÃO são mais desenhados aqui: eles entram na FILA ÚNICA
  // de profundidade mais abaixo, junto com o cenário — ver drawEnemy)
  // projéteis
  ctx.fillStyle = '#b388ff';
  for (const b of runtime.bullets) {
    const sx = b.x - runtime.camX,
      sy = b.y - runtime.camY - 28;
    ctx.fillStyle = b.ally ? '#ffd34b' : '#fa606c';
    ctx.strokeStyle = '#fff0ce';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, 7, 0, 7);
    ctx.fill();
    ctx.stroke();
  }
  // folhas cortantes (ataque em dupla)
  for (const lf of runtime.leaves) {
    const sx = lf.x - runtime.camX,
      sy = lf.y - runtime.camY;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(Math.atan2(lf.vy, lf.vx) + runtime.time * 9);
    ctx.fillStyle = '#58b368';
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 6, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#2f7a3d';
    ctx.fillRect(-11, -1, 22, 2);
    ctx.restore();
  }
  // coruja — SÓ A SOMBRINHA entra aqui (projetada no chão, embaixo de
  // onde ela está voando): o SPRITE da corujinha agora é desenhado DENTRO
  // da fila única de profundidade, mais abaixo (ver drawOwlSprite e o
  // fila.push dela). Antes ela era desenhada ANTES da fila, então TODAS
  // as casas e objetos pintavam por cima dela sempre — até quando a Lia
  // (e a coruja, voando ao lado dela) passava NA FRENTE da casa
  // (correção da criadora). Na fila, ela respeita a mesma regra de todo
  // mundo: quem está ao sul fica na frente.
  if (runtime.owl && runtime.owlMode === 'fly' && !runtime.owlAtk) {
    groundShadow(runtime.owl.x - runtime.camX, runtime.owl.y - runtime.camY + 32, 13, 4, 0.16);
  }
  // FILA ÚNICA DE PROFUNDIDADE (correção da criadora): peças do mapa, NPCs,
  // INIMIGOS e a Lia são desenhados numa fila só, ordenada pela base/pés de
  // cada um — quem está ao sul (base maior) desenha por último e fica na
  // frente. Antes cada grupo era ordenado só em relação à Lia, e uma casa
  // podia cobrir o Tatsuya mesmo com ele na frente dela; a cerca desenhava
  // sobre a copa da árvore; e o poste cobria a floreira que está ao sul dele.
  // AGORA OS SLIMES TAMBÉM ENTRAM NA FILA (correção da criadora): eles eram
  // desenhados antes dela, então as casas e as peças da paisagem pintavam
  // por cima deles sempre, mesmo com o slime na frente da casa. Na
  // floresta e no templo, os obstáculos desenhados (árvores, tronco,
  // pilares, altar) entram na fila pela base deles também — antes eles só
  // eram comparados com os pés da Lia, nunca com os dos inimigos.
  const px = state.x - runtime.camX,
    py = state.y - runtime.camY;
  expeditionDecor();
  harborLights();
  hazards();
  drawFlowGround();
  const fila = [];
  fila.push({k:state.area==="campos"?560:404,f:townSilk});
  queueField(fila);
  queueOrnaments(fila);
  for (const p of a.props || []) {
    if (
      p.flat ||
      p.x + p.w < runtime.camX ||
      p.y + p.h < runtime.camY ||
      p.x > runtime.camX + VW ||
      p.y > runtime.camY + VH
    )
      continue;
    if (p.penBack) {
      // o cercado das ovelhas entra DUAS vezes: trás e frente
      fila.push({ k: p.penBack, f: () => drawOnePropPart(p, true) });
      fila.push({ k: p.base, f: () => drawOnePropPart(p, false) });
    } else fila.push({ k: p.base, f: () => drawOneProp(p) });
  }
  if (!a.propsOnly) for (const o of a.obstacles) if(inFrame(o,Math.max(o.w,o.h)+140)) fila.push({ k: o.y + o.h, f: () => drawObstacle(o) });
  if (runtime.echo) fila.push({ k: runtime.echo.y, f: () => drawEcho(runtime.echo) });
  const inFrame = (e,margin) => Math.abs(e.x-runtime.camX-VW/2)<VW/2+margin &&
    Math.abs(e.y-runtime.camY-VH/2)<VH/2+margin;
  for (const n of areaNPCs()) if(inFrame(n,165)) fila.push({ k: n.y, f: () => drawNPC(n) });
  for (const s of runtime.sheep) if(inFrame(s,100)) fila.push({ k: s.y, f: () => drawSheep(s) });
  if (runtime.pet) fila.push({ k: runtime.pet.y, f: () => drawPet() });
  for (const e of runtime.enemies) if(inFrame(e,340)||e===runtime.boss) fila.push({ k: enemyBaseY(e), f: () => drawEnemy(e) });
  if (state.lariMet && runtime.mate) fila.push({ k: runtime.mate.y, f: () => drawMate() });
  fila.push({
    k: state.y,
    f: () => {
      ctx.save();
      ctx.translate(px, py);
      if (runtime.over || !options.motion) ctx.rotate(0);
      else if (runtime.dash?.life > 0) ctx.rotate(state.dir === 'left' ? -0.32 : 0.32);
      else if (runtime.hurt>0 && runtime.hitCd > 0.74 && runtime.hitCd < 0.91) ctx.rotate(-0.12);
      else if (runtime.gesture > 0) ctx.translate(0, -Math.abs(Math.sin(runtime.gesture * 9)) * 10);
      drawLia(0, 0);
      ctx.restore();
      if (runtime.charging != null)
        label(performance.now() - runtime.charging > 500 ? '✦ Pronto' : '✧', px, py - 120);
    },
  });
  // a CORUJINHA também entra na fila (correção da criadora): voando ao
  // lado da Lia, a chave dela é o chão logo abaixo dos pés da Lia (+2:
  // um passinho à frente do plano dela, como quem voa ao lado); no
  // mergulho de ataque, a chave é o ponto do chão onde ela está (a base
  // do sprite do mergulho). Assim, casa nenhuma cobre a corujinha quando
  // ela passa na frente — e ela some atrás da casa quando passa atrás,
  // igual a todo mundo.
  if (runtime.owl)
    fila.push({ k: runtime.owlAtk ? runtime.owl.y + 34 : state.y + 2, f: () => drawOwlSprite() });
  fila.sort((m, n2) => m.k - n2.k);
  for (const it of fila) it.f();
  // brilho quente pulsante dos lampiões (peças do lote 2) na vila limpa
  for (const p of a.props || []) {
    if (p.img !== 'map2-lamp' && p.img !== 'm2-lamp') continue;
    const gx = p.x + p.w / 2 - runtime.camX,
      gy = p.y + 16 - runtime.camY;
    if (gx < -40 || gy < -40 || gx > VW + 40 || gy > VH + 40) continue;
    const pulse = 0.5 + 0.28 * Math.sin(runtime.time * 2.4 + p.x);
    const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, 32);
    g.addColorStop(0, `rgba(255,206,92,${pulse})`);
    g.addColorStop(1, 'rgba(255,206,92,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(gx, gy, 32, 0, 7);
    ctx.fill();
  }
  if (a.map && IMG[a.map]) drawForeground(a);
  // partículas
  for (const p of runtime.particles) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, p.life * 2);
    ctx.fillRect(p.x - runtime.camX - 3, p.y - runtime.camY - 3, 6, 6);
  }
  ctx.globalAlpha = 1;
  // indicador de interação
  atmosphere();
  regionLight(a);
  drawFlow();
  const t = nearestInteractable();
  if (t && t.kind!=='field' && !runtime.dialogue) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    label('Interagir', px, py - 112);
  }
  // BARRA DE VIDA DOS CHEFES (Ancestral e os três guardiões dos
  // Faróis): fixa no alto da tela enquanto o chefe estiver vivo
  if (runtime.boss?.seen && !runtime.boss.dead && runtime.enemies.includes(runtime.boss)) {
    const b = runtime.boss,
      bw2 = Math.min(440, VW - 40);
    ctx.fillStyle = 'rgba(10,8,20,0.72)';
    ctx.fillRect((VW - bw2) / 2 - 8, 10, bw2 + 16, 40);
    ctx.fillStyle = '#ffd23a';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      '♛ ' +
        b.name +
        ' • ' +
        b.phaseNo +
        (b.type === 'vael' && b.phaseNo > 1
          ? b.phaseNo === 2 || (b.phaseNo === 4 && b.turn % 2 === 0)
            ? ' • Ouro'
            : ' • Aço'
          : ''),
      VW / 2,
      24,
    );
    ctx.fillStyle = '#3a0d12';
    ctx.fillRect((VW - bw2) / 2, 30, bw2, 10);
    ctx.fillStyle = b.enraged ? '#ff5f4a' : '#e5484d';
    ctx.fillRect((VW - bw2) / 2, 30, bw2 * Math.max(0, b.hp / b.maxHp), 10);
  }
  tracker();
  compass();
  drawMoment();
}
