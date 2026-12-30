'use strict';
function objectiveText() {
  // SAGA DOS TRÊS FARÓIS (expansão): objetivos por região + o contador de faróis
  const NB = {
    cripta: ptBR.story_dialogo_explore_a_cripta_das_raizes_e_saia_pelo,
    vale: ptBR.story_dialogo_atravesse_o_vale_das_brumas_miralume_fica_a,
    miralume: ptBR.story_dialogo_descanse_em_miralume_fale_com_a_ancia_e,
    rota: ptBR.story_dialogo_cruze_a_rota_do_rio_prateado_rumo_ao,
    lago: ptBR.story_dialogo_derrote_o_guardiao_das_mares_no_santuario_nordeste,
    bosque: ptBR.story_dialogo_bosque_das_lanternas_acenda_as_lanternas_e_revele,
    mina: ptBR.story_dialogo_mina_de_cristal_abra_a_porta_mecanica_e,
    galerias: ptBR.story_dialogo_atravesse_as_galerias_profundas_rumo_as_montanhas_do,
    montanhas: ptBR.story_dialogo_suba_as_montanhas_do_eco_ate_a_ponte,
    ponte: ptBR.story_dialogo_atravesse_a_ponte_dos_ventos_nas_janelas_de,
    observatorio: ptBR.story_dialogo_acenda_os_cristais_estelares_e_derrote_o_grifo,
    auralis: ptBR.story_dialogo_auralis_visite_a_cidade_e_com_os_farois,
    caverna: ptBR.story_dialogo_caverna_dos_sussurros_procure_o_filhote_perdido_da,
    ilha: ptBR.story_dialogo_ilha_do_reflexo_leia_a_inscricao_antiga_e,
  };
  if (NB[state.area]) {
    const lit = (state.beacons.water ? 1 : 0) + (state.beacons.rock ? 1 : 0) + (state.beacons.wind ? 1 : 0);
    if (state.area === 'auralis' && lit >= 3 && !state.side.greatGate)
      return ptBR.story_dialogo_os_tres_farois_estao_acesos_va_ao_grande;
    if (state.area === 'lago' && state.beacons.water)
      return ptBR.story_dialogo_farol_das_aguas_restaurado_siga_pelo_tunel_nordeste;
    if (state.area === 'mina' && state.beacons.rock)
      return ptBR.story_dialogo_farol_da_rocha_restaurado_continue_pelas_galerias_profundas;
    if (state.area === 'observatorio' && state.beacons.wind)
      return ptBR.story_dialogo_farol_dos_ventos_restaurado_a_passagem_para_auralis;
    return '🎯 ' + NB[state.area] + (state.seed ? tr307(ptBR.story_dialogo_farois, lit) : '');
  }
  if (state.quest === 'beacons') {
    const lit = (state.beacons.water ? 1 : 0) + (state.beacons.rock ? 1 : 0) + (state.beacons.wind ? 1 : 0);
    if (lit >= 3) return ptBR.story_dialogo_os_tres_farois_brilham_va_a_cidade_de;
    if (state.area === 'temple')
      return ptBR.story_dialogo_a_semente_despertou_passe_pela_porta_atras_do;
    return tr307(ptBR.story_dialogo_o_despertar_dos_tres_farois_restaure_os_farois, lit);
  }
  if (state.area === 'templepath')
    return state.runesLit >= 3
      ? ptBR.story_dialogo_o_selo_caiu_entre_no_templo_de_elarien
      : ptBR.story_dialogo_o_segredo_de_elarien_acenda_as_pedras_runicas + state.runesLit + '/3)';
  if (state.area === 'temple') {
    if (state.quest === 'done') return ptBR.story_dialogo_elarien_esta_em_paz_obrigada_lia;
    if (!state.doorOpen) return ptBR.story_dialogo_resolva_o_enigma_dos_tres_cristais_ambar_azul;
    return ptBR.story_dialogo_enfrente_o_guardiao_ancestral_de_elarien;
  }
  if (state.area === 'campos') {
    if (!state.lariMet) return ptBR.story_dialogo_fale_com_a_lari_perto_da_barraca_dos;
    if (state.lariQuest === 'slimes')
      return tr307(ptBR.story_dialogo_afaste_os_slimes_roxos_da_fazenda_da_lari, state.lariSlimes);
  }
  if (state.quest === 'talk-yume') return ptBR.story_dialogo_fale_com_yume_na_vila;
  if (state.quest === 'flowers') return tr307(ptBR.story_dialogo_colete_as_flores_de_elarien, state.flowers);
  if (state.quest === 'talk-tatsuya') return ptBR.story_dialogo_fale_com_tatsuya_para_abrir_a_floresta;
  if (state.quest === 'torches') return tr307(ptBR.story_dialogo_acenda_as_tochas_com_a_coruja_q, state.torches);
  if (state.quest === 'temple') return ptBR.story_dialogo_va_ao_templo_de_elarien;
  if (state.quest === 'boss') return ptBR.story_dialogo_explore_o_templo_e_derrote_o_guardiao_ancestral;
  if (state.quest === 'done') return ptBR.story_dialogo_elarien_esta_em_paz_obrigada_lia;
  return ptBR.story_dialogo_explore_elarien;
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
    const hero=heroName();
    moment(hero+ptBR.story_dialogo_nivel+state.level,ptBR.story_dialogo_de_vida_de_energia_talento);
    if(!options.moments)toast(hero+ptBR.story_dialogo_subiu_para_o_nivel+state.level+'!',2600);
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
  $('next-line').textContent = (runtime.dlgIdx+1)+' / '+runtime.dialogue.length+'   ·   '+(options.keys.interact || 'E')+ptBR.story_dialogo_ou_toque;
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
  const portrait = [ptBR.story_dialogo_sylwen, ptBR.story_dialogo_kael, ptBR.story_dialogo_lysera, ptBR.story_dialogo_nerion, ptBR.story_dialogo_aelora, ptBR.story_dialogo_vaelthar].indexOf(line.name);
  if (portrait >= 0)
    key =
      'emotion' +
      (portrait +
        (state.won && line.name !== 'Vaelthar' ? 6 : [ptBR.story_dialogo_kael, ptBR.story_dialogo_vaelthar].includes(line.name) ? 12 : 0));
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
  const art = (line.hero && ensemble308.portrait(line.hero,line.mood)) || folk305.portrait(line) || IMG[key] || IMG['lia-expr-normal'];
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
        text: ptBR.story_dialogo_ue_uma_aventureira_com_uma_coruja_voce_veio,
      },
      {
        name: 'Lia',
        img: 'lia-expr-happy',
        text: ptBR.story_dialogo_vim_eu_sou_a_lia_estou_ajudando_a,
      },
      {
        name: 'Lari',
        img: 'lari-expr-happy',
        text: ptBR.story_dialogo_eu_sou_a_lari_cuido_da_fazenda_e,
      },
      {
        name: 'Lari',
        img: 'lari-expr-angry',
        text: ptBR.story_dialogo_so_tem_um_problema_os_slimes_roxos_invadiram,
      },
      {name:'Alice',hero:'alice',mood:'focus',text:ptBR.campo308_alice},
      {name:'Luccas',hero:'luccas',mood:'resolve',text:ptBR.campo308_luccas},
      {name:'Julia',hero:'julia',mood:'concern',text:ptBR.campo308_julia},
      {name:'Dani',hero:'dani',mood:'happy',text:ptBR.campo308_dani},
      {
        name: 'Lari',
        img: 'lari-expr-smug',
        text: ptBR.story_dialogo_eu_vou_com_voce_use_t_ou_o,
      },
      {
        name: 'Lia',
        img: 'lia-expr-happy',
        text: ptBR.story_dialogo_fechado_parceira_primeiro_vamos_afastar_slimes_roxos_da,
      },
    ]);
    toast(ptBR.story_dialogo_a_lari_entrou_para_o_grupo_aperte_t, 4200);
    updateObjective();
    updateHUD();
    return;
  }
  /* ---------- NPCs da expansão (Miralume, rota, mina, bosque, Auralis) ---------- */
  if (npc.id === 'ancia') {
    if (state.beacons.water && state.beacons.rock && state.beacons.wind) {
      openDialogue([
        {
          name: ptBR.story_dialogo_ancia_de_miralume,
          img: 'yume-expr-happy',
          text: ptBR.story_dialogo_tres_luzes_no_horizonte_de_novo_crianca_eu,
        },
      ]);
    } else if (state.seed) {
      openDialogue([
        {
          name: ptBR.story_dialogo_ancia_de_miralume,
          img: 'yume-expr-neutral',
          text: ptBR.story_dialogo_essa_sementinha_verde_na_sua_mao_eu_conheco,
        },
        {
          name: ptBR.story_dialogo_ancia_de_miralume,
          img: 'yume-expr-neutral',
          text: ptBR.story_dialogo_os_farois_foram_erguidos_por_um_povo_que,
        },
        {
          name: 'Lia',
          img: 'lia-expr-normal',
          text: ptBR.story_dialogo_lucra_com_a_nevoa_a_senhora_acha_que,
        },
        {
          name: ptBR.story_dialogo_ancia_de_miralume,
          img: 'yume-expr-sad',
          text: ptBR.story_dialogo_nevoa_natural_nao_apaga_farol_em_ordem_crianca,
        },
      ]);
    } else {
      openDialogue([
        {
          name: ptBR.story_dialogo_ancia_de_miralume,
          img: 'yume-expr-smile',
          text: ptBR.story_dialogo_bem_vinda_a_miralume_andarilha_se_veio_do,
        },
      ]);
    }
    return;
  }
  if (npc.id === 'cartografo') {
    if (state.hasMap) {
      openDialogue([
        {
          name: ptBR.story_dialogo_cartografo,
          img: 'tatsuya-expr-smile',
          text: ptBR.story_dialogo_o_mapa_esta_servindo_aperte_n_quando_se,
        },
      ]);
    } else if (state.side.cartoVista) {
      state.hasMap = true;
      state.inv['Mapa Regional'] = 1;
      sfx.level();
      openDialogue([
        {
          name: ptBR.story_dialogo_cartografo,
          img: 'tatsuya-expr-surprised',
          text: ptBR.story_dialogo_voce_foi_ao_mirante_do_vale_e_voltou,
        },
        {
          name: ptBR.story_dialogo_cartografo,
          img: 'tatsuya-expr-happy',
          text: ptBR.story_dialogo_promessa_e_promessa_tome_o_mapa_regional_antigo,
        },
      ]);
      toast(ptBR.story_dialogo_voce_recebeu_o_mapa_regional_aperte_n_para, 4200);
    } else {
      state.side.cartoQuest = true;
      openDialogue([
        {
          name: ptBR.story_dialogo_cartografo,
          img: 'tatsuya-expr-neutral',
          text: ptBR.story_dialogo_mapas_tenho_o_melhor_mapa_regional_destas_terras,
        },
        {
          name: ptBR.story_dialogo_cartografo,
          img: 'tatsuya-expr-smile',
          text: ptBR.story_dialogo_va_ate_o_mirante_a_placa_de_pedra,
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
          name: ptBR.story_dialogo_ferreiro_bram,
          img: 'tatsuya-expr-smile',
          text: ptBR.story_dialogo_sua_lamina_canta_diferente_agora_nao_e_cristal,
        },
      ]);
    } else if ((state.inv['Fragmento de Cristal'] || 0) >= 2) {
      state.inv['Fragmento de Cristal'] -= 2;
      state.side.ferreiroDone = true;
      state.atkBonus += 4;
      sfx.level();
      openDialogue([
        {
          name: ptBR.story_dialogo_ferreiro_bram,
          img: 'tatsuya-expr-surprised',
          text: ptBR.story_dialogo_fragmentos_de_cristal_de_verdade_da_cripta_ou,
        },
        {
          name: ptBR.story_dialogo_ferreiro_bram,
          img: 'tatsuya-expr-happy',
          text: ptBR.story_dialogo_pronto_retempera_com_po_de_cristal_sua_espada,
        },
      ]);
      toast(ptBR.story_dialogo_lamina_reforcada_pelo_ferreiro_de_dano_permanente, 4000);
    } else {
      openDialogue([
        {
          name: ptBR.story_dialogo_ferreiro_bram,
          img: 'tatsuya-expr-neutral',
          text: ptBR.story_dialogo_eu_forjo_melhorias_com_fragmentos_de_cristal_das,
        },
        {
          name: ptBR.story_dialogo_ferreiro_bram,
          img: 'tatsuya-expr-smile',
          text: tr307(ptBR.story_dialogo_me_traga_fragmentos_de_cristal_voce_tem_e, state.inv['Fragmento de Cristal'] || 0),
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
          name: ptBR.story_dialogo_comerciante_iris,
          img: 'yume-expr-happy',
          text: ptBR.story_dialogo_uma_pocao_de_cura_por_moedas_negocio_fechado,
        },
      ]);
    } else {
      openDialogue([
        {
          name: ptBR.story_dialogo_comerciante_iris,
          img: 'yume-expr-smile',
          text: ptBR.story_dialogo_pocoes_de_cura_a_moedas_o_melhor_preco,
        },
      ]);
    }
    updateHUD();
    return;
  }
  if (npc.id === 'crianca') {
    openDialogue([
      {
        name: ptBR.story_dialogo_pim_a_curiosa,
        img: 'lari-expr-surprised',
        text: ptBR.story_dialogo_voce_veio_pelo_vale_entao_me_conta_e,
      },
      {
        name: ptBR.story_dialogo_pim_a_curiosa,
        img: 'lari-expr-happy',
        text: ptBR.story_dialogo_eu_ouvi_o_cartografo_falando_quem_desce_pela,
      },
    ]);
    return;
  }
  if (npc.id === 'guardiaoVila') {
    if (state.beacons.water) {
      openDialogue([
        {
          name: ptBR.story_dialogo_guardiao_da_vila,
          img: 'tatsuya-expr-happy',
          text: ptBR.story_dialogo_o_rio_voltou_a_correr_claro_e_cantando,
        },
      ]);
      if (!state.side.guardiaoReward) {
        state.side.guardiaoReward = true;
        state.coins += 25;
        state.inv['Moeda de Elarien'] += 25;
        toast(ptBR.story_dialogo_o_guardiao_te_deu_moedas_em_nome_da, 3200);
        updateHUD();
      }
    } else {
      openDialogue([
        {
          name: ptBR.story_dialogo_guardiao_da_vila,
          img: 'tatsuya-expr-neutral',
          text: ptBR.story_dialogo_ve_a_fonte_ela_vem_do_rio_prateado,
        },
        {
          name: ptBR.story_dialogo_guardiao_da_vila,
          img: 'tatsuya-expr-neutral',
          text: ptBR.story_dialogo_dizem_que_o_coracao_do_rio_e_o,
        },
      ]);
    }
    return;
  }
  if (npc.id === 'viajante') {
    openDialogue([
      {
        name: ptBR.story_dialogo_viajante,
        img: 'tatsuya-expr-neutral',
        text: ptBR.story_dialogo_cruzei_o_mundo_por_trilhas_como_esta_um,
      },
      {
        name: ptBR.story_dialogo_viajante,
        img: 'tatsuya-expr-smile',
        text: ptBR.story_dialogo_e_outra_nem_toda_saida_aparece_no_primeiro,
      },
    ]);
    return;
  }
  if (npc.id === 'pescadora') {
    if (state.side.lostEntregue) {
      openDialogue([
        {
          name: ptBR.story_dialogo_pescadora_nina,
          img: 'lari-expr-happy',
          text: ptBR.story_dialogo_o_pipoco_nao_sai_mais_do_meu_lado,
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
          name: ptBR.story_dialogo_pescadora_nina,
          img: 'lari-expr-surprised',
          text: ptBR.story_dialogo_voce_achou_o_pipoco_na_caverna_dos_sussurros,
        },
        {
          name: ptBR.story_dialogo_pescadora_nina,
          img: 'lari-expr-happy',
          text: ptBR.story_dialogo_tome_a_perola_do_rio_a_maior_que,
        },
      ]);
      toast(ptBR.story_dialogo_missao_completa_o_filhote_perdido_perola_do_rio, 4000);
    } else {
      state.side.lostQuest = true;
      openDialogue([
        {
          name: ptBR.story_dialogo_pescadora_nina,
          img: 'lari-expr-sad',
          text: ptBR.story_dialogo_meu_filhotinho_pipoco_sumiu_ele_adorava_perseguir_vagalumes,
        },
        {
          name: ptBR.story_dialogo_pescadora_nina,
          img: 'lari-expr-neutral',
          text: ptBR.story_dialogo_se_voce_entrar_la_e_achar_ele_me,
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
          name: ptBR.story_dialogo_pipoco,
          img: 'lia-expr-happy',
          text: ptBR.story_dialogo_o_filhotinho_reconhece_voce_e_abana_o_rabinho,
        },
      ]);
    } else {
      state.side.lostAchado = true;
      sfx.flower();
      openDialogue([
        {
          name: ptBR.story_dialogo_pipoco,
          img: 'lia-expr-surprised',
          text: ptBR.story_dialogo_um_filhotinho_tremendo_sai_da_sombra_e_o,
        },
        {
          name: 'Lia',
          img: 'lia-expr-happy',
          text: ptBR.story_dialogo_te_achei_a_nina_esta_preocupada_na_rota,
        },
      ]);
      toast(ptBR.story_dialogo_voce_encontrou_o_pipoco_volte_a_pescadora_nina, 3800);
    }
    updateObjective();
    return;
  }
  if (npc.id === 'mineiro') {
    if (state.side.mineiroDone) {
      openDialogue([
        {
          name: ptBR.story_dialogo_bram_o_mineiro,
          img: 'tatsuya-expr-smile',
          text: ptBR.story_dialogo_minhas_ferramentas_voltaram_a_mina_voltou_a_render,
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
          name: ptBR.story_dialogo_bram_o_mineiro,
          img: 'tatsuya-expr-surprised',
          text: ptBR.story_dialogo_minha_caixa_voce_achou_no_fundo_da_mina,
        },
        {
          name: ptBR.story_dialogo_bram_o_mineiro,
          img: 'tatsuya-expr-happy',
          text: ptBR.story_dialogo_tome_moedas_e_um_fragmento_de_cristal_dos,
        },
      ]);
      toast(ptBR.story_dialogo_missao_completa_as_ferramentas_do_mineiro_moedas_e, 4200);
    } else {
      state.side.mineiroQuest = true;
      openDialogue([
        {
          name: ptBR.story_dialogo_bram_o_mineiro,
          img: 'tatsuya-expr-sad',
          text: ptBR.story_dialogo_perdi_minha_caixa_de_ferramentas_na_mina_de,
        },
        {
          name: ptBR.story_dialogo_bram_o_mineiro,
          img: 'tatsuya-expr-neutral',
          text: ptBR.story_dialogo_ela_ficou_no_fundo_leste_da_mina_perto,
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
        name: ptBR.story_dialogo_sabio_das_lanternas,
        img: 'yume-expr-smile',
        text: ptBR.story_dialogo_poucos_acendem_as_tres_lanternas_e_menos_ainda,
      },
      {
        name: ptBR.story_dialogo_sabio_das_lanternas,
        img: 'yume-expr-neutral',
        text: ptBR.story_dialogo_guarde_isto_quem_apaga_farol_apaga_memoria_o,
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
          name: ptBR.story_dialogo_explorador_tome,
          img: 'tatsuya-expr-surprised',
          text: ptBR.story_dialogo_uma_portadora_da_semente_aqui_no_fim_do,
        },
        {
          name: ptBR.story_dialogo_explorador_tome,
          img: 'tatsuya-expr-neutral',
          text: ptBR.story_dialogo_os_cristais_estelares_do_patio_abrem_o_selo,
        },
      ]);
      toast(ptBR.story_dialogo_o_explorador_tome_te_deu_uma_moeda_antiga, 3200);
      updateHUD();
    } else {
      openDialogue([
        {
          name: ptBR.story_dialogo_explorador_tome,
          img: 'tatsuya-expr-smile',
          text: ptBR.story_dialogo_tres_cristais_estelares_selo_aberto_grifo_enfrentado_simples,
        },
      ]);
    }
    return;
  }
  if (npc.id === 'bibliotecaria') {
    openDialogue([
      {
        name: ptBR.story_dialogo_bibliotecaria_sabia,
        img: 'yume-expr-neutral',
        text: ptBR.story_dialogo_a_biblioteca_de_auralis_guarda_o_que_restou,
      },
      {
        name: ptBR.story_dialogo_bibliotecaria_sabia,
        img: 'yume-expr-sad',
        text: ptBR.story_dialogo_os_ultimos_registros_param_no_meio_de_uma,
      },
    ]);
    return;
  }
  if (npc.id === 'conselheiro') {
    const lit = (state.beacons.water ? 1 : 0) + (state.beacons.rock ? 1 : 0) + (state.beacons.wind ? 1 : 0);
    if (lit >= 3)
      openDialogue([
        {
          name: ptBR.story_dialogo_conselheiro_aurelio,
          img: 'tatsuya-expr-happy',
          text: ptBR.story_dialogo_os_tres_farois_acesos_a_cidade_inteira_sente,
        },
      ]);
    else
      openDialogue([
        {
          name: ptBR.story_dialogo_conselheiro_aurelio,
          img: 'tatsuya-expr-neutral',
          text: tr307(ptBR.story_dialogo_bem_vinda_a_torre_do_conselho_portadora_farois, lit),
        },
      ]);
    return;
  }
  if (npc.id === 'curadora') {
    const raros = [ptBR.story_dialogo_coracao_do_lago, ptBR.story_dialogo_perola_do_rio, ptBR.story_dialogo_selo_dos_sussurros].filter(
      (k) => (state.inv[k] || 0) > 0,
    );
    if (raros.length)
      openDialogue([
        {
          name: ptBR.story_dialogo_curadora_do_museu,
          img: 'lari-expr-surprised',
          text: tr307(ptBR.story_dialogo_isso_na_sua_mochila_pecas_que_o_museu, raros.join(', ')),
        },
      ]);
    else
      openDialogue([
        {
          name: ptBR.story_dialogo_curadora_do_museu,
          img: 'lari-expr-smile',
          text: ptBR.story_dialogo_o_museu_de_reliquias_aceita_doacoes_de_artefatos,
        },
      ]);
    return;
  }
  if (npc.id === 'viajanteA') {
    openDialogue([
      {
        name: ptBR.story_dialogo_viajante_de_auralis,
        img: 'tatsuya-expr-smile',
        text: ptBR.story_dialogo_vim_de_miralume_a_pe_vale_rio_lago,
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
          text: ptBR.story_dialogo_lia_que_bom_que_voce_chegou_as_flores,
        },
        { name: 'Lia', img: 'lia-expr-surprised', text: ptBR.story_dialogo_sumiram_eu_vou_procurar_quantas_sao },
        {
          name: 'Yume',
          img: 'yume-expr-neutral',
          text: ptBR.story_dialogo_sao_flores_cor_de_rosa_escondidas_pela_vila,
        },
        { name: 'Lia', img: 'lia-expr-happy', text: ptBR.story_dialogo_pode_deixar_a_coruja_e_eu_vamos_achar },
      ]);
    } else if (state.quest === 'flowers') {
      openDialogue([
        {
          name: 'Yume',
          img: 'yume-expr-smile',
          text: tr307(ptBR.story_dialogo_voce_ja_achou_de_flores_elas_brilham_cor, state.flowers),
        },
      ]);
    } else if (state.quest === 'talk-tatsuya') {
      openDialogue([
        {
          name: 'Yume',
          img: 'yume-expr-happy',
          text: ptBR.story_dialogo_voce_conseguiu_agora_fale_com_o_tatsuya_perto,
        },
      ]);
    } else {
      openDialogue([
        {
          name: 'Yume',
          img: 'yume-expr-smile',
          text: ptBR.story_dialogo_a_vila_voltou_a_brilhar_gracas_a_voce,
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
          text: ptBR.story_dialogo_entao_voce_trouxe_as_flores_impressionante_lia,
        },
        {
          name: 'Tatsuya',
          img: 'tatsuya-expr-neutral',
          text: ptBR.story_dialogo_o_caminho_da_floresta_esta_aberto_mas_as,
        },
        { name: 'Lia', img: 'lia-expr-happy', text: ptBR.story_dialogo_a_coruja_adora_isso_vamos_acender_as_tochas },
      ]);
      toast(ptBR.story_dialogo_caminho_para_a_floresta_sussurrante_aberto);
    } else if (state.quest === 'flowers' || state.quest === 'talk-yume') {
      openDialogue([
        {
          name: 'Tatsuya',
          img: 'tatsuya-expr-neutral',
          text: ptBR.story_dialogo_fale_primeiro_com_a_yume_ela_esta_preocupada,
        },
      ]);
    } else {
      openDialogue([
        {
          name: 'Tatsuya',
          img: 'tatsuya-expr-neutral',
          text: ptBR.story_dialogo_as_tochas_da_floresta_precisam_da_sua_coruja,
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
