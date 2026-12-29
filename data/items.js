'use strict';
const ITEMS = {},
  slots = ['Espada', 'Cajado', 'Armadura', 'Botas', 'Amuleto', 'Anel', 'Relíquia'];
const effects = ['Força', 'Magia', 'Defesa', 'Passo', 'Resistência', 'Crítico', 'Renovação'];
const families = [
  'da Vigília',
  'do Luto',
  'do Sol',
  'da Geada',
  'da Mata',
  'de Brasa',
  'Astral',
  'da Aurora',
];
const rarities = ['Comum', 'Comum', 'Incomum', 'Incomum', 'Raro', 'Raro', 'Épico', 'Lendário'];
const relics = [
  'Carta do Rei',
  'Códice do Véu',
  'Ampulheta de Sal',
  'Galáxia de Bolso',
  'Osso do Grifo',
  'Cálice de Noctel',
  'Espelho de Aelora',
  'Lira da Aurora',
];
for (let i = 0; i < 56; i++) {
  const col = i % 8,
    row = Math.floor(i / 8),
    name = row === 6 ? relics[col] : slots[row] + ' ' + families[col];
  ITEMS[name] = {
    icon: i,
    category: slots[row],
    tier: col,
    price: 35 + col * col * 8 + row * 4,
    power: col + 2,
    effect: effects[row],
    rarity: rarities[col],
  };
}
const gear = Object.keys(ITEMS);
for (const [i, [name, desc]] of [
  ['Poção de cura', 'Recupera vida'],
  ['Orvalho', 'Repõe energia'],
  ['Chá de hortelã', 'Cura e limpa a lentidão'],
  ['Mel solar', 'Vida e energia completas'],
  ['Tinta lunar', 'Acelera a próxima técnica'],
  ['Gelo eterno', 'Atordoa inimigos próximos'],
  ['Licor das brasas', 'Fortalece golpes por 30 s'],
  ['Bálsamo rosa', 'Protege por 8 s'],
].entries())
  ITEMS[name] = { category: 'Consumo', icon: 56 + i, desc, price: [12, 10, 19, 46, 24, 38, 52, 65][i] };
for (let [i, name] of Object.keys(freshState().inv).entries())
  ITEMS[name] ??= { category: 'Jornada', icon: 48 + (i % 8), desc: 'Registro da jornada • protegido' };
const SKILLS = {
  corte: ['Espadachim', 'O terceiro corte atinge ao redor e dissipa disparos próximos.'],
  ruptura: ['Espadachim', 'Golpe carregado drena vida e quebra guarda.', 'corte'],
  raiz: ['Guardiã da Natureza', 'Esquivar deixa uma raiz que prende perseguidores.'],
  cura: ['Guardiã da Natureza', 'A técnica da coruja também cura.', 'raiz'],
  pena: ['Vínculo com a Coruja', 'Mais alcance para buscar tesouros e inimigos.'],
  voo: ['Vínculo com a Coruja', 'A coruja arremessa folhas mesmo voando.', 'pena'],
  prisma: ['Feiticeira Dourada', 'Três raios em leque. No terceiro ataque, o raio central salta a um segundo alvo próximo.'],
  eco: ['Feiticeira Dourada', 'A magia atravessa criaturas.', 'prisma'],
  manto: ['Protetora Espiritual', 'Trocar para Lari concede proteção breve.'],
  reflexo: ['Protetora Espiritual', 'Esquivar devolve projéteis próximos.', 'manto'],
  faro: ['Vínculo com Mel', 'O minimapa sinaliza achados ocultos.'],
  salto: ['Vínculo com Mel', 'A investida de Mel interrompe o alvo e recarrega rápido.', 'faro'],
};
function knows(id) {
  return state.skills.includes(id);
}
function bonus(cat) {
  const k = state.equip[cat];
  return k ? ITEMS[k].power + (state.upgrades[k] || 0) : 0;
}
function stats() {
  return [
    11 + 2 * state.level + state.atkBonus + 2 * bonus('Espada'),
    10 + 2 * state.level + 2 * bonus('Cajado'),
    bonus('Armadura'),
    bonus('Botas') * 6,
    bonus('Amuleto') * 3,
    6 + bonus('Anel') * 3,
    7 + bonus('Relíquia'),
  ];
}
function grant(name, n = 1) {
  if(ITEMS[name]?.effect && !state.inv[name] && n>0)(runtime.newGear??=new Set()).add(name);
  state.inv[name] = (state.inv[name] || 0) + n;
  if (name === 'Poção de cura') state.potions += n;
}
function money(n) {
  state.coins += n;
  state.inv['Moeda de Elarien'] = state.coins;
}
function consume(k) {
  if (!(state.inv[k] > 0) || ITEMS[k]?.category !== 'Consumo') return;
  if (ITEMS[k].use) {
    if (k === 'Essência da vazante' && !state.lariMet)
      return toast('Encontre Lari nos Campos antes de usar.');
    ITEMS[k].use();
  } else
    switch (ITEMS[k].icon) {
      case 56:
        usePotion();
        return;
      case 57:
        state.energy = state.maxEnergy;
        break;
      case 58:
        runtime.slow = 0;
        state.hp = Math.min(state.maxHp, state.hp + 65);
        break;
      case 59:
        state.hp = state.maxHp;
        state.energy = state.maxEnergy;
        break;
      case 60:
        runtime.skillCd = 0;
        break;
      case 61:
        for (let e of runtime.enemies) if (distance(state, e) < 300 && clearLine(state, e)) e.stun = 2;
        break;
      case 62:
        runtime.fury = 30;
        break;
      case 63:
        runtime.hitCd = 8;
        break;
    }
  grant(k, -1);
  sfx.heal();
  updateHUD();
  saveGame();
}

// Receitas de ofício. O efeito é independente do ícone compartilhado com a família do item.
const remedies = [
  [
    'Doce de favo',
    59,
    'Recupera 35 de vida e 25 de energia',
    17,
    () => {
      mend(35, 25);
    },
  ],
  [
    'Pó de cobre',
    60,
    'Libera esquiva e troca de heroína',
    21,
    () => {
      runtime.dashCd = runtime.swapCd = 0;
    },
  ],
  [
    'Infusão de junco',
    58,
    'Remove lentidão e recupera toda a energia',
    22,
    () => {
      runtime.slow = 0;
      mend(0, state.maxEnergy);
    },
  ],
  [
    'Sal de espelho',
    61,
    'Dissipa projéteis hostis a até 360 passos',
    35,
    () => {
      runtime.bullets = runtime.bullets.filter((b) => b.ally || distance(b, state) > 360);
    },
  ],
  [
    'Óleo de mica',
    62,
    'Fortalece por 14 s e libera a técnica',
    44,
    () => {
      runtime.skillCd = 0;
      runtime.fury = Math.max(runtime.fury || 0, 14);
    },
  ],
  [
    'Pedra de pulso',
    61,
    'Prende criaturas comuns em linha de visão por 4 s',
    56,
    () => {
      for (const e of runtime.enemies)
        if (!e.dead && !patterns[e.type] && distance(e, state) < 410 && clearLine(state, e)) e.stun = 4;
    },
  ],
  [
    'Néctar de seda',
    57,
    'Recupera metade da vida máxima e remove lentidão',
    40,
    () => {
      runtime.slow = 0;
      mend(Math.ceil(state.maxHp / 2), 0);
    },
  ],
  [
    'Pérola de sal',
    63,
    'Protege por 5 s e recupera 40 de energia',
    48,
    () => {
      runtime.hitCd = Math.max(runtime.hitCd, 5);
      mend(0, 40);
    },
  ],
  [
    'Água de proa',
    56,
    'Recupera toda a vida e libera a esquiva',
    46,
    () => {
      mend(state.maxHp, 0);
      runtime.dashCd = 0;
    },
  ],
  [
    'Essência da vazante',
    60,
    'Preenche o vínculo para Convergência depois de conhecer Lari',
    90,
    () => {
      runtime.bond = 4;
    },
  ],
];
function mend(health, energy) {
  state.hp = Math.min(state.maxHp, state.hp + health);
  state.energy = Math.min(state.maxEnergy, state.energy + energy);
}
for (const [name, icon, desc, price, use] of remedies)
  ITEMS[name] = { category: 'Consumo', icon, desc, price, use };
