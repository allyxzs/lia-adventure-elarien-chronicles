'use strict';
function nearestInteractable() {
  if (runtime.arena) return null;
  const a = areaDef();
  const d = (x, y) => Math.hypot(state.x - x, state.y - y);
  const nearExit = a.exits?.findIndex(ex =>
    doorLink(a,ex) ? closeToDoor(ex,false) : d(ex.x,ex.y)<49);
  if (nearExit >= 0) return { kind: 'exit', i: nearExit };
  let pick=null, best=Infinity;
  for(const npc of areaNPCs()){
    const r=distance(npc,state);
    if(r<70&&r<best){best=r;pick={kind:'npc',npc}}
  }
  for(const [i,chest] of (a.chests||[]).entries()){
    const r=distance(chest,state);
    if(r<65 && r<best && !flagList('chests').includes(i)){best=r;pick={kind:'chest',i}}
  }
  if(pick)return pick;
  for (let i = 0; i < (a.flowers || []).length; i++)
    if (!flagList('flowers').includes(i) && d(a.flowers[i].x, a.flowers[i].y) < 60)
      return { kind: 'flower', i };
  if (a.campfire && d(a.campfire.x, a.campfire.y) < 75) return { kind: 'campfire' };
  if (a.torches)
    for (let i = 0; i < a.torches.length; i++)
      if (!flagList('torches').includes(i) && d(a.torches[i].x, a.torches[i].y) < 70)
        return { kind: 'torch', i, lit: false };
  if (a.sites)
    for (let i = 0; i < a.sites.length; i++) {
      const s = a.sites[i];
      if (s.kind === 'crystal') {
        if (d(s.x, s.y) < 75) return { kind: 'site', i };
      } else if (!flagList('sites').includes(i) && d(s.x, s.y) < 70) return { kind: 'site', i };
    }
  if (a.portal && d(a.portal.x, a.portal.y) < 70) return { kind: 'portal' };
  if (a.portal2 && d(a.portal2.x, a.portal2.y) < 70) return { kind: 'portal2' };
  if (a.exits)
    for (let i = 0; i < a.exits.length; i++) {
      const ex = a.exits[i];
      if (!doorLink(a,ex) && d(ex.x, ex.y) < 72) return { kind: 'exit', i };
    }
  const stop=fieldMarker();
  if(stop&&distance(stop.p,state)<85&&clearLine(state,stop.p))return {kind:'field',route:stop.q};
  return null;
}
/* Requisitos das saídas da expansão: cada trava tem nome e explicação —
   nada de transição aleatória ou porta que abre sem motivo. */
function exitLockReason(ex) {
  if(ex.req==='waterRoad'&&!state.beacons.water)return 'Restaure o Farol das Águas.';
  if(ex.req==='bells'&&!(state.side.lowBell&&state.side.highBell))return 'Toque os sinos da cheia e da vazante.';
  if(ex.req==='reflection'&&!(state.choices.tide&&state.side.lowBell&&state.side.highBell))return 'Resolva a maré na Várzea dos Sinos, a sudoeste do Lago, e decida o destino dos barcos.';
  if (ex.req === 'plot' || ex.req === 'archive' || ex.req === 'garden') return barrier();
  if (ex.req === 'beaconWind' && !Object.values(state.beacons).every(Boolean))
    return 'Acenda os três faróis do lago, da mina e do observatório.';
  if (ex.req === 'vault' && (!state.side.sylwen || !state.seed || !Object.values(state.beacons).every(Boolean)))
    return 'Restaure os faróis e consulte Sylwen na Biblioteca, além dos Jardins.';
  if (ex.to === 'cripta' && runtime.pendingAncestral) return 'Escute o Guardião antes de sair.';
  if (!ex.req) return null;
  if (ex.req === 'seed' && !state.seed)
    return 'Uma barreira de raízes antigas bloqueia o caminho. A Semente de Elarien — entregue pelo Guardião Ancestral — faria as raízes se abrirem…';
  if (ex.req === 'ancestral' && !state.bossDead)
    return 'A porta atrás do altar está selada pelo próprio Guardião Ancestral. Ele precisa cair primeiro.';
  if (ex.req === 'criptaSecret' && !(state.side && state.side.criptaSecret))
    return 'A parede aqui é lisa demais… mas há um cristal antigo brilhando na cripta. A Semente reage a cristais assim.';
  if (ex.req === 'ilhaOpen' && !(state.side && state.side.ilhaOpen))
    return 'A água cobre os degraus da ilha. O mecanismo antigo da ilha central do lago deve baixar o nível da água…';
  if (ex.req === 'beaconWind' && !(state.beacons && state.beacons.wind))
    return 'O caminho para Auralis é guardado pelo vento do Observatório. Enquanto o Farol dos Ventos estiver apagado, as rajadas fecham a passagem.';
  return null;
}
function interact() {
  if(runtime.passage || skipBossIntro())return;
  if (runtime.dialogue) {
    advanceDialogue();
    return;
  }
  if(areaDef().expedition && useTide(false))return;
  if(state.area==='lago'&&distance(state,{x:411,y:1053})<94)return fishing();
  const t = nearestInteractable();
  if (!t) return;
  const a = areaDef();
  if(t.kind==='exit' && doorLink(a,a.exits[t.i]))return crossDoor(a.exits[t.i]);
  runtime.pickup = ['flower', 'chest', 'site'].includes(t.kind);
  runtime.gestureKind = t.kind;
  runtime.gesture = 0.35;
  sfx.torch();
  if(t.kind==='field')return fieldSurvey(t.route);
  if (t.kind === 'npc') {
    if(fieldReport(t.npc)||gardenReward(t.npc))return;
    plotTalk(t.npc);
    return;
  }
  if (t.kind === 'flower') {
    if (state.quest === 'talk-yume') return toast('Fale com Yume antes de colher as flores.');
    flagList('flowers').push(t.i);
    state.flowers++;
    state.inv['Flor de Elarien']++;
    sfx.flower();
    toast(`🌸 Flor de Elarien coletada! (${state.flowers}/3)`);
    if (state.flowers >= 3) {
      state.quest = 'talk-tatsuya';
      scene('fio');
      toast('🌸 Todas as flores! Fale com Tatsuya para abrir a floresta.', 3500);
    }
    updateObjective();
    updateHUD();
    saveGame();
    return;
  }
  if (t.kind === 'chest') {
    flagList('chests').push(t.i);
    const c = a.chests[t.i];
    state.coins += c.coins;
    state.inv['Moeda de Elarien'] += c.coins;
    state.potions++;
    state.inv['Poção de cura']++;
    sfx.coin();
    if (c.item) {
      state.inv[c.item] = (state.inv[c.item] || 0) + 1;
      toast(`🧰 Baú aberto! +${c.coins} moedas, +1 poção e ✦ ${c.item}!`, 3400);
    } else toast(`🧰 Baú aberto! +${c.coins} moedas e +1 poção de cura!`);
    updateHUD();
    saveGame();
    return;
  }
  if (t.kind === 'campfire') {
    state.hp = state.maxHp;
    state.energy = state.maxEnergy;
    const saved = saveGame();
    sfx.heal();
    // DESCANSO DA DUPLA: mostra a arte nova da Lia e da corujinha deitadas
    runtime.resting = true;
    resetKeys();
    $('garden-rest').hidden = !(state.lariMet && camps[state.area] && !planted(state.area));
    $('rest-art').src = travelers[state.activeChar]?IMG[state.activeChar+0].toDataURL():state.activeChar === 'lari' ? IMG.moves15.toDataURL() : 'assets/lia-duo-rest.png';
    $('rest-screen').classList.remove('hidden');
    toast(saved ? 'Vida e energia restauradas. Jornada salva.' : 'Descanso sem gravação. Exporte pelo menu.');
    updateHUD();
    saveGame();
    return;
  }
  if (t.kind === 'torch') {
    toast('Com Lia, use Q ou o botão da coruja junto à tocha.');
    return;
  }
  if (t.kind === 'site') {
    const s = a.sites[t.i];
    if (s.kind === 'sign') {
      if (s.flag) state.side[s.flag] = true; // ex.: o mirante do Vale, para a missão do Cartógrafo
      if (s.seedGlow && state.seed) {
        burst(s.x, s.y - 16, '#a8f07a', 16);
        sfx.torch();
      }
      openDialogue([{ name: 'Inscrição antiga', img: 'lia-expr-normal', text: s.text }]);
      return;
    }
    if (s.kind === 'lantern') {
      // LANTERNAS DO BOSQUE / CRISTAIS ESTELARES: acender todos abre o
      // segredo (gateFlag) da área — clareira do bosque, arena do Grifo
      flagList('sites').push(t.i);
      const key = s.countFlag;
      state.side[key] = (state.side[key] || 0) + 1;
      sfx.torch();
      burst(s.x, s.y - 20, '#ffe98a', 18);
      burst(s.x, s.y - 20, '#7ee7ff', 8);
      const nome = s.label || 'Lanterna antiga';
      if (state.side[key] >= s.need) {
        state.side[s.openFlag] = true;
        sfx.level();
        state.shake = Math.max(state.shake, 0.3);
        toast(`✨ ${nome} acesa (${s.need}/${s.need}) — um caminho secreto se revelou!`, 3800);
      } else toast(`🏮 ${nome} acesa! (${state.side[key]}/${s.need})`);
      updateObjective();
      updateHUD();
      return;
    }
    if (s.kind === 'mech') {
      flagList('sites').push(t.i);
      state.side[s.flag] = true;
      sfx.level();
      burst(s.x, s.y - 18, '#7ee7ff', 20);
      burst(s.x, s.y - 18, '#ffd23a', 10);
      openDialogue([{ name: 'Mecanismo antigo', img: 'lia-expr-surprised', text: s.text }]);
      updateObjective();
      updateHUD();
      return;
    }
    if (s.kind === 'seedgift') {
      if (!state.bossDead) {
        openDialogue([
          {
            name: 'Lia',
            img: 'lia-expr-confused',
            text: 'O altar do sol… algo pequeno e verde pulsa embaixo do cristal do Guardião. Ele ainda guarda este lugar.',
          },
        ]);
        return;
      }
      flagList('sites').push(t.i);
      if (!state.seed) {
        state.seed = true;
        state.inv['Semente de Elarien'] = 1;
        state.quest = 'beacons';
        sfx.level();
        burst(s.x, s.y - 10, '#a8f07a', 24);
        openDialogue([
          {
            name: 'Lia',
            img: 'lia-expr-surprised',
            text: 'A Semente de Elarien! O Guardião a deixou no altar, junto da inscrição dos Três Faróis: das Águas, da Rocha e dos Ventos.',
          },
          {
            name: 'Lia',
            img: 'lia-expr-happy',
            text: 'Nova missão: O Despertar dos Três Faróis. E a porta atrás do altar se abriu — uma cripta, sob as raízes!',
          },
        ]);
      } else toast('🌱 A Semente de Elarien pulsa, apontando para os faróis apagados.');
      updateObjective();
      updateHUD();
      return;
    }
    if (s.kind === 'seal') return seal(s);
    if (s.kind === 'rune') {
      flagList('sites').push(t.i);
      state.runesLit++;
      sfx.torch();
      burst(s.x, s.y - 20, '#7ee7ff', 18);
      burst(s.x, s.y - 20, '#ffd23a', 10);
      if (state.runesLit >= 3)
        toast('🔆 Pedra rúnica acesa! (3/3) — o selo da porta do templo se desfez!', 3600);
      else toast(`🔆 Pedra rúnica acesa! (${state.runesLit}/3)`);
      updateObjective();
      updateHUD();
      return;
    }
    if (s.kind === 'relic') {
      flagList('sites').push(t.i);
      sfx.level();
      burst(s.x, s.y, '#ffd23a', 20);
      if (s.item) {
        // colecionáveis da expansão: entram na MESMA mochila
        state.inv[s.item] = (state.inv[s.item] || 0) + 1;
        toast('✦ ' + (s.msg || 'Você encontrou: ' + s.item), 3800);
      } else {
        state.fragments++;
        state.inv['Fragmento de Elarien']++;
        toast('💠 Fragmento da Relíquia Solar encontrado! Um pedaço do sol antigo de Elarien.', 3600);
      }
      updateObjective();
      updateHUD();
      return;
    }
    if (s.kind === 'crystal') {
      const order = ['amber', 'blue', 'green'];
      const on = flagList('crystalsOn');
      if (on.includes(s.color)) {
        toast('🔮 Este cristal já está aceso.');
        return;
      }
      const expect = order[state.crystalSeq.length];
      if (s.color === expect) {
        state.crystalSeq.push(s.color);
        on.push(s.color);
        sfx.torch();
        burst(s.x, s.y - 26, '#ffffff', 14);
        burst(s.x, s.y - 26, s.color === 'amber' ? '#ffb43c' : s.color === 'blue' ? '#5aa0ff' : '#50e68c', 16);
        toast(
          `🔮 Cristal ${s.color === 'amber' ? 'âmbar' : s.color === 'blue' ? 'azul' : 'verde'} aceso! (${state.crystalSeq.length}/3)`,
        );
        if (state.crystalSeq.length >= 3) {
          state.doorOpen = true;
          sfx.level();
          state.shake = 0.5;
          burst(1152, 520, '#ffd23a', 30);
          openDialogue([
            {
              name: 'Lia',
              img: 'lia-expr-surprised',
              text: 'As runas do chão acenderam... a Porta Ancestral se abriu! Algo enorme dorme além dela.',
            },
          ]);
          toast('🏛️ O Enigma dos Três Cristais foi resolvido! A Porta Ancestral se abriu!', 4000);
        }
      } else {
        state.crystalSeq = [];
        const f = runtime.flags[state.area];
        if (f) f.crystalsOn = [];
        state.shake = 0.35;
        sfx.hurt();
        toast('💥 Ordem errada! Os cristais se apagaram. A inscrição da porta guarda a ordem certa.', 3600);
      }
      updateObjective();
      updateHUD();
      return;
    }
    return;
  }
  if (t.kind === 'portal') {
    if (
      state.area === 'village' &&
      !villageReady()
    ) {
      openDialogue([
        {
          name: 'Lia',
          img: 'lia-expr-confused',
          text: 'O caminho está fechado por uma barreira mágica... Preciso resolver a missão da vila primeiro.',
        },
      ]);
      return;
    }
    if (state.area === 'village' && !state.lariMet)
      return toast('Encontre Lari nos Campos, a leste, primeiro.');
    if (
      state.area === 'forest' &&
      a.portal.to === 'templepath' &&
      !['temple', 'boss', 'done', 'beacons'].includes(state.quest)
    ) {
      openDialogue([
        {
          name: 'Lia',
          img: 'lia-expr-confused',
          text: 'O portal do templo ainda está selado. Acenda as 3 tochas da floresta com a coruja (Q).',
        },
      ]);
      return;
    }
    if (state.area === 'templepath' && a.portal.to === 'temple' && state.runesLit < 3) {
      openDialogue([
        {
          name: 'Lia',
          img: 'lia-expr-confused',
          text: 'A porta do templo está selada por runas antigas. Acenda as 3 pedras rúnicas do caminho (E) para desfazer o selo.',
        },
      ]);
      return;
    }
    saveGame();
    if (a.portal.to === 'village') {
      enterArea('village', { x: 1800, y: 540 });
      if(state.lariMet)scene('sino');
      toast('🌇 De volta à Vila do Pôr do Sol!');
    } else if (a.portal.to === 'forest') {
      enterArea('forest');
      toast('🌲 Você entrou na Floresta Sussurrante!');
    } else if (a.portal.to === 'templepath') {
      enterArea('templepath');
      toast('🏛️ Você chegou ao Caminho do Templo!');
      if (state.quest === 'temple') {
        openDialogue([
          {
            name: 'Lia',
            img: 'lia-expr-surprised',
            text: 'Olha só... um templo antigo escondido além da floresta! As pedras do caminho têm runas apagadas.',
          },
          {
            name: 'Lia',
            img: 'lia-expr-normal',
            text: 'Missão: O Segredo de Elarien. Vou explorar o caminho, acender as pedras rúnicas e descobrir o que o templo guarda.',
          },
        ]);
      }
    } else if (a.portal.to === 'temple') {
      if (state.quest !== 'done' && state.quest !== 'beacons') state.quest = 'boss';
      enterArea('temple');
      toast('⛩️ Você entrou no Interior do Templo de Elarien...');
      sfx.boss();
      openDialogue([
        {
          name: 'Lia',
          img: 'lia-expr-surprised',
          text: 'O salão do sol antigo... Três cristais dormem nos pedestais, e uma porta ancestral guarda o alto do templo.',
        },
      ]);
    }
    return;
  }
  if (t.kind === 'portal2' && a.portal2.to === 'forest') {
    saveGame();
    enterArea('forest', { x: 1643, y: 430 });
    toast('🌲 De volta à Floresta Sussurrante!');
    return;
  }
  if (t.kind === 'portal2') {
    // TRILHA DO LESTE → MAPA 2: só abre com TODAS as missões do mapa 1
    // completas (as 3 flores da Yume + falar com o Tatsuya).
    const unlocked = villageReady() || state.lariMet;
    if (!unlocked) {
      openDialogue([
        {
          name: 'Lia',
          img: 'lia-expr-confused',
          text: 'A trilha do leste está fechada por uma barreira mágica... Ela só se abre quando eu terminar as missões da vila: colher as 3 Flores de Elarien e falar com o Tatsuya.',
        },
      ]);
      return;
    }
    saveGame();
    enterArea('campos');
    toast('🌻 Você chegou aos Campos de Elarien!');
    if (!state.lariMet)
      openDialogue([
        {
          name: 'Lia',
          img: 'lia-expr-surprised',
          text: 'Que lugar lindo! Um rio com ponte, barracas, uma fazenda com ovelhinhas... e tem alguém perto da barraca vermelha!',
        },
      ]);
    return;
  }
  if (t.kind === 'exit') {
    // SAÍDAS DA EXPANSÃO: destino e ponto de chegada declarados na def
    // da área — a Lia sempre nasce em terra firme, fora de obstáculos.
    const ex = a.exits[t.i];
    const lock = exitLockReason(ex);
    if (lock) {
      openDialogue([{ name: 'Lia', img: 'lia-expr-confused', text: lock }]);
      return;
    }
    if (ex.req === 'vault') state.side.greatGate = true;
    saveGame();
    enterArea(ex.to, { x: ex.sx, y: ex.sy });
    toast('🗺️ Você chegou: ' + areaDef().name, 3000);
    if (ex.req === 'vault' && !state.side.firstGate) {
      state.side.firstGate = true;
      openDialogue([
        {
          name: 'Sylwen',
          img: 'face0',
          text: 'Água, rocha, vento. A quarta chave sempre foi uma testemunha. Quando você leu os nomes em voz alta, a cidade se lembrou.',
        },
        {
          name: 'Lia',
          img: 'lia-expr-surprised',
          text: 'O Portão abriu! Consigo ouvir as engrenagens debaixo dos nossos pés.',
        },
      ]);
    }
    if (ex.to === 'vale' && !state.side.valeIntro) {
      state.side.valeIntro = true;
      openDialogue([
        {
          name: 'Lia',
          img: 'lia-expr-surprised',
          text: 'A névoa cobre tudo… mas olha: trilhas, um rio, ruínas antigas — e fumaça de vila a leste. O mundo é muito maior do que eu imaginava!',
        },
      ]);
    }
    if (ex.to === 'auralis' && !state.side.auralisIntro) {
      state.side.auralisIntro = true;
      openDialogue([
        {
          name: 'Lia',
          img: 'lia-expr-surprised',
          text: 'Auralis… torres de pedra sobre ruínas de uma civilização inteira. Dizem que aqui embaixo dorme algo maior que os três Faróis.',
        },
      ]);
    }
    return;
  }
}
