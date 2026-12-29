'use strict';
function speak(n, text) {
  openDialogue([{ name: n.name, img: 'face' + n.face, text }]);
}
function plotTalk(n) {
  if(n.id==='iara'||n.id==='dario'){
    const i=n.id==='iara'?0:1;
    if(!state.side[n.id]){state.side[n.id]=true;grant(i?'Bálsamo rosa':'Chá de hortelã');saveGame()}
    return openDialogue([scenes.ilhas[i]])
  }
  if(n.id==='curadora')return museum();
  if (n.job != null) return contract(n);
  if (n.service) return service(n);
  const k = n.id;
  if(k==='nerion' && state.choices.tide)return openDialogue([scenes.cais[state.choices.tide==='resgate'?0:1]]);
  if (k === 'nerion' && !state.choices.tide) return choice();
  if (k === 'sylwen' && !state.side.biblioteca)
    return speak(n, 'Recupere as páginas nos três selos. ' + instruct.biblioteca);
  if (state.won && ['yume', 'tatsuya'].includes(k))
    return openDialogue([
      {
        name: n.name,
        img: n.img + '-expr-smug',
        text:
          k === 'yume'
            ? 'Olhe as flores! A primeira a abrir tinha seu cabelo, Lia.'
            : 'A estrada é sua. Pela primeira vez em anos, amanhã vou dormir até tarde.',
      },
    ]);
  if (n.text) {
    state.side[k] = true;
    speak(
      n,
      state.won
        ? {
            sylwen: 'Todos têm um lugar nos arquivos agora.',
            kael: 'Helena me chamou de pai.',
            nerion:
              state.choices.tide === 'resgate'
                ? 'Toda a tripulação está em casa.'
                : 'Ainda navego com uma vela a menos.',
            aelora: 'O primeiro amanhã. Gostei da luz.',
          }[k] || n.text
        : n.text,
    );
    if (k === 'vaelthar')
      runtime.dialogue.push({
        name: 'Lari',
        img: 'lari-expr-sad',
        text: 'Mel procura minha mãe toda vez que a porta abre. Eu também. A gente aprendeu a abrir a porta mesmo assim.',
      });
    if (k==='kael')scene('margem');
    if(k==='vaelthar')scene('jardim');
    updateObjective();
    saveGame();
    return;
  }
  npcDialogue(n);
}
function barrier() {
  const k = state.area,
    s = state.side,
    b = areaDef().bossSpawn;
  if (orders[k] && !s[k]) return instruct[k];
  if (k === 'biblioteca' && !s.sylwen) return 'Converse com Sylwen perto das estantes.';
  if (k === 'noctel' && !s.kael) return 'Ouça a confissão de Kael ao norte.';
  if (k === 'porto' && !state.choices.tide) return 'Fale com Nerion no cais de Lunamar.';
  if (k === 'santuario' && !s.aelora) return 'Procure Aelora ao norte do Santuário.';
  if (k === 'coracao' && !s.vaelthar) return 'Ouça Vaelthar no norte da arena.';
  if (b && !state.defeated[b.type]) return 'Vença ' + ENEMY_DEFS[b.type].name + '.';
  return '';
}
function campaignExit(a = areaDef()) {
  return a.exits?.find(e => ['plot','garden','archive'].includes(e.req));
}
function goal() {
  if (runtime.arena) return circuits[runtime.arena.i][0] + ' • Onda ' + runtime.arena.wave + ' de 3';
  const a = areaDef();
  if(a.expedition)return tideGoal();
  if (a.room) return 'Fale com ' + a.npcs[0].name + ' • Saída ao sul';
  if (state.won) return 'Pós-jogo • Ilha do Reflexo, Caverna dos Sussurros e novos pedidos';
  if (state.area === 'auralis')
    return state.side.sylwen
      ? 'Abra o Grande Portão ao norte.'
      : 'Vá aos Jardins, a leste. Encontre Sylwen na Biblioteca.';
  if (chapters[state.area]) {
    const next = campaignExit(a);
    return barrier() || (next ? 'Siga para leste • ' + AREAS[next.to].name : 'Retorne pelo oeste.');
  }
  if (state.area === 'village' && state.talkedTatsuya && !state.lariMet)
    return 'Encontre Lari nos Campos pelo portal a leste.';
  if (
    state.area === 'campos' &&
    state.lariMet &&
    (state.lariQuest === 'done' || !runtime.enemies.some((e) => e.type === 'slimeRoxo' && !e.dead))
  )
    return 'Volte à vila pelo oeste e siga para a floresta ao sul.';
  if (state.area === 'forest' && state.quest === 'torches' && state.activeChar === 'lari')
    return 'Troque para Lia e use a coruja nas tochas.';
  if (state.area === 'mina' && !state.side.minaGate) return 'Abra a arena pela alavanca a oeste do trilho.';
  if (state.area === 'observatorio' && !state.side.obsGate)
    return 'Acenda os cristais do norte e do centro • ' + (state.side.estrelasObs || 0) + '/3';
  return objectiveText();
}
function seal(s, animal = false) {
  const k = state.area,
    order = orders[k];
  if (state.side[k]) return toast('Os três selos estão acesos.');
  if (
    ['pantano', 'santuario'].includes(k) &&
    (!animal || state.activeChar !== (k === 'pantano' ? 'lari' : 'lia'))
  )
    return toast(instruct[k]);
  const seq = (state.side['seq' + k] || '') + s.num,
    ok = order.startsWith(seq);
  state.side['seq' + k] = ok ? seq : '';
  if (seq === order) {
    state.side[k] = true;
    sfx.level();
    toast('O último selo cedeu. ' + (barrier() || 'Caminho aberto!'));
  } else {
    toast(ok ? 'Selo ' + s.num + ' • ' + seq.length + '/3' : instruct[k]);
    ok ? sfx.torch() : sfx.hurt();
  }
  burst(s.x, s.y - 36, '#f6dd7d', 15);
  updateObjective();
}
function explore() {
  if(areaDef().expedition && useTide(true))return true;
  if(localSecret())return true;
  const k = state.area,
    p = echoes[k],
    mel = state.activeChar === 'lari';
  let s = areaDef().sites?.find((s) => s.kind === 'seal' && distance(s, state) < 114);
  if (s && ['pantano', 'santuario'].includes(k)) {
    seal(s, true);
    return true;
  }
  if (
    !p ||
    state.secrets[k] ||
    Math.hypot(state.x - p[0], state.y - p[1]) > (mel ? 185 : knows('pena') ? 300 : 210)
  )
    return false;
  const needsMel = ['campos', 'ponte', 'noctel', 'pantano', 'palacio'].includes(k);
  if (needsMel && !mel) {
    toast('Mel reconheceria este rastro. Troque para Lari.');
    return true;
  }
  state.secrets[k] = true;
  moment('Eco de Elarien',mel?'Mel encontrou um rastro':'A coruja decifrou um brilho');
  const item =
    gear[
      (Object.keys(echoes).indexOf(k) % 7) * 8 + Math.min(6, Math.floor(Object.keys(state.secrets).length / 4))
    ];
  grant(item);
  sfx.coin();
  burst(p[0], p[1], '#ffe57b', 18);
  openDialogue([
    {
      name: mel ? 'Mel' : 'Coruja',
      img: mel ? 'sheep-idle-left' : 'owl',
      text: p[2] + ' Encontrou ' + item + '!',
    },
  ]);
  saveGame();
  return true;
}
function epilogue() {
  state.won = true;
  state.choices.ending=state.choices.tide==='resgate'?'mesa':'janelas';
  state.side.credits = true;
  state.hp = state.maxHp;
  state.energy = state.maxEnergy;
  openDialogue([
    {
      name: 'Vaelthar',
      img: 'face5',
      text: 'Agora me lembro. Ela não pediu para a manhã durar. Pediu que eu regasse as flores amanhã.',
    },
    {
      name: 'Lia',
      img: 'lia-expr-sad',
      text: 'A Semente se abriu. Não cabe na minha mão… Corujinha, leve um pouco a cada janela.',
    },
    {
      name: 'Nerion',
      img: 'face3',
      text:
        state.choices.tide === 'resgate'
          ? 'Todos os barcos acenderam suas lanternas ao mesmo tempo. Ninguém ficou no mar.'
          : 'Acendemos uma lanterna para cada marinheiro que não voltou. Elas seguem a corrente.',
    },
    {
      name: 'Lari',
      img: 'lari-expr-happy',
      text: 'Mel comeu a primeira flor da primavera. Acho que o reino vai sobreviver.',
    },
    { name: 'Yume', img: 'yume-expr-smug', text: 'Amanhã, Lia, é a sua vez de regar.' },
    ...scenes[state.choices.ending],
  ]);
  saveGame();
}
