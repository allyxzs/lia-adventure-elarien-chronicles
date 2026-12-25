'use strict';
const ENEMY_DEFS = {
  slime: { name: 'Slime Verde', hp: 20, speed: 55, dmg: 6, xp: 20, coins: 6, color: '#7ed957', r: 20 },
  slimeRoxo: { name: 'Slime Roxo', hp: 32, speed: 62, dmg: 9, xp: 32, coins: 10, color: '#a55eea', r: 22 },
  boar: { name: 'Javali de Musgo', hp: 46, speed: 80, dmg: 12, xp: 45, coins: 12, color: '#7a5230', r: 26 },
  trunk: { name: 'Tronco Vivo', hp: 72, speed: 42, dmg: 16, xp: 65, coins: 16, color: '#6b4a2a', r: 30 },

  guardian: {
    name: 'Guardião de Pedra',
    hp: 90,
    speed: 38,
    dmg: 18,
    xp: 70,
    coins: 18,
    color: '#8a8378',
    r: 30,
  },
  spirit: { name: 'Espírito Rúnico', hp: 55, speed: 62, dmg: 12, xp: 60, coins: 14, color: '#b388ff', r: 22 },
  spider: {
    name: 'Aranha das Ruínas',
    hp: 45,
    speed: 108,
    dmg: 10,
    xp: 50,
    coins: 12,
    color: '#3a3444',
    r: 20,
  },
  bossanc: {
    name: 'Guardião Ancestral de Elarien',
    hp: 320,
    speed: 52,
    dmg: 20,
    xp: 300,
    coins: 150,
    color: '#8a7a5a',
    r: 46,
  },
  /* EXPANSÃO — criaturas próprias de cada região nova (defs e desenho
     próprios no drawEnemy: asas, chifres, carapaça, brilho — nada de
     slime recolorido) e os três chefes dos Faróis. */
  raizlobo: { name: 'Lobo de Raiz', hp: 52, speed: 92, dmg: 12, xp: 55, coins: 12, color: '#5d6e46', r: 24 },
  mistwolf: { name: 'Lobo Nebuloso', hp: 58, speed: 98, dmg: 13, xp: 60, coins: 13, color: '#8d99ae', r: 25 },
  moth: { name: 'Mariposa-Lanterna', hp: 34, speed: 70, dmg: 9, xp: 42, coins: 10, color: '#e8c96a', r: 20 },
  mushjump: {
    name: 'Cogumelo Saltador',
    hp: 40,
    speed: 66,
    dmg: 10,
    xp: 44,
    coins: 10,
    color: '#c96a5a',
    r: 21,
  },
  glassfrog: { name: 'Sapo de Vidro', hp: 42, speed: 72, dmg: 10, xp: 46, coins: 11, color: '#7fd4c9', r: 21 },
  lumefish: { name: 'Peixe-Lume', hp: 38, speed: 84, dmg: 10, xp: 48, coins: 12, color: '#6ab8e8', r: 20 },
  misteel: { name: 'Enguia da Névoa', hp: 55, speed: 88, dmg: 13, xp: 58, coins: 13, color: '#5a7a9e', r: 23 },
  lumespirit: {
    name: 'Espírito Luminoso',
    hp: 48,
    speed: 60,
    dmg: 11,
    xp: 55,
    coins: 13,
    color: '#ffe98a',
    r: 21,
  },
  rootspider: {
    name: 'Aranha das Raízes',
    hp: 46,
    speed: 104,
    dmg: 11,
    xp: 52,
    coins: 12,
    color: '#4a5d3a',
    r: 20,
  },
  floralguardian: {
    name: 'Pequeno Guardião Floral',
    hp: 66,
    speed: 44,
    dmg: 14,
    xp: 70,
    coins: 16,
    color: '#7ec96a',
    r: 24,
  },
  crystalbeetle: {
    name: 'Besouro de Cristal',
    hp: 64,
    speed: 86,
    dmg: 13,
    xp: 62,
    coins: 14,
    color: '#7ad0e8',
    r: 23,
  },
  stonebat: {
    name: 'Morcego de Pedra',
    hp: 36,
    speed: 96,
    dmg: 10,
    xp: 46,
    coins: 11,
    color: '#6e6259',
    r: 19,
  },
  fraggolem: {
    name: 'Golem Fragmentado',
    hp: 96,
    speed: 36,
    dmg: 17,
    xp: 80,
    coins: 18,
    color: '#8a8378',
    r: 29,
  },
  cloudgoat: {
    name: 'Cabra das Nuvens',
    hp: 50,
    speed: 82,
    dmg: 12,
    xp: 56,
    coins: 12,
    color: '#d8dde2',
    r: 23,
  },
  stormcrow: {
    name: 'Corvo do Vendaval',
    hp: 44,
    speed: 100,
    dmg: 12,
    xp: 58,
    coins: 13,
    color: '#3d4a6e',
    r: 21,
  },
  heightserpent: {
    name: 'Serpente das Alturas',
    hp: 60,
    speed: 78,
    dmg: 14,
    xp: 64,
    coins: 14,
    color: '#7a9e5a',
    r: 23,
  },
  tideboss: {
    name: 'Guardião das Marés',
    hp: 340,
    speed: 64,
    dmg: 19,
    xp: 320,
    coins: 160,
    color: '#3f8fd2',
    r: 44,
    beacon: 'water',
  },
  quartzboss: {
    name: 'Colosso de Quartzo',
    hp: 380,
    speed: 40,
    dmg: 22,
    xp: 340,
    coins: 170,
    color: '#b8c4ce',
    r: 48,
    beacon: 'rock',
  },
  griffinboss: {
    name: 'Grifo do Vendaval',
    hp: 360,
    speed: 88,
    dmg: 20,
    xp: 360,
    coins: 180,
    color: '#7aa7d9',
    r: 44,
    beacon: 'wind',
  },
};

const artOrder =
  'raizlobo mistwolf moth mushjump glassfrog lumefish misteel lumespirit rootspider floralguardian crystalbeetle stonebat fraggolem cloudgoat stormcrow heightserpent crab snail fox pumpkin pirate witch hedgehog book tideboss quartzboss griffinboss spectre leviathan sentinel empress vael phoenix hound clock elk clam bell swan pitcher hermit mask scorpion ray'.split(
    ' ',
  );
const newNames = {
  crab: 'Caranguejo de Brasa',
  snail: 'Caracol de Corda',
  fox: 'Raposa de Lava',
  pumpkin: 'Abóbora Errante',
  pirate: 'Corsário Esquecido',
  witch: 'Bruxa do Brejo',
  hedgehog: 'Ouriço de Espinhos',
  book: 'Grimório Faminto',
  hermit: 'Ermitão da Bilha',
  mask: 'Máscara do Luto',
  scorpion: 'Escorpião Carmim',
  ray: 'Arraia do Relâmpago',
  spectre: 'Espectro Real de Noctel',
  leviathan: 'Leviatã de Lunamar',
  sentinel: 'Sentinela da Penumbra',
  empress: 'Imperatriz do Eclipse',
  vael: 'Vaelthar, Senhor da Aurora Partida',
  bell: 'Sino da Vigília',
  hound: 'Cérbero das Cinzas',
  pitcher: 'Orquídea Voraz',
  swan: 'Cisne do Inverno',
  clock: 'Oráculo de Latão',
  clam: 'Madrepérola Cega',
  phoenix: 'Fênix de Vidro',
  elk: 'Cervo do Último Outono',
};
ENEMY_DEFS.bordador={name:'Bordador de Sal',hp:1260,dmg:32,speed:60,xp:470,coins:188,r:48,art:'tide8'};
const major = [
  'bossanc',
  'tideboss',
  'quartzboss',
  'griffinboss',
  'spectre',
  'leviathan',
  'sentinel',
  'empress',
  'vael',
];
const elite = ['bell', 'hound', 'pitcher', 'swan', 'clock', 'clam'],
  optional = ['phoenix', 'elk'];
// vida, dano, velocidade, padrão de abertura e de fúria
const patterns = {
  bordador: [1260,32,60,'costura','renda'],
  bossanc: [390, 19, 50, 'raízes', 'anel'],
  tideboss: [460, 22, 62, 'leque', 'onda'],
  quartzboss: [550, 27, 38, 'queda', 'abalo'],
  griffinboss: [560, 23, 102, 'bote', 'espiral'],
  spectre: [780, 28, 70, 'eco', 'cruz'],
  leviathan: [1050, 32, 66, 'onda', 'corrente'],
  sentinel: [1250, 34, 54, 'escudo', 'bote'],
  empress: [1450, 39, 72, 'eclipse', 'espiral'],
  vael: [2300, 42, 86, 'raízes', 'corrente', 'eclipse', 'aurora'],
  bell: [470, 22, 48, 'anel', 'abalo'],
  hound: [620, 27, 116, 'bote', 'cruz'],
  pitcher: [520, 26, 28, 'raízes', 'leque'],
  swan: [780, 32, 64, 'onda', 'queda'],
  clock: [910, 30, 70, 'espiral', 'eco'],
  clam: [380, 26, 20, 'escudo', 'anel'],
  phoenix: [2000, 44, 108, 'espiral', 'aurora'],
  elk: [2160, 46, 81, 'eclipse', 'raízes'],
};
for (let [i, key] of artOrder.entries()) {
  let [hp, dmg, speed] = patterns[key] || [94 + (i % 6) * 13, 16 + (i % 9), 58 + ((i * 13) % 68)];
  let d = (ENEMY_DEFS[key] ??= {
    name: newNames[key],
    hp,
    speed,
    dmg,
    xp: patterns[key] ? 380 : 84,
    coins: patterns[key] ? 140 : 17,
    color: '#ffd25a',
    r: patterns[key] ? 47 : 25,
  });
  d.art = i < 36 ? 'beasts' + i : 'extra' + (i - 36);
}
for (let [type, [hp, dmg, speed]] of Object.entries(patterns))
  Object.assign(ENEMY_DEFS[type], { hp, dmg, speed });
const shooters =
  'moth lumefish misteel lumespirit spirit stormcrow heightserpent book pumpkin witch mask ray'.split(' ');
const tanks = 'guardian fraggolem trunk snail crystalbeetle crab'.split(' ');
const flyers = 'stonebat'.split(' ');
for (const [key, d] of Object.entries(ENEMY_DEFS)) {
  d.style = patterns[key]
    ? 'chefe'
    : shooters.includes(key)
      ? 'magia'
      : tanks.includes(key)
        ? 'guarda'
        : flyers.includes(key)
          ? 'voo'
          : key.endsWith('wolf') || key === 'raizlobo'
            ? 'alcateia'
            : 'caça';
  if (key==='boar') d.style='carga';
  if(['rootspider','spider'].includes(key)) d.style='teia';
  d.weak =
    d.style === 'guarda' ||
    d.style === 'alcateia' ||
    ['boar','spider','rootspider','mushjump','floralguardian','cloudgoat','fox','pirate','hedgehog','hound','clock','clam','bell','scorpion','leviathan', 'sentinel', 'quartzboss', 'tideboss'].includes(key)
      ? 'lari'
      : 'lia';
}
