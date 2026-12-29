'use strict';
function speak(n, text) {
  openDialogue([{ name: n.name, img: 'face' + n.face, text }]);
}
function plotTalk(n) {
  if(n.id==='iara'||n.id==='dario'){
    const i=n.id==='iara'?0:1;
    if(!state.side[n.id]){state.side[n.id]=true;grant(i?ptBR.campaign_balsamo_rosa:ptBR.campaign_cha_de_hortela);saveGame()}
    return openDialogue([scenes.ilhas[i]])
  }
  if(n.id==='curadora')return museum();
  if (n.job != null) return contract(n);
  if (n.service) return service(n);
  const k = n.id;
  if(k==='nerion' && state.choices.tide)return openDialogue([scenes.cais[state.choices.tide==='resgate'?0:1]]);
  if (k === 'nerion' && !state.choices.tide) return choice();
  if (k === 'sylwen' && !state.side.biblioteca)
    return speak(n, ptBR.campaign_recupere_as_paginas_nos_tres + instruct.biblioteca);
  if (state.won && ['yume', 'tatsuya'].includes(k))
    return openDialogue([
      {
        name: n.name,
        img: n.img + '-expr-smug',
        text:
          k === 'yume'
            ? ptBR.campaign_olhe_as_flores_a_primeira
            : ptBR.campaign_a_estrada_e_sua_pela,
      },
    ]);
  if (n.text) {
    state.side[k] = true;
    speak(
      n,
      state.won
        ? {
            sylwen: ptBR.campaign_todos_tem_um_lugar_nos,
            kael: ptBR.campaign_helena_me_chamou_de_pai,
            nerion:
              state.choices.tide === 'resgate'
                ? ptBR.campaign_toda_a_tripulacao_esta_em
                : ptBR.campaign_ainda_navego_com_uma_vela,
            aelora: ptBR.campaign_o_primeiro_amanha_gostei_da,
          }[k] || n.text
        : n.text,
    );
    if (k === 'vaelthar')
      runtime.dialogue.push({
        name: 'Lari',
        img: 'lari-expr-sad',
        text: ptBR.campaign_mel_procura_minha_mae_toda,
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
  if (k === 'biblioteca' && !s.sylwen) return ptBR.campaign_converse_com_sylwen_perto_das;
  if (k === 'noctel' && !s.kael) return ptBR.campaign_ouca_a_confissao_de_kael;
  if (k === 'porto' && !state.choices.tide) return ptBR.campaign_fale_com_nerion_no_cais;
  if (k === 'santuario' && !s.aelora) return ptBR.campaign_procure_aelora_ao_norte_do;
  if (k === 'coracao' && !s.vaelthar) return ptBR.campaign_ouca_vaelthar_no_norte_da;
  if (b && !state.defeated[b.type]) return ptBR.campaign_venca + ENEMY_DEFS[b.type].name + '.';
  return '';
}
function campaignExit(a = areaDef()) {
  return a.exits?.find(e => ['plot','garden','archive'].includes(e.req));
}
function goal() {
  if (runtime.arena) return circuits[runtime.arena.i][0] + ptBR.campaign_onda + runtime.arena.wave + ptBR.campaign_de;
  const a = areaDef();
  if(a.expedition)return tideGoal();
  if (a.room) return ptBR.campaign_fale_com + a.npcs[0].name + ptBR.campaign_saida_ao_sul;
  if (state.won) return ptBR.campaign_pos_jogo_ilha_do_reflexo;
  if (state.area === 'auralis')
    return state.side.sylwen
      ? ptBR.campaign_abra_o_grande_portao_ao
      : ptBR.campaign_va_aos_jardins_a_leste;
  if (chapters[state.area]) {
    const next = campaignExit(a);
    return barrier() || (next ? ptBR.campaign_siga_para_leste + AREAS[next.to].name : ptBR.campaign_retorne_pelo_oeste);
  }
  if (state.area === 'village' && state.talkedTatsuya && !state.lariMet)
    return ptBR.campaign_encontre_lari_nos_campos_pela;
  if (
    state.area === 'campos' &&
    state.lariMet &&
    (state.lariQuest === 'done' || !runtime.enemies.some((e) => e.type === 'slimeRoxo' && !e.dead))
  )
    return ptBR.campaign_volte_a_vila_pelo_oeste;
  if (state.area === 'forest' && state.quest === 'torches' && state.activeChar !== 'lia')
    return ptBR.campaign_troque_para_lia_e_use;
  if (state.area === 'mina' && !state.side.minaGate) return ptBR.campaign_abra_a_arena_pela_alavanca;
  if (state.area === 'observatorio' && !state.side.obsGate)
    return ptBR.campaign_acenda_os_cristais_do_norte + (state.side.estrelasObs || 0) + '/3';
  return objectiveText();
}
function seal(s, animal = false) {
  const k = state.area,
    order = orders[k];
  if (state.side[k]) return toast(ptBR.campaign_os_tres_selos_estao_acesos);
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
    toast(ptBR.campaign_o_ultimo_selo_cedeu + (barrier() || ptBR.campaign_caminho_aberto));
  } else {
    toast(ok ? ptBR.campaign_selo + s.num + ' • ' + seq.length + '/3' : instruct[k]);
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
    toast(ptBR.campaign_mel_reconheceria_este_rastro_troque);
    return true;
  }
  state.secrets[k] = true;
  moment(ptBR.campaign_eco_de_elarien,mel?ptBR.campaign_mel_encontrou_um_rastro:ptBR.campaign_a_coruja_decifrou_um_brilho);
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
      text: p[2] + ptBR.campaign_encontrou + item + '!',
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
      name: ptBR.campaign_vaelthar,
      img: 'face5',
      text: ptBR.campaign_agora_me_lembro_ela_nao,
    },
    {
      name: 'Lia',
      img: 'lia-expr-sad',
      text: ptBR.campaign_a_semente_se_abriu_nao,
    },
    {
      name: ptBR.campaign_nerion,
      img: 'face3',
      text:
        state.choices.tide === 'resgate'
          ? ptBR.campaign_todos_os_barcos_acenderam_suas
          : ptBR.campaign_acendemos_uma_lanterna_para_cada,
    },
    {
      name: 'Lari',
      img: 'lari-expr-happy',
      text: ptBR.campaign_mel_comeu_a_primeira_flor,
    },
    { name: 'Yume', img: 'yume-expr-smug', text: ptBR.campaign_amanha_lia_e_a_sua },
    ...scenes[state.choices.ending],
  ]);
  saveGame();
}
