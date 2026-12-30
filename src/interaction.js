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
  if(ex.req==='waterRoad'&&!state.beacons.water)return ptBR.interaction_restaure_o_farol_das_aguas;
  if(ex.req==='bells'&&!(state.side.lowBell&&state.side.highBell))return ptBR.interaction_toque_os_sinos_da_cheia;
  if(ex.req==='reflection'&&!(state.choices.tide&&state.side.lowBell&&state.side.highBell))return ptBR.interaction_resolva_a_mare_na_varzea;
  if (ex.req === 'plot' || ex.req === 'archive' || ex.req === 'garden') return barrier();
  if (ex.req === 'beaconWind' && !Object.values(state.beacons).every(Boolean))
    return ptBR.interaction_acenda_os_tres_farois_do;
  if (ex.req === 'vault' && (!state.side.sylwen || !state.seed || !Object.values(state.beacons).every(Boolean)))
    return ptBR.interaction_restaure_os_farois_e_consulte;
  if (ex.to === 'cripta' && runtime.pendingAncestral) return ptBR.interaction_escute_o_guardiao_antes_de;
  if (!ex.req) return null;
  if (ex.req === 'seed' && !state.seed)
    return ptBR.interaction_uma_barreira_de_raizes_antigas;
  if (ex.req === 'ancestral' && !state.bossDead)
    return ptBR.interaction_a_porta_atras_do_altar;
  if (ex.req === 'criptaSecret' && !(state.side && state.side.criptaSecret))
    return ptBR.interaction_a_parede_aqui_e_lisa;
  if (ex.req === 'ilhaOpen' && !(state.side && state.side.ilhaOpen))
    return ptBR.interaction_a_agua_cobre_os_degraus;
  if (ex.req === 'beaconWind' && !(state.beacons && state.beacons.wind))
    return ptBR.interaction_o_caminho_para_auralis_e;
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
    if (state.quest === 'talk-yume') return toast(ptBR.interaction_fale_com_yume_antes_de);
    flagList('flowers').push(t.i);
    state.flowers++;
    state.inv['Flor de Elarien']++;
    sfx.flower();
    toast(tr307(ptBR.interaction_flor_de_elarien_coletada, state.flowers));
    if (state.flowers >= 3) {
      state.quest = 'talk-tatsuya';
      scene('fio');
      toast(ptBR.interaction_todas_as_flores_fale_com, 3500);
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
      toast(tr307(ptBR.interaction_bau_aberto_moedas_pocao_e, c.coins, c.item), 3400);
    } else toast(tr307(ptBR.interaction_bau_aberto_moedas_e_pocao, c.coins));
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
    $('rest-art').classList.toggle('solo', !!travelers[state.activeChar]);
    $('rest-art').src = travelers[state.activeChar]?travelerStill(state.activeChar).toDataURL():state.activeChar === 'lari' ? IMG.moves15.toDataURL() : 'assets/lia-duo-rest.png';
    $('rest-screen').classList.remove('hidden');
    toast(saved ? ptBR.interaction_vida_e_energia_restauradas_jornada : ptBR.interaction_descanso_sem_gravacao_exporte_pelo);
    updateHUD();
    saveGame();
    return;
  }
  if (t.kind === 'torch') {
    toast(ptBR.interaction_com_lia_use_q_ou);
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
      openDialogue([{ name: ptBR.interaction_inscricao_antiga, img: 'lia-expr-normal', text: s.text }]);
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
      const nome = s.label || ptBR.interaction_lanterna_antiga;
      if (state.side[key] >= s.need) {
        state.side[s.openFlag] = true;
        sfx.level();
        state.shake = Math.max(state.shake, 0.3);
        toast(tr307(ptBR.interaction_acesa_um_caminho_secreto_se, nome, s.need, s.need), 3800);
      } else toast(tr307(ptBR.interaction_acesa, nome, state.side[key], s.need));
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
      openDialogue([{ name: ptBR.interaction_mecanismo_antigo, img: 'lia-expr-surprised', text: s.text }]);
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
            text: ptBR.interaction_o_altar_do_sol_algo,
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
            text: ptBR.interaction_a_semente_de_elarien_o,
          },
          {
            name: 'Lia',
            img: 'lia-expr-happy',
            text: ptBR.interaction_nova_missao_o_despertar_dos,
          },
        ]);
      } else toast(ptBR.interaction_a_semente_de_elarien_pulsa);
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
        toast(ptBR.interaction_pedra_runica_acesa_o_selo, 3600);
      else toast(tr307(ptBR.interaction_pedra_runica_acesa, state.runesLit));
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
        toast('✦ ' + (s.msg || ptBR.interaction_voce_encontrou + s.item), 3800);
      } else {
        state.fragments++;
        state.inv['Fragmento de Elarien']++;
        toast(ptBR.interaction_fragmento_da_reliquia_solar_encontrado, 3600);
      }
      updateObjective();
      updateHUD();
      return;
    }
    if (s.kind === 'crystal') {
      const order = ['amber', 'blue', 'green'];
      const on = flagList('crystalsOn');
      if (on.includes(s.color)) {
        toast(ptBR.interaction_este_cristal_ja_esta_aceso);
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
          tr307(ptBR.interaction_cristal_aceso, s.color === 'amber' ? 'âmbar' : s.color === 'blue' ? 'azul' : 'verde', state.crystalSeq.length),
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
              text: ptBR.interaction_as_runas_do_chao_acenderam,
            },
          ]);
          toast(ptBR.interaction_o_enigma_dos_tres_cristais, 4000);
        }
      } else {
        state.crystalSeq = [];
        const f = runtime.flags[state.area];
        if (f) f.crystalsOn = [];
        state.shake = 0.35;
        sfx.hurt();
        toast(ptBR.interaction_ordem_errada_os_cristais_se, 3600);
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
          text: ptBR.interaction_o_caminho_esta_fechado_por,
        },
      ]);
      return;
    }
    if (state.area === 'village' && !state.lariMet)
      return toast(ptBR.interaction_encontre_lari_nos_campos_a);
    if (
      state.area === 'forest' &&
      a.portal.to === 'templepath' &&
      !['temple', 'boss', 'done', 'beacons'].includes(state.quest)
    ) {
      openDialogue([
        {
          name: 'Lia',
          img: 'lia-expr-confused',
          text: ptBR.interaction_o_portal_do_templo_ainda,
        },
      ]);
      return;
    }
    if (state.area === 'templepath' && a.portal.to === 'temple' && state.runesLit < 3) {
      openDialogue([
        {
          name: 'Lia',
          img: 'lia-expr-confused',
          text: ptBR.interaction_a_porta_do_templo_esta,
        },
      ]);
      return;
    }
    saveGame();
    if (a.portal.to === 'village') {
      enterArea('village', { x: 1800, y: 540 });
      if(state.lariMet)scene('sino');
      toast(ptBR.interaction_de_volta_a_vila_do);
    } else if (a.portal.to === 'forest') {
      enterArea('forest');
      toast(ptBR.interaction_voce_entrou_na_floresta_sussurrante);
    } else if (a.portal.to === 'templepath') {
      enterArea('templepath');
      toast(ptBR.interaction_voce_chegou_ao_caminho_do);
      if (state.quest === 'temple') {
        openDialogue([
          {
            name: 'Lia',
            img: 'lia-expr-surprised',
            text: ptBR.interaction_olha_so_um_templo_antigo,
          },
          {
            name: 'Lia',
            img: 'lia-expr-normal',
            text: ptBR.interaction_missao_o_segredo_de_elarien,
          },
        ]);
      }
    } else if (a.portal.to === 'temple') {
      if (state.quest !== 'done' && state.quest !== 'beacons') state.quest = 'boss';
      enterArea('temple');
      toast(ptBR.interaction_voce_entrou_no_interior_do);
      sfx.boss();
      openDialogue([
        {
          name: 'Lia',
          img: 'lia-expr-surprised',
          text: ptBR.interaction_o_salao_do_sol_antigo,
        },
      ]);
    }
    return;
  }
  if (t.kind === 'portal2' && a.portal2.to === 'forest') {
    saveGame();
    enterArea('forest', { x: 1643, y: 430 });
    toast(ptBR.interaction_de_volta_a_floresta_sussurrante);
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
          text: ptBR.interaction_a_trilha_do_leste_esta,
        },
      ]);
      return;
    }
    saveGame();
    enterArea('campos');
    toast(ptBR.interaction_voce_chegou_aos_campos_de);
    if (!state.lariMet)
      openDialogue([
        {
          name: 'Lia',
          img: 'lia-expr-surprised',
          text: ptBR.interaction_que_lugar_lindo_um_rio,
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
    toast(ptBR.interaction_voce_chegou + areaDef().name, 3000);
    if (ex.req === 'vault' && !state.side.firstGate) {
      state.side.firstGate = true;
      openDialogue([
        {
          name: ptBR.interaction_sylwen,
          img: 'face0',
          text: ptBR.interaction_agua_rocha_vento_a_quarta,
        },
        {
          name: 'Lia',
          img: 'lia-expr-surprised',
          text: ptBR.interaction_o_portao_abriu_consigo_ouvir,
        },
      ]);
    }
    if (ex.to === 'vale' && !state.side.valeIntro) {
      state.side.valeIntro = true;
      openDialogue([
        {
          name: 'Lia',
          img: 'lia-expr-surprised',
          text: ptBR.interaction_a_nevoa_cobre_tudo_mas,
        },
      ]);
    }
    if (ex.to === 'auralis' && !state.side.auralisIntro) {
      state.side.auralisIntro = true;
      openDialogue([
        {
          name: 'Lia',
          img: 'lia-expr-surprised',
          text: ptBR.interaction_auralis_torres_de_pedra_sobre,
        },
      ]);
    }
    return;
  }
}
