'use strict';
// A afinidade define as fraquezas, mas não substitui a dupla nos enigmas.
const travelers = {
  luccas: [
    'Luccas',
    ptBR.group_aco_lanca,
    ptBR.group_estocada_longa_a_tecnica_avanca,
    '#85e0fb',
    'lia',
  ],
  dani: [
    'Dani',
    ptBR.group_ouro_amora,
    ptBR.group_pulso_ao_redor_do_corpo,
    '#ef88d8',
    'lari',
  ],
  alice: [
    'Alice',
    ptBR.group_aco_andorinha,
    ptBR.group_flecha_de_longo_alcance_a,
    '#ff9473',
    'lia',
  ],
  julia: [
    'Julia',
    ptBR.group_ouro_hera,
    ptBR.group_corte_em_leque_a_tecnica,
    '#ff884a',
    'lari',
  ],
};
const party = {
  lia: ['Lia', ptBR.group_aco_espada, ptBR.group_a_coruja_mergulha_acende_tochas],
  lari: ['Lari', ptBR.group_ouro_prisma, ptBR.group_mel_investe_junto_com_seus],
  ...travelers,
};
function heroName() {
  return party[state.activeChar][0];
}
async function loadTravelers() {
  const [atlas, ember, paths] = await Promise.all([
    loadImage('assets/v307/grupo.webp'), loadImage('assets/v309/julia.webp'),
    loadImage('assets/v309/passagens.webp')
  ]);
  if(ember.width!==384 || ember.height!==448 || paths.width!==288 || paths.height!==256)
    throw Error(ptBR.group_folha_do_grupo_invalida);
  for(let i=0;i<16;i++)registerFrame('ember'+i,ember,96*(i%4),112*(i>>2),96,112);
  ['grove','vault','ferry','shrine'].forEach((id,i)=>registerFrame('path-'+id,paths,144*(i%2),128*(i>>1),144,128));
  if (atlas.width !== 384 || atlas.height !== 448) throw Error(ptBR.group_folha_do_grupo_invalida);
  Object.keys(travelers).forEach((k, row) => {
    for (let pose = 0; pose < 4; pose++) registerFrame(k + pose, atlas, pose * 96, row * 112, 96, 112);
    registerFrame(k + ptBR.group_face, atlas, 15, row * 112, 66, 55);
  });
}
function groupMenu() {
  panel(ptBR.group_grupo, !runtime.arena);
  el(
    'p',
    state.lariMet
      ? ptBR.group_vida_energia_e_equipamentos_sao
      : ptBR.group_converse_com_lari_nos_campos,
  );
  const list = el('div', '', page, 'team');
  for (const [id, [name, style, summary]] of Object.entries(party)) {
    const card = el('article', '', list);
    const art=el('canvas','',card);
    art.dataset.hero=id;
    art.width=192;art.height=123;
    art.setAttribute('aria-hidden','true');
    card.style.setProperty('--team-color',ensemble308.accent(id));
    if(id===state.activeChar)card.classList.add('leader');
    el('h3', name, card);
    el('strong', style, card);
    el('p', summary, card);
    const current = id === state.activeChar;
    button(
      current
        ? ptBR.group_em_campo
        : !state.lariMet
          ? ptBR.group_nos_campos
          : runtime.swapCd > 0
            ? ptBR.group_recuperando
            : ptBR.group_jogar_com + name,
      () => {
        closePanel();
        swapChar(id);
      },
      card,
      current || !state.lariMet || runtime.swapCd > 0,
    );
    el('small',partners310[id].name+' · '+partners310[id].kind,card);
    if(state.lariMet||id==='lia'){
      const look=button(skinLabel310(id),()=>wardrobe309(id),card);
      look.className='wardrobe';look.dataset.owner=id;
    }
  }
  ensemble308.cards(list);
  if (runtime.swapCd > 0) el('p', ptBR.group_retome_a_partida_por_um);
}
function travelerStrike(mult, hx, hy, skill, charged) {
  const id = state.activeChar,
    color = travelers[id][3],
    aim = Math.atan2(hy, hx);
  const companion=littleFriend310();
  if(companion)companion.beat=skill ? .68 : .36;
  const power = stats()[travelers[id][4] === 'lia' ? 0 : 1] * mult;
  if (id === 'alice') {
    for (const off of skill ? [-0.32, -0.16, 0, 0.16, 0.32] : [0]) {
      const shot = fire(state, aim + off, 650, power * (off ? 0.54 : 1), true, 0.92);
      shot.charged = charged;
    }
    sfx.torch();
    return;
  }
  const spear = id === 'luccas',
    pulse = id === 'dani';
  if (spear && skill) {
    for (let i = 0; i < 6; i++) moveEntity(state, hx * 12, hy * 12, PLAYER_BOX);
  }
  if (id === 'julia' && skill) runtime.ward = 1.8;
  const range = (spear ? 140 : pulse ? 102 : 108) + (skill ? 65 : charged ? 24 : 0);
  let hits = 0;
  for (const e of runtime.enemies) {
    if (e.dead || !ready(e) || !clearLine(state, e)) continue;
    const d = distance(state, e);
    if (d > range + e.r) continue;
    const dot = (e.x - state.x) * hx + (e.y - state.y) * hy;
    if (!pulse && !skill && dot < (spear ? 0.68 : -0.05) * d) continue;
    if (skill && !patterns[e.type] && !pulse) e.stun = spear ? 0.6 : 1.7;
    damageEnemy(e, power * (skill ? 1.8 : pulse ? 0.82 : 1));
    if (id==='julia' && !e.dead) ignite309(e,power,skill,charged);
    burst(e.x, e.y - 25, color, 7);
    hits++;
  }
  if (pulse && skill && hits) state.hp = Math.min(state.maxHp, state.hp + Math.min(hits, 3) * 5);
  burst(state.x, state.y - 35, color, skill ? 19 : 7);
  if(id==='julia')sfx.torch();
  else sfx.hit();
  updateHUD();
}
// A distância percorrida move as pernas. Preparação e contato seguem o relógio de dano.
function drawTraveler(x, y) {
  const id=state.activeChar, m=runtime.heroMotion, a=runtime.swing;
  const speaker=speaker305(id);
  let dir=a?.dir||state.dir, action=heroAction(), phase=0;
  if(runtime.over) {
    action='fall';
    phase=(performance.now()-runtime.fallStart)/660;
  } else if(a) {
    action=a.skill?'skill':'attack';
    phase=a.age<a.impact ? .4*a.age/a.impact : .4+.6*(a.age-a.impact)/(a.duration-a.impact);
  } else if(action==='dodge') {
    const d=runtime.dash;
    dir=d.x?(d.x>0?'right':'left'):d.y>0?'down':'up';
    phase=1-d.life/.17;
  } else if(action==='hurt')phase=1-runtime.hurt/.24;
  else if(action==='charge')phase=((performance.now()-runtime.charging)/580)%1;
  else if(runtime.dialogue) {
    action=speaker?'talk':'idle';
    if(speaker)dir='down';
    phase=runtime.time/(speaker ? .98 : 2.6)%1;
  } else if(action==='pick'||action==='interact'){
    action='interact';phase=1-runtime.gesture/.35;
  } else if(action==='victory')phase=(1.15-runtime.gesture)/.8;
  else if(action==='bond'){
    action='rest';phase=runtime.time%2.8/2.8;
  } else if(m?.hero===id&&(m.name==='walk'||m.name==='run')){
    action=m.name;phase=m.time;
  } else {
    action=runtime.ward>0?'defend':'idle';
    phase=runtime.time/travelers308.rigs[id].period%1;
  }
  travelers308.draw(ctx,id,action,dir,phase,x,y,{
    charged:a?.charged||a?.combo===3, motion:options.motion, particles:options.particles&&!runtime.economy
  });
}
