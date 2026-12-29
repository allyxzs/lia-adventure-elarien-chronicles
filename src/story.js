'use strict';
function objectiveText() {
  // SAGA DOS TRÊS FARÓIS (expansão): objetivos por região + o contador de faróis
  const NB = {
    cripta: 'Explore a Cripta das Raízes e saia pelo leste, rumo ao Vale das Brumas',
    vale: 'Atravesse o Vale das Brumas — Miralume fica a leste',
    miralume: 'Descanse em Miralume: fale com a Anciã e com o Cartógrafo (mapa regional!)',
    rota: 'Cruze a Rota do Rio Prateado rumo ao Lago Espelhado',
    lago: 'Derrote o Guardião das Marés no Santuário (nordeste do lago) e restaure o Farol das Águas',
    bosque: 'Bosque das Lanternas: acenda as 3 lanternas e revele a clareira secreta',
    mina: 'Mina de Cristal: abra a porta mecânica e derrote o Colosso de Quartzo (Farol da Rocha)',
    galerias: 'Atravesse as Galerias Profundas rumo às Montanhas do Eco',
    montanhas: 'Suba as Montanhas do Eco até a Ponte dos Ventos',
    ponte: 'Atravesse a Ponte dos Ventos nas janelas de calmaria',
    observatorio: 'Acenda os 3 cristais estelares e derrote o Grifo do Vendaval (Farol dos Ventos)',
    auralis: 'Auralis: visite a cidade e, com os faróis acesos, procure o Grande Portão ao norte',
    caverna: 'Caverna dos Sussurros: procure o filhote perdido da Pescadora',
    ilha: 'Ilha do Reflexo: leia a inscrição antiga e encontre a recompensa rara',
  };
  if (NB[state.area]) {
    const lit = (state.beacons.water ? 1 : 0) + (state.beacons.rock ? 1 : 0) + (state.beacons.wind ? 1 : 0);
    if (state.area === 'auralis' && lit >= 3 && !state.side.greatGate)
      return '🎯 Os três Faróis estão acesos! Vá ao Grande Portão, ao norte de Auralis';
    if (state.area === 'lago' && state.beacons.water)
      return '🎯 Farol das Águas restaurado! Siga pelo túnel nordeste do lago até a Mina de Cristal';
    if (state.area === 'mina' && state.beacons.rock)
      return '🎯 Farol da Rocha restaurado! Continue pelas Galerias Profundas, a leste';
    if (state.area === 'observatorio' && state.beacons.wind)
      return '🎯 Farol dos Ventos restaurado! A passagem para Auralis, a leste, está aberta';
    return '🎯 ' + NB[state.area] + (state.seed ? ` • Faróis: ${lit}/3` : '');
  }
  if (state.quest === 'beacons') {
    const lit = (state.beacons.water ? 1 : 0) + (state.beacons.rock ? 1 : 0) + (state.beacons.wind ? 1 : 0);
    if (lit >= 3) return '🎯 Os três Faróis brilham! Vá à Cidade de Auralis e procure o Grande Portão';
    if (state.area === 'temple')
      return '🎯 A Semente despertou! Passe pela porta atrás do altar, rumo à Cripta das Raízes';
    return `🎯 O Despertar dos Três Faróis: restaure os faróis apagados (${lit}/3) — Águas no lago, Rocha na mina, Ventos no observatório`;
  }
  if (state.area === 'templepath')
    return state.runesLit >= 3
      ? '🎯 O selo caiu! Entre no Templo de Elarien'
      : '🎯 O Segredo de Elarien: acenda as pedras rúnicas do caminho (' + state.runesLit + '/3)';
  if (state.area === 'temple') {
    if (state.quest === 'done') return '✨ Elarien está em paz. Obrigada, Lia!';
    if (!state.doorOpen) return '🎯 Resolva o Enigma dos Três Cristais (âmbar, azul, verde)';
    return '🎯 Enfrente o Guardião Ancestral de Elarien!';
  }
  if (state.area === 'campos') {
    if (!state.lariMet) return '🎯 Fale com a Lari, perto da barraca dos Campos';
    if (state.lariQuest === 'slimes')
      return `🎯 Afaste os slimes roxos da fazenda da Lari (${state.lariSlimes}/3)`;
  }
  if (state.quest === 'talk-yume') return '🎯 Fale com Yume na vila';
  if (state.quest === 'flowers') return `🎯 Colete as Flores de Elarien (${state.flowers}/3)`;
  if (state.quest === 'talk-tatsuya') return '🎯 Fale com Tatsuya para abrir a floresta';
  if (state.quest === 'torches') return `🎯 Acenda as tochas com a coruja — Q (${state.torches}/3)`;
  if (state.quest === 'temple') return '🎯 Vá ao Templo de Elarien';
  if (state.quest === 'boss') return '🎯 Explore o Templo e derrote o Guardião Ancestral!';
  if (state.quest === 'done') return '✨ Elarien está em paz. Obrigada, Lia!';
  return '🎯 Explore Elarien';
}
function updateObjective() {
  $('objective').textContent = goal();
}
function toast(msg, ms) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), ms || 2600);
}
function gainXp(n) {
  state.xp += Math.round(n*difficulty().xp);
  while (state.xp >= state.level * 50) {
    const need = state.level * 50;
    state.points++;
    state.xp -= need;
    state.level++;
    state.maxHp += 15;
    state.hp = state.maxHp;
    state.maxEnergy += 10;
    state.energy = state.maxEnergy;
    sfx.level();
    const hero=state.activeChar==='lari'?'Lari':'Lia';
    moment(hero+'   ·   Nível '+state.level,'+15 de vida   ·   +10 de energia   ·   +1 talento');
    if(!options.moments)toast(hero+' subiu para o nível '+state.level+'!',2600);
  }
  updateHUD();
}

/* ---------------- Diálogo ---------------- */
function openDialogue(lines) {
  resetKeys();
  runtime.dialogue = lines;
  runtime.dlgIdx = 0;
  showDlgLine();
  $('dialogue').classList.remove('hidden');
}
function showDlgLine() {
  const line = runtime.dialogue[runtime.dlgIdx];
  $('dlg-name').textContent = line.name;
  $('next-line').textContent = (runtime.dlgIdx+1)+' / '+runtime.dialogue.length+'   ·   '+(options.keys.interact || 'E')+' ou toque   ▸';
  $('dialogue').dataset.speaker=line.name;
  if(options.motion)$('dlg-portrait').animate?.([{transform:'translateY(5px)'},{transform:'none'}],{duration:170});
  clearInterval(runtime.typeTimer);
  const box = $('dlg-text');
  box.textContent = line.text;
  runtime.typing = false;
  if (options.speed) {
    let n = 0;
    box.textContent = '';
    runtime.typing = true;
    runtime.typeTimer = setInterval(() => {
      box.textContent = line.text.slice(0, ++n);
      if (n >= line.text.length) {
        clearInterval(runtime.typeTimer);
        runtime.typing = false;
      }
    }, options.speed);
  }
  const img = $('dlg-portrait');
  let key = line.img || 'lia-expr-normal';
  const portrait = ['Sylwen', 'Kael', 'Lysera', 'Nerion', 'Aelora', 'Vaelthar'].indexOf(line.name);
  if (portrait >= 0)
    key =
      'emotion' +
      (portrait +
        (state.won && line.name !== 'Vaelthar' ? 6 : ['Kael', 'Vaelthar'].includes(line.name) ? 12 : 0));
  // com a corujinha na cabeça, o retrato da Lia usa as expressões da folha
  // nova da dupla (mesma emoção, com a corujinha junto no retrato)
  if (runtime.owlMode === 'head') {
    const duoExpr = {
      'lia-expr-normal': 'lia-duo-expr-0',
      'lia-expr-happy': 'lia-duo-expr-1',
      'lia-expr-blush': 'lia-duo-expr-2',
      'lia-expr-sad': 'lia-duo-expr-3',
      'lia-expr-surprised': 'lia-duo-expr-4',
      'lia-expr-confused': 'lia-duo-expr-5',
    };
    if (duoExpr[key]) key = duoExpr[key];
  }
  const art = folk305.portrait(line) || IMG[key] || IMG['lia-expr-normal'];
  img.src = art.src || (art.src = art.toDataURL());
  img.alt = line.name;
}
function advanceDialogue() {
  if (!runtime.dialogue) return;
  if (runtime.typing) {
    clearInterval(runtime.typeTimer);
    runtime.typing = false;
    $('dlg-text').textContent = runtime.dialogue[runtime.dlgIdx].text;
    return;
  }
  runtime.dlgIdx++;
  if (runtime.dlgIdx >= runtime.dialogue.length) {
    runtime.dialogue = null;
    $('dialogue').classList.add('hidden');
    if (state.side.credits) credits();
  } else showDlgLine();
}
/* NPCs visíveis da área: depois que a Lari entra para o grupo, ela sai
   da lista de NPCs dos Campos — ela passa a acompanhar a jogadora como
   companheira (e é controlada com a tecla T). */
function areaNPCs() {
  return (areaDef().npcs || []).filter((n) => (!n.post || state.won) && !(n.id === 'lari' && state.lariMet));
}
function npcDialogue(npc) {
  if (npc.id === 'lari') {
    // PRIMEIRO ENCONTRO: a Lari entra para o grupo e vira JOGÁVEL.
    state.lariMet = true;
    state.lariQuest = 'slimes';
    state.lariSlimes = 0;
    runtime.mate = { x: npc.x - 52, y: npc.y + 18, dir: 'down', frame: 0, animT: 0, moving: false };
    openDialogue([
      {
        name: 'Lari',
        img: 'lari-expr-surprised',
        text: 'Ué?! Uma aventureira com uma coruja?! Você veio da Vila do Pôr do Sol pela trilha do leste?',
      },
      {
        name: 'Lia',
        img: 'lia-expr-happy',
        text: 'Vim! Eu sou a Lia. Estou ajudando a vila a recuperar a luz de Elarien.',
      },
      {
        name: 'Lari',
        img: 'lari-expr-happy',
        text: 'Eu sou a Lari! Cuido da fazenda e das barracas aqui dos Campos. Prazer, Lia!',
      },
      {
        name: 'Lari',
        img: 'lari-expr-angry',
        text: 'Só tem um problema: os slimes roxos invadiram a fazenda e estão assustando minhas ovelhinhas!',
      },
      {
        name: 'Lari',
        img: 'lari-expr-smug',
        text: 'Quer saber? Vou COM você! A gente se reveza: aperte T e quem assume a aventura sou EU — você vai poder jogar comigo, e a outra acompanha de pertinho!',
      },
      {
        name: 'Lia',
        img: 'lia-expr-happy',
        text: 'Fechado, parceira! Primeiro, vamos afastar 3 slimes roxos da fazenda!',
      },
    ]);
    toast('🌟 A Lari entrou para o grupo! Aperte T para trocar de personagem e jogar com ela!', 4200);
    updateObjective();
    updateHUD();
    return;
  }
  /* ---------- NPCs da expansão (Miralume, rota, mina, bosque, Auralis) ---------- */
  if (npc.id === 'ancia') {
    if (state.beacons.water && state.beacons.rock && state.beacons.wind) {
      openDialogue([
        {
          name: 'Anciã de Miralume',
          img: 'yume-expr-happy',
          text: 'Três luzes no horizonte de novo, criança. Eu contei essa história por sessenta anos sem nunca ver… obrigada por torná-la verdade.',
        },
      ]);
    } else if (state.seed) {
      openDialogue([
        {
          name: 'Anciã de Miralume',
          img: 'yume-expr-neutral',
          text: 'Essa sementinha verde na sua mão… eu conheço. Minha avó desenhava ela nas margens dos cadernos: a Semente de Elarien.',
        },
        {
          name: 'Anciã de Miralume',
          img: 'yume-expr-neutral',
          text: 'Os Faróis foram erguidos por um povo que falava com a pedra e com a água. Águas no lago a leste, Rocha na mina além dele, Ventos no observatório sobre as montanhas. Restaure os três — e desconfie de quem lucra com a névoa.',
        },
        {
          name: 'Lia',
          img: 'lia-expr-normal',
          text: 'Lucra com a névoa? A senhora acha que alguém está causando isso?',
        },
        {
          name: 'Anciã de Miralume',
          img: 'yume-expr-sad',
          text: 'Névoa natural não apaga farol em ordem, criança. Só isso eu digo. O resto, as inscrições pelo caminho contam.',
        },
      ]);
    } else {
      openDialogue([
        {
          name: 'Anciã de Miralume',
          img: 'yume-expr-smile',
          text: 'Bem-vinda a Miralume, andarilha. Se veio do vale, viu a névoa… ela desce mais grossa a cada semana. Os antigos culpavam os Faróis apagados.',
        },
      ]);
    }
    return;
  }
  if (npc.id === 'cartografo') {
    if (state.hasMap) {
      openDialogue([
        {
          name: 'Cartógrafo',
          img: 'tatsuya-expr-smile',
          text: 'O mapa está servindo? Aperte N quando se perder. Cada região nova que você visita, ele aprende sozinho — cartografia viva, coisa dos antigos.',
        },
      ]);
    } else if (state.side.cartoVista) {
      state.hasMap = true;
      state.inv['Mapa Regional'] = 1;
      sfx.level();
      openDialogue([
        {
          name: 'Cartógrafo',
          img: 'tatsuya-expr-surprised',
          text: 'Você foi ao mirante do Vale?! E voltou para me contar! As três terras na vista, a torre ao fundo… exatamente o que faltava nas minhas notas!',
        },
        {
          name: 'Cartógrafo',
          img: 'tatsuya-expr-happy',
          text: 'Promessa é promessa: tome o MAPA REGIONAL antigo. Aperte N (ou o botão 🗺️) para ver as regiões descobertas e a sua posição. Ele se atualiza conforme você explora!',
        },
      ]);
      toast('🗺️ Você recebeu o MAPA REGIONAL! Aperte N para abrir.', 4200);
    } else {
      state.side.cartoQuest = true;
      openDialogue([
        {
          name: 'Cartógrafo',
          img: 'tatsuya-expr-neutral',
          text: 'Mapas? Tenho o melhor mapa regional destas terras… mas estou velho para conferir a vista do MIRANTE DO VALE DAS BRUMAS, a oeste daqui.',
        },
        {
          name: 'Cartógrafo',
          img: 'tatsuya-expr-smile',
          text: 'Vá até o mirante (a placa de pedra no alto do vale), olhe a paisagem por mim e volte. Se fizer isso, o mapa é seu.',
        },
      ]);
    }
    updateObjective();
    updateHUD();
    return;
  }
  if (npc.id === 'ferreiroM') {
    if (state.side.ferreiroDone) {
      openDialogue([
        {
          name: 'Ferreiro Bram',
          img: 'tatsuya-expr-smile',
          text: 'Sua lâmina canta diferente agora, não é? Cristal de mina na têmpera faz isso. Se achar meu xará mineiro nas galerias, diga que o Bram da vila mandou um abraço.',
        },
      ]);
    } else if ((state.inv['Fragmento de Cristal'] || 0) >= 2) {
      state.inv['Fragmento de Cristal'] -= 2;
      state.side.ferreiroDone = true;
      state.atkBonus += 4;
      sfx.level();
      openDialogue([
        {
          name: 'Ferreiro Bram',
          img: 'tatsuya-expr-surprised',
          text: 'Fragmentos de Cristal de verdade! Da Cripta ou da Mina? Tanto faz — o brilho é o mesmo!',
        },
        {
          name: 'Ferreiro Bram',
          img: 'tatsuya-expr-happy',
          text: 'Pronto: retêmpera com pó de cristal. Sua espada agora bate MAIS FORTE (+4 de dano) para sempre. Volte vivo, ouviu?',
        },
      ]);
      toast('⚔️ Lâmina reforçada pelo Ferreiro! +4 de dano permanente!', 4000);
    } else {
      openDialogue([
        {
          name: 'Ferreiro Bram',
          img: 'tatsuya-expr-neutral',
          text: 'Eu forjo melhorias com Fragmentos de Cristal das cavernas — Cripta das Raízes, Mina de Cristal, baús antigos…',
        },
        {
          name: 'Ferreiro Bram',
          img: 'tatsuya-expr-smile',
          text: `Me traga 2 Fragmentos de Cristal (você tem ${state.inv['Fragmento de Cristal'] || 0}) e sua espada sai daqui outra. Meu xará, o mineiro Bram, vive procurando os dele nas Galerias Profundas…`,
        },
      ]);
    }
    updateHUD();
    return;
  }
  if (npc.id === 'comercianteM') {
    if (state.coins >= 15) {
      state.coins -= 15;
      state.inv['Moeda de Elarien'] -= 15;
      state.potions++;
      state.inv['Poção de cura']++;
      sfx.coin();
      openDialogue([
        {
          name: 'Comerciante Íris',
          img: 'yume-expr-happy',
          text: 'Uma Poção de cura por 15 moedas — negócio fechado! Volte sempre: exploradora prevenida vale por duas.',
        },
      ]);
    } else {
      openDialogue([
        {
          name: 'Comerciante Íris',
          img: 'yume-expr-smile',
          text: 'Poções de cura a 15 moedas, o melhor preço entre o vale e o lago! Você está com poucas moedas agora — baús e criaturas pelo caminho resolvem isso.',
        },
      ]);
    }
    updateHUD();
    return;
  }
  if (npc.id === 'crianca') {
    openDialogue([
      {
        name: 'Pim, a Curiosa',
        img: 'lari-expr-surprised',
        text: 'Você veio pelo VALE? Então me conta: é verdade que no vale tem uma passagem escondida que volta para a FLORESTA, lá do comecinho?',
      },
      {
        name: 'Pim, a Curiosa',
        img: 'lari-expr-happy',
        text: 'Eu ouvi o Cartógrafo falando: quem desce pela CRIPTA e acende o cristal grande acha a passagem. E no Bosque das Lanternas tem um velho que só aparece para quem acende as três lanternas!',
      },
    ]);
    return;
  }
  if (npc.id === 'guardiaoVila') {
    if (state.beacons.water) {
      openDialogue([
        {
          name: 'Guardião da Vila',
          img: 'tatsuya-expr-happy',
          text: 'O rio voltou a correr claro e cantando! A fonte da praça está viva de novo. Miralume inteira te deve uma, Lia.',
        },
      ]);
      if (!state.side.guardiaoReward) {
        state.side.guardiaoReward = true;
        state.coins += 25;
        state.inv['Moeda de Elarien'] += 25;
        toast('🪙 O Guardião te deu 25 moedas em nome da vila!', 3200);
        updateHUD();
      }
    } else {
      openDialogue([
        {
          name: 'Guardião da Vila',
          img: 'tatsuya-expr-neutral',
          text: 'Vê a fonte? Ela vem do Rio Prateado, a leste. A água desce escura e fraca há meses — as plantações sentem, e a vila também.',
        },
        {
          name: 'Guardião da Vila',
          img: 'tatsuya-expr-neutral',
          text: 'Dizem que o coração do rio é o FAROL DAS ÁGUAS, no Lago Espelhado. Se ele voltasse a brilhar… Siga pela Rota do Rio, a leste da vila.',
        },
      ]);
    }
    return;
  }
  if (npc.id === 'viajante') {
    openDialogue([
      {
        name: 'Viajante',
        img: 'tatsuya-expr-neutral',
        text: 'Cruzei o mundo por trilhas como esta. Um conselho: cidade é ponto de descanso — fogueira, loja e conversa boa. Rota é onde o mundo morde.',
      },
      {
        name: 'Viajante',
        img: 'tatsuya-expr-smile',
        text: 'E outra: nem toda saída aparece no primeiro olhar. O Bosque das Lanternas fica ao norte do vale, e tem coisa escondida até debaixo da terra.',
      },
    ]);
    return;
  }
  if (npc.id === 'pescadora') {
    if (state.side.lostEntregue) {
      openDialogue([
        {
          name: 'Pescadora Nina',
          img: 'lari-expr-happy',
          text: 'O Pipoco não sai mais do meu lado desde que voltou da caverna. Você tem cheiro de gente boa, sabia?',
        },
      ]);
    } else if (state.side.lostAchado) {
      state.side.lostEntregue = true;
      state.inv['Pérola do Rio'] = 1;
      state.coins += 20;
      state.inv['Moeda de Elarien'] += 20;
      sfx.level();
      openDialogue([
        {
          name: 'Pescadora Nina',
          img: 'lari-expr-surprised',
          text: 'Você achou o PIPOCO na Caverna dos Sussurros?! Ele fugiu atrás de um vagalume há três dias!',
        },
        {
          name: 'Pescadora Nina',
          img: 'lari-expr-happy',
          text: 'Tome: a PÉROLA DO RIO, a maior que já pesquei, e 20 moedas. Quem devolve um amigo não sai daqui de mãos vazias.',
        },
      ]);
      toast('🦪 Missão completa: o filhote perdido! +Pérola do Rio e +20 moedas', 4000);
    } else {
      state.side.lostQuest = true;
      openDialogue([
        {
          name: 'Pescadora Nina',
          img: 'lari-expr-sad',
          text: 'Meu filhotinho Pipoco sumiu… ele adorava perseguir vagalumes perto da abertura da CAVERNA DOS SUSSURROS, ao norte desta rota, na margem leste.',
        },
        {
          name: 'Pescadora Nina',
          img: 'lari-expr-neutral',
          text: 'Se você entrar lá e achar ele, me avise. Eu recompenso — pescadora não esquece favor.',
        },
      ]);
    }
    updateObjective();
    updateHUD();
    return;
  }
  if (npc.id === 'filhote') {
    if (state.side.lostAchado) {
      openDialogue([
        {
          name: 'Pipoco',
          img: 'lia-expr-happy',
          text: '(O filhotinho reconhece você e abana o rabinho, feliz da vida.)',
        },
      ]);
    } else {
      state.side.lostAchado = true;
      sfx.flower();
      openDialogue([
        {
          name: 'Pipoco',
          img: 'lia-expr-surprised',
          text: '(Um filhotinho tremendo sai da sombra… é o Pipoco, o filhote da Pescadora Nina! Ele late feliz ao ver você.)',
        },
        {
          name: 'Lia',
          img: 'lia-expr-happy',
          text: 'Te achei! A Nina está preocupada na Rota do Rio. Volte para ela — é só me seguir pelo caminho… (Fale com a Nina na rota para completar a missão.)',
        },
      ]);
      toast('🐾 Você encontrou o Pipoco! Volte à Pescadora Nina na Rota do Rio.', 3800);
    }
    updateObjective();
    return;
  }
  if (npc.id === 'mineiro') {
    if (state.side.mineiroDone) {
      openDialogue([
        {
          name: 'Bram, o Mineiro',
          img: 'tatsuya-expr-smile',
          text: 'Minhas ferramentas voltaram, a mina voltou a render. Se o Bram da vila perguntar, diga que o xará dele está inteiro!',
        },
      ]);
    } else if ((state.inv['Caixa de Ferramentas'] || 0) > 0) {
      state.inv['Caixa de Ferramentas']--;
      state.side.mineiroDone = true;
      state.coins += 45;
      state.inv['Moeda de Elarien'] += 45;
      state.inv['Fragmento de Cristal'] = (state.inv['Fragmento de Cristal'] || 0) + 1;
      sfx.level();
      openDialogue([
        {
          name: 'Bram, o Mineiro',
          img: 'tatsuya-expr-surprised',
          text: 'MINHA CAIXA! Você achou no fundo da Mina de Cristal?! Era do meu avô, isso aqui…',
        },
        {
          name: 'Bram, o Mineiro',
          img: 'tatsuya-expr-happy',
          text: 'Tome 45 moedas e um Fragmento de Cristal dos meus — e se passar por Miralume, meu xará ferreiro faz milagre com esses fragmentos.',
        },
      ]);
      toast('⛏️ Missão completa: as ferramentas do mineiro! +45 moedas e +1 Fragmento de Cristal', 4200);
    } else {
      state.side.mineiroQuest = true;
      openDialogue([
        {
          name: 'Bram, o Mineiro',
          img: 'tatsuya-expr-sad',
          text: 'Perdi minha Caixa de Ferramentas na Mina de Cristal, a oeste daqui, quando os besouros de cristal avançaram. Sem ela, não trabalho — e sem trabalho, não como.',
        },
        {
          name: 'Bram, o Mineiro',
          img: 'tatsuya-expr-neutral',
          text: 'Ela ficou no fundo leste da mina, perto de um cristal grande. Se você a trouxer, pago bem. E cuidado com o Colosso: ele guarda o Farol da Rocha como se fosse dele.',
        },
      ]);
    }
    updateObjective();
    updateHUD();
    return;
  }
  if (npc.id === 'sabioBosque') {
    openDialogue([
      {
        name: 'Sábio das Lanternas',
        img: 'yume-expr-smile',
        text: 'Poucos acendem as três lanternas… e menos ainda percebem que elas acendem por dentro primeiro. Perdão — velhos falam por enigmas.',
      },
      {
        name: 'Sábio das Lanternas',
        img: 'yume-expr-neutral',
        text: 'Guarde isto: quem apaga farol, apaga memória. O povo dos Faróis não foi destruído — foi ESQUECIDO, um farol por vez. Pergunte em Auralis quem lucra com esquecimento.',
      },
    ]);
    return;
  }
  if (npc.id === 'explorador') {
    if (!state.side.tomeReward) {
      state.side.tomeReward = true;
      state.inv['Moeda Antiga'] = (state.inv['Moeda Antiga'] || 0) + 1;
      openDialogue([
        {
          name: 'Explorador Tomé',
          img: 'tatsuya-expr-surprised',
          text: 'Uma portadora da Semente, aqui no fim do mundo?! Eu escavo este observatório há anos e só achei poeira e esta Moeda Antiga. Tome — com você, ela tem mais futuro.',
        },
        {
          name: 'Explorador Tomé',
          img: 'tatsuya-expr-neutral',
          text: 'Os cristais estelares do pátio abrem o selo do Grifo. Acenda os três e prepare-se: ele mergulha como um raio e o vento dele empurra.',
        },
      ]);
      toast('🪙 O Explorador Tomé te deu uma Moeda Antiga!', 3200);
      updateHUD();
    } else {
      openDialogue([
        {
          name: 'Explorador Tomé',
          img: 'tatsuya-expr-smile',
          text: 'Três cristais estelares, selo aberto, Grifo enfrentado. Simples de dizer, né? Boa sorte lá dentro.',
        },
      ]);
    }
    return;
  }
  if (npc.id === 'bibliotecaria') {
    openDialogue([
      {
        name: 'Bibliotecária Sábia',
        img: 'yume-expr-neutral',
        text: 'A Biblioteca de Auralis guarda o que restou dos registros dos Construtores. Eles ergueram os Faróis para segurar o equilíbrio entre água, pedra e vento — e selaram algo embaixo DESTA cidade.',
      },
      {
        name: 'Bibliotecária Sábia',
        img: 'yume-expr-sad',
        text: 'Os últimos registros param no meio de uma frase: “quando os faróis dormirem, o que está embaixo…” — o resto da página foi arrancado. Há muito tempo. Por alguém.',
      },
    ]);
    return;
  }
  if (npc.id === 'conselheiro') {
    const lit = (state.beacons.water ? 1 : 0) + (state.beacons.rock ? 1 : 0) + (state.beacons.wind ? 1 : 0);
    if (lit >= 3)
      openDialogue([
        {
          name: 'Conselheiro Aurélio',
          img: 'tatsuya-expr-happy',
          text: 'Os três Faróis acesos! A cidade inteira sente no peito. Vá ao Grande Portão, ao norte da praça — ele está… reagindo à sua Semente.',
        },
      ]);
    else
      openDialogue([
        {
          name: 'Conselheiro Aurélio',
          img: 'tatsuya-expr-neutral',
          text: `Bem-vinda à Torre do Conselho, portadora. Faróis restaurados: ${lit} de 3. Enquanto eles dormem, Auralis segura as pontas — mas a névoa já lambe nossas muralhas.`,
        },
      ]);
    return;
  }
  if (npc.id === 'curadora') {
    const raros = ['Coração do Lago', 'Pérola do Rio', 'Selo dos Sussurros'].filter(
      (k) => (state.inv[k] || 0) > 0,
    );
    if (raros.length)
      openDialogue([
        {
          name: 'Curadora do Museu',
          img: 'lari-expr-surprised',
          text: `Isso na sua mochila… ${raros.join(', ')}?! Peças que o museu procura há décadas! Não venda por aí — quem carrega história, carrega responsabilidade.`,
        },
      ]);
    else
      openDialogue([
        {
          name: 'Curadora do Museu',
          img: 'lari-expr-smile',
          text: 'O Museu de Relíquias aceita doações de artefatos antigos: corações de lago, pérolas de rio, selos de caverna… O mundo guarda tesouros em lugares que ninguém olha duas vezes.',
        },
      ]);
    return;
  }
  if (npc.id === 'viajanteA') {
    openDialogue([
      {
        name: 'Viajante de Auralis',
        img: 'tatsuya-expr-smile',
        text: 'Vim de Miralume a pé: vale, rio, lago, mina, galerias, montanhas, a ponte do vento… O mundo ficou GRANDE, reparou? E dizem que ainda tem ilha que só aparece para quem resolve o mecanismo do lago.',
      },
    ]);
    return;
  }
  if (npc.id === 'yume') {
    if (state.quest === 'talk-yume') {
      state.quest = 'flowers';
      updateObjective();
      openDialogue([
        {
          name: 'Yume',
          img: 'yume-expr-sad',
          text: 'Lia! Que bom que você chegou. As Flores de Elarien sumiram da praça... sem elas, a vila perde a luz do pôr do sol.',
        },
        { name: 'Lia', img: 'lia-expr-surprised', text: 'Sumiram? Eu vou procurar! Quantas são?' },
        {
          name: 'Yume',
          img: 'yume-expr-neutral',
          text: 'São 3 flores cor-de-rosa, escondidas pela vila. Aperte E perto delas para colher. Cuidado com os slimes!',
        },
        { name: 'Lia', img: 'lia-expr-happy', text: 'Pode deixar! A coruja e eu vamos achar todas.' },
      ]);
    } else if (state.quest === 'flowers') {
      openDialogue([
        {
          name: 'Yume',
          img: 'yume-expr-smile',
          text: `Você já achou ${state.flowers} de 3 flores. Elas brilham cor-de-rosa — procure perto do trigo, do ferreiro e das casas!`,
        },
      ]);
    } else if (state.quest === 'talk-tatsuya') {
      openDialogue([
        {
          name: 'Yume',
          img: 'yume-expr-happy',
          text: 'Você conseguiu! Agora fale com o Tatsuya, perto da casa da direita. Ele guarda o caminho da floresta.',
        },
      ]);
    } else {
      openDialogue([
        {
          name: 'Yume',
          img: 'yume-expr-smile',
          text: 'A vila voltou a brilhar graças a você, Lia. Boa sorte no templo!',
        },
      ]);
    }
  }
  if (npc.id === 'tatsuya') {
    if (state.quest === 'talk-tatsuya') {
      state.quest = 'torches';
      state.talkedTatsuya = true;
      updateObjective();
      openDialogue([
        {
          name: 'Tatsuya',
          img: 'tatsuya-expr-smug',
          text: 'Então você trouxe as 3 flores. Impressionante, Lia.',
        },
        {
          name: 'Tatsuya',
          img: 'tatsuya-expr-neutral',
          text: 'O caminho da floresta está aberto, mas as tochas se apagaram. Só o pio da sua coruja acende elas — aperte Q perto de cada tocha.',
        },
        { name: 'Lia', img: 'lia-expr-happy', text: 'A coruja adora isso! Vamos acender as 3 tochas.' },
      ]);
      toast('🌲 Caminho para a Floresta Sussurrante aberto!');
    } else if (state.quest === 'flowers' || state.quest === 'talk-yume') {
      openDialogue([
        {
          name: 'Tatsuya',
          img: 'tatsuya-expr-neutral',
          text: 'Fale primeiro com a Yume. Ela está preocupada com as flores.',
        },
      ]);
    } else {
      openDialogue([
        {
          name: 'Tatsuya',
          img: 'tatsuya-expr-neutral',
          text: 'As tochas da floresta precisam da sua coruja. E no templo... procure os cristais do Guardião Ancestral.',
        },
      ]);
    }
  }
}

/* ---------------- Interação ---------------- */
function scene(key) {
  if(state.side['scene_'+key])return;
  state.side['scene_'+key]=true;
  if(runtime.dialogue) runtime.dialogue.push(...scenes[key]);
  else openDialogue([...scenes[key]]);
  saveGame();
}
function skipScene(){
  if(!runtime.dialogue)return;
  clearInterval(runtime.typeTimer);
  runtime.typing=false;
  runtime.dlgIdx=runtime.dialogue.length-1;
  advanceDialogue();
}
$('skip-scene').onclick=e=>{e.stopPropagation();skipScene()};
