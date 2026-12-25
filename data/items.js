'use strict';
const ITEMS = {},
  slots = ['Espada', 'Cajado', 'Armadura', 'Botas', 'Amuleto', 'Anel', 'Relíquia'];
const effects = ['Força', 'Magia', 'Defesa', 'Passo', 'Resistência', 'Crítico', 'Renovação'];
const families = ['da Vigília', 'do Luto', 'do Sol', 'da Geada', 'da Mata', 'de Brasa', 'Astral', 'da Aurora'];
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
  corte: ['Espadachim', 'O terceiro golpe atinge ao redor.'],
  ruptura: ['Espadachim', 'Golpe carregado drena vida e quebra guarda.', 'corte'],
  raiz: ['Guardiã da Natureza', 'Esquivar deixa uma raiz que prende perseguidores.'],
  cura: ['Guardiã da Natureza', 'A técnica da coruja também cura.', 'raiz'],
  pena: ['Vínculo com a Coruja', 'Mais alcance para buscar tesouros e inimigos.'],
  voo: ['Vínculo com a Coruja', 'A coruja arremessa folhas mesmo voando.', 'pena'],
  prisma: ['Feiticeira Dourada', 'Lari dispara três raios em leque.'],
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
  state.inv[name] = (state.inv[name] || 0) + n;
  if (name === 'Poção de cura') state.potions += n;
}
function money(n) {
  state.coins += n;
  state.inv['Moeda de Elarien'] = state.coins;
}
function consume(k) {
  if (!(state.inv[k] > 0) || ITEMS[k]?.category !== 'Consumo') return;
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
}
