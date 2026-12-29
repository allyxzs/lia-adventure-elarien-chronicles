'use strict';
// O centro de cada célula fica em (80+160*x,80+160*y). Pontos de roteiro
// e obstáculos compartilham a planta. ~ água, # muralha, = ponte, + trilha.
const chapters = {
  jardins: [
    'Jardins de Auralis',
    0,
    'book hedgehog',
    '',
    `
tft..A..t.ft
t.C.~~~...ft
.f..~1~..n.t
..+++==+++..
<+n+..f..++>
t..2..~..3.t
.f....~..e.f
ttft.S..ftft`,
  ],
  biblioteca: [
    'Biblioteca Astral',
    13,
    'book mask',
    '',
    `
BBBB.BB.BBBB
B.C..2...n.B
B.BB....BB.B
..B..DD..B..
<...1..n..3.
B.B..BB..B.B
B.S.e..e...B
BBBB....BBBB`,
  ],
  subsolo: [
    'Subsolo do Grande Portão',
    8,
    'snail mask book',
    'bell',
    `
##.C..#..e.#
#.e.#.#.##.#
#..##.1..#.#
..n.#.##...#
<.+...#..X.>
#.#.2...#...
#S#...#3#.e#
#...#.#...##`,
  ],
  noctel: [
    'Ruínas de Noctel',
    3,
    'mask pumpkin',
    'spectre',
    `
.t...G..R.t.
.RC....n..R.
..###..###..
t..e..+....t
<++++++..X.>
t.S...+....t
..R..e..R...
t..t.A..t..t`,
  ],
  cinzas: [
    'Rota das Cinzas',
    10,
    'fox scorpion hedgehog',
    'hound',
    `
r..r.C.r..rr
.r.e.~~..X..
..r..~~....r
.n..+==+..nr
<++++~~++++>
..r.e~~.e..r
rS...==...r.
rr.r.~~.r..r`,
  ],
  pantano: [
    'Pântano dos Véus',
    15,
    'witch pumpkin hermit',
    'pitcher',
    `
t..~..t.~..t
.C.~.1..~.et
t..=..t.=...
..e~t...~.X.
<++=+n~~=++>
t.S~..e.~..t
..2=..t.=3..
tt.~.tt.~.tt`,
  ],
  porto: [
    'Porto de Lunamar',
    7,
    '',
    '',
    '' +
      `
HH..T.HH..T.
..n....n....
....D....n..
..S..+++....
<+++++n++++>
..W..+..W...
~~=~~=~~=~~~
~~V~~V~~V~~~`,
  ],
  costa: [
    'Costa das Marés',
    6,
    'crab pirate ray',
    'leviathan',
    `
~~~~~~~~~~~~
~V~~..C..~~~
....n..r...~
..r.e......~
<+++++...X.>
..S..er....~
~...r...e..~
~~~~..~~~~~~`,
  ],
  fortaleza: [
    'Fortaleza da Penumbra',
    8,
    'pirate snail mask',
    'sentinel',
    `
T##..G..###T
..C.#.#....#
#.e.#1#.n..#
#.#.....#..#
<.2.#e#..X.>
#.#.#.#....#
.S..#3#..e.#
T##.....###T`,
  ],
  santuario: [
    'Santuário das Memórias',
    14,
    'book lumespirit',
    'swan',
    `
.t..A..A..t.
..1..n...C..
~..~....~..~
t..=..2.=..t
<.n~....~X.>
...~..e.~...
t.S=....=3.t
.tt~.AA.~tt.`,
  ],
  eclipse: [
    'Planalto do Eclipse',
    11,
    'scorpion ray fox',
    'empress',
    `
rr.r....r.rr
..C..A.....r
.r.##..##...
..e..n.....r
<.+++++..X.>
r.S........r
...##..##...
rr...e..r.rr`,
  ],
  palacio: [
    'Palácio da Aurora Partida',
    12,
    'mask book snail',
    'clock',
    `
TT..AGGA..TT
..C..1...n..
.R.##..##.R.
...#..e.#...
<.2..nn..3.>
...#....#...
.R.S.e..X.R.
TT..A..A..TT`,
  ],
  coracao: [
    'Coração de Elarien',
    13,
    '',
    'vael',
    `
~~.A..G..A~~
~...n......~
.R...+++..R.
....+++++...
<..+++.X++..
....+++++...
.R.S.+++..R.
~~.A..A..A~~`,
  ],
};
const decor = {
  t: ['forest-willow', 192, 181],
  f: ['m2-flowerbush', 112, 70],
  A: ['extra15', 147, 162],
  B: ['extra8', 155, 158],
  D: ['extra9', 138, 120],
  T: ['extra12', 200, 222],
  H: ['m2-house-blue', 192, 170],
  R: ['t5-ruin1', 153, 142],
  G: ['extra13', 210, 202],
  V: ['extra14', 172, 169],
  W: ['m2-barrel', 70, 80],
  r: ['t4-rock4', 143, 110],
};
const routes = Object.keys(chapters);
// Expedições opcionais. A ordem da rota principal é independente.
chapters.varzea = [
  'Várzea dos Sinos',
  0,
  'glassfrog floralguardian raizlobo',
  '',
  `
tt..f..A..tt
t.C.~~~~.e.t
...=...=...f
.~.=.R.=.~~.
<+++..+=+++>
t.n~.e.~..ft
..S~...~..e.
tt.~.f.~~..t`,
];
chapters.avesso = [
  'Ilhas do Avesso',
  6,
  'ray mistwolf',
  'bordador',
  `
~~~.R..R.~~~
~.C..~~..A.~
~.e.~..~...~
..==.++.==..
<.n.++++.X..
..==.++.==..
~.S.~..~.e.~
~~~.A..A.~~~`,
];
function exit(x, y, to, sx, sy, req) {
  return { x, y, to, sx, sy, req, pc: 'blue', label: AREAS[to].name };
}
function prop(a, img, x, y, w, h, solid = true) {
  a.props.push({ img, x: x - w / 2, y: y - h, base: y, w, h });
  if (solid) a.obstacles.push(rect(x - w * 0.36, y - 32, w * 0.72, 32));
}
for (const [key, [name, tile, types, boss, plan]] of Object.entries(chapters)) {
  let a = (AREAS[key] = {
    name,
    tile,
    music: tile === 0 ? 'forest' : 'temple',
    w: 1920,
    h: 1280,
    spawn: { x: 165, y: 720 },
    npcs: [],
    enemies: [],
    waters: [],
    obstacles: [],
    walls: [],
    props: [],
    sites: [],
    flowers: [],
    chests: [],
    exits: [],
    propsOnly: true,
    patches: [],
    places: [],
  });
  let idx = 0;
  plan
    .trim()
    .split('\n')
    .forEach((line, j) =>
      [...line].forEach((c, i) => {
        const x = i * 160 + 80,
          y = j * 160 + 80,
          r = rect(x - 80, y - 80, 160, 160);
        if (c === '~' || c === '#') {
          (c === '~' ? a.waters : a.walls).push(r);
          a.obstacles.push(r);
        }
        if (c === '+' || c === '=') a.patches.push({ ...r, tile: c === '=' ? 7 : tile === 13 ? 12 : 2 });
        if (c === 'n') a.places.push({ x, y });
        if (c === 'S') a.campfire = { x, y };
        if (c === 'C')
          a.chests.push({ x, y, coins: 42 + routes.indexOf(key) * 4, item: 'Fragmento de Cristal' });
        if (c === 'X') a.bossSpawn = { x, y, type: boss };
        if (c === 'e') a.enemies.push([types.split(' ')[idx++ % types.split(' ').length], x, y]);
        if ('123'.includes(c)) a.sites.push({ kind: 'seal', x, y, num: +c });
        if (decor[c]) {
          let [img, w, h] = decor[c];
          prop(a, img, x, y + 47, w, h, c !== 'f');
        }
      }),
    );
}
AREAS.forest.exits = [exit(1536, 1990, 'village', 960, 948)];
AREAS.auralis.exits.push(exit(2200, 730, 'jardins', 165, 720));
AREAS.jardins.exits.push(
  exit(80, 720, 'auralis', 2110, 730),
  exit(1840, 720, 'biblioteca', 165, 720, 'garden'),
);
AREAS.biblioteca.exits.push(
  exit(80, 720, 'jardins', 1750, 720),
  exit(1810, 720, 'auralis', 1150, 380, 'archive'),
);
for (let i = 2; i < routes.length; i++) {
  const a = AREAS[routes[i]];
  a.exits.push(i === 2 ? exit(80, 720, 'auralis', 1150, 380) : exit(80, 720, routes[i - 1], 1750, 720));
  if (i < routes.length - 1) a.exits.push(exit(1840, 720, routes[i + 1], 165, 720, 'plot'));
}
AREAS.auralis.exits.push(exit(1150, 260, 'subsolo', 165, 720, 'vault'));
AREAS.auralis.sites.shift();
prop(AREAS.auralis, 'extra13', 1150, 250, 330, 240, false);
const lands = {
  cripta: 8,
  vale: 0,
  miralume: 2,
  rota: 0,
  lago: 1,
  ilha: 14,
  bosque: 1,
  mina: 8,
  galerias: 11,
  montanhas: 11,
  ponte: 7,
  observatorio: 13,
  auralis: 3,
  caverna: 8,
};
for (const [k, v] of Object.entries(lands)) AREAS[k].tile = v;
const rooms = [
  ['village', 'Casa de Nara', 850, 795, 10, 7, 'inn', 'Nara', 9],
  ['miralume', 'Botica de Lysera', 340, 915, 9, 7, 'potions', 'Lysera', 2],
  ['miralume', 'Forja do Cobre', 1190, 935, 11, 3, 'forge', 'Ciro', 19],
  ['auralis', 'Guilda das Rotas', 430, 1150, 9, 13, 'gear', 'Elis', 23],
  ['auralis', 'Capela de Vidro', 1790, 1120, 15, 12, 'bless', 'Irmã Liv', 28],
  ['porto', 'Estalagem da Vela', 300, 430, 10, 7, 'inn', 'Benta', 30],
  ['porto', 'Oficina Naval', 1500, 430, 11, 7, 'forge', 'Damião', 33],
  ['porto', 'Empório das Ilhas', 900, 440, 9, 3, 'gear', 'Zahir', 27],
  ['jardins', 'Solar da Rainha', 1310, 995, 8, 12, 'archive', 'Célia', 21],
  ['vale', 'Refúgio dos Ventos', 790, 1140, 10, 7, 'inn', 'Juno', 24],
];
rooms.forEach(([parent, name, x, y, detail, tile, service, owner, face], i) => {
  const id = 'room' + i,
    host = AREAS[parent];
  const room = (AREAS[id] = {
    name,
    tile,
    room: true,
    music: 'village',
    w: 960,
    h: 544,
    spawn: { x: 480, y: 405 },
    propsOnly: true,
    obstacles: [],
    props: [],
    npcs: [{ id, name: owner, x: 480, y: 230, face, service }],
    enemies: [],
    flowers: [],
    chests: [],
    sites: [],
    exits: [exit(480, 484, parent, x, y + 65)],
  });
  prop(room, 'extra' + detail, 205, 210, 198, 183);
  prop(room, 'extra8', 737, 190, 184, 170);
  prop(room, 'extra9', 483, 135, 140, 115);
  for (let px of [65, 890]) prop(room, 't5-brazier', px, 355, 70, 108);
  prop(
    host,
    i === 2 ? 'm2-forge' : i === 4 ? 'extra12' : ['m2-house-red', 'm2-house-orange', 'm2-house-blue'][i % 3],
    // Deslocamento da porta na imagem original em relação ao centro da fachada.
    x + [5,32,25,5,0,0,5,32,0,5][i],
    y - 30,
    228,
    185,
  );
  (host.exits ??= []).push(exit(x, y, id, 480, 405));
});
AREAS.lago.exits.push(exit(375, 1320, 'varzea', 165, 720, 'waterRoad'));
AREAS.varzea.exits.push(exit(80, 720, 'lago', 355, 1250), exit(1820, 720, 'vale', 620, 720, 'bells'));
AREAS.porto.exits.push(exit(1330, 835, 'avesso', 165, 720, 'reflection'));
AREAS.avesso.exits.push(exit(80, 720, 'porto', 1330, 735));
for (const [k, id, name, face] of [
  ['varzea', 'iara', 'Iara', 36],
  ['avesso', 'dario', 'Dário', 37],
]) {
  const a = AREAS[k];
  a.npcs.push({ ...a.places[0], id, name, face });
  a.expedition = true;
}
const orders = {
  jardins: '213',
  biblioteca: '312',
  subsolo: '132',
  pantano: '231',
  fortaleza: '321',
  santuario: '123',
  palacio: '312',
};
const instruct = {
  jardins: 'Os jardins bebem do meio (2), da nascente (1) e do mar (3).',
  biblioteca: 'A última página (3) cita a primeira, que cita a segunda.',
  subsolo: 'Uma batida, três, duas. A engrenagem imita o coração.',
  pantano: 'Mel fareja o trilho. Use Q com Lari nas pedras 2, 3 e 1.',
  fortaleza: 'A sentinela conta de trás para a frente, de três até um.',
  santuario: 'A coruja alcança as memórias. Use Q com Lia na ordem crescente.',
  palacio: 'O eclipse devolve o código da Biblioteca. Três, um, dois.',
};
const cast = {
  sylwen: [
    'biblioteca',
    0,
    'Sylwen',
    'O rei riscou um nome de cada folha. Quando restaurei a tinta, li o nome da minha mãe. A Semente guarda as lembranças que ele arrancou de nós.',
  ],
  kael: [
    'noctel',
    1,
    'Kael',
    'Eu guardei a porta enquanto o rei apagava Noctel. Ouvi minha filha chamar e obedeci à ordem de ficar. Desta vez eu abro o caminho.',
  ],
  nerion: [
    'porto',
    3,
    'Nerion',
    'Minha tripulação está presa na maré. Com a memória do mar posso guiá-la para casa. Mas quem guardar a luz terá mais força contra o Leviatã.',
  ],
  aelora: [
    'santuario',
    4,
    'Aelora',
    'Vaelthar me pediu uma manhã sem despedidas. Dei a ele um único dia. Ele o repetiu por cem anos. As flores murcharam no lugar de quem já devia partir.',
  ],
  vaelthar: [
    'coracao',
    5,
    'Vaelthar',
    'Minha filha plantou a primeira flor. O último dia dela ainda vive aqui. Se vocês libertarem o tempo, como vou me lembrar da voz dela?',
  ],
};
for (const [id, [key, face, name, text]] of Object.entries(cast))
  AREAS[key].npcs.push({ id, face, name, text, ...AREAS[key].places.shift() });
const trials = { ilha: 'phoenix', caverna: 'elk', bosque: 'clam' };
for (const [key, type] of Object.entries(trials)) AREAS[key].trial = type;
AREAS.bosque.bossSpawn = { type: 'clam', x: 1310, y: 790 };
delete AREAS.bosque.trial;
AREAS.palacio.enemies.push(['snail', 1300, 850]);
AREAS.pantano.enemies.push(['hermit', 1140, 1080]);
const originals = [
  'viajante',
  'ancia',
  'cartografo',
  'ferreiroM',
  'comercianteM',
  'crianca',
  'guardiaoVila',
  'pescadora',
  'sabioBosque',
  'mineiro',
  'explorador',
  'bibliotecaria',
  'conselheiro',
  'curadora',
  'viajanteA',
];
for (const a of Object.values(AREAS))
  for (const n of a.npcs || []) {
    const i = originals.indexOf(n.id);
    if (i >= 0) n.face = [32, 20, 22, 8, 7, 25, 23, 15, 35, 18, 12, 13, 10, 34, 29][i];
  }
// Pistas únicas para exploração. As recompensas são vinculadas ao mundo salvo.
const echoes = {
  village: [1080, 440, 'O jardim de Yume conserva uma pétala da primeira aurora.'],
  campos: [620, 610, 'Uma fita de Mel marca a curva do velho rio.'],
  forest: [1490, 1350, 'No avesso das folhas há um mapa desenhado a bico.'],
  templepath: [840, 730, 'A inscrição dos pedreiros pede que se devolva a luz.'],
  temple: [1400, 970, 'Uma pegada minúscula na argamassa do altar.'],
  cripta: [750, 880, 'Uma carta de Kael, sem destinatário.'],
  vale: [1340, 730, 'A névoa se abre sobre um antigo caminho de correio.'],
  miralume: [1090, 520, 'O primeiro frasco de Lysera traz o nome de sua mestra.'],
  rota: [980, 580, 'Uma rede de prata reteve a memória do rio.'],
  lago: [520, 680, 'O reflexo mostra uma segunda ilha no céu.'],
  ilha: [720, 600, 'O espelho mostra a vila coberta de flores.'],
  bosque: [730, 690, 'Uma luz responde do coração do tronco.'],
  caverna: [460, 450, 'O eco repete a canção do filhote.'],
  mina: [1580, 700, 'O cristal guarda as vozes do último turno.'],
  galerias: [640, 480, 'Há flores crescendo no escuro.'],
  montanhas: [440, 1090, 'Penas do grifo apontam para o leste.'],
  ponte: [1110, 520, 'Uma vela rasgada guarda o brasão de Nerion.'],
  observatorio: [840, 670, 'O norte se move quando a aurora para.'],
  auralis: [1400, 810, 'As pedras da praça vieram de Noctel.'],
};
const memorySites = {
  jardins: [1460, 235],
  biblioteca: [575, 1030],
  subsolo: [1655, 759],
  noctel: [254, 839],
  cinzas: [1570, 1028],
  pantano: [911, 378],
  porto: [1340, 1095],
  costa: [254, 415],
  fortaleza: [1396, 168],
  santuario: [800, 860],
  eclipse: [1602, 477],
  palacio: [902, 875],
  coracao: [1272, 928],
};
for (let [i, k] of routes.entries())
  echoes[k] = [
    ...memorySites[k],
    [
      'A rainha enxertou aqui o último ramo de Noctel.',
      'Há uma folha em branco para cada amanhã que não chegou.',
      'A roda foi montada ao contrário.',
      'A espada de Kael nunca deixou a bainha.',
      'Sementes de pinho resistiram ao fogo.',
      'Um barquinho de casca traz o nome de Lia.',
      'O diário de bordo se repete desde a página oito.',
      'Uma concha chama os marinheiros pelo nome.',
      'No escudo há um pedido de perdão.',
      'Esta fita era da filha de Vaelthar.',
      'A noite escondia a primeira estrela.',
      'A coroa pesa menos que uma flor.',
      'Agora o tempo volta a correr.',
    ][i],
  ];
// As peças transitáveis das três portas usam o mesmo recorte da colisão.
for (let k of ['mina', 'observatorio', 'bosque']) {
  const a = AREAS[k];
  a.walls = a.obstacles.filter(
    (o) => !o.gateFlag && (o.w >= 400 || o.h >= 350 || o.x === 1250 || o.x === 1620 || o.x === 1060),
  );
}
const furniture = {
  jardins: [
    [1, 970, 495, 175],
    [0, 250, 920, 144],
    [0, 720, 480, 125],
    [0, 1220, 480, 125],
    [0, 1210, 910, 135],
  ],
  biblioteca: [
    [2, 958, 370, 170],
    [3, 490, 700, 116],
    [3, 1440, 702, 116],
    [2, 954, 1060, 163],
  ],
  subsolo: [
    [4, 240, 410, 145],
    [4, 1020, 650, 155],
    [4, 1310, 990, 140],
  ],
  noctel: [
    [5, 900, 572, 158],
    [5, 1220, 1000, 182],
    [5, 460, 980, 144],
  ],
  cinzas: [
    [6, 314, 476, 204],
    [6, 1110, 514, 186],
    [6, 1456, 938, 196],
  ],
  pantano: [
    [7, 638, 880, 145],
    [7, 1010, 516, 126],
    [7, 1320, 908, 130],
  ],
  porto: [
    [8, 700, 477, 133],
    [8, 1720, 877, 130],
    [8, 682, 944, 122],
  ],
  costa: [
    [9, 717, 385, 140],
    [9, 1290, 910, 170],
    [9, 1687, 462, 140],
    [9, 397, 875, 102],
  ],
  fortaleza: [
    [10, 335, 511, 180],
    [10, 1200, 481, 193],
    [10, 1640, 984, 180],
  ],
  santuario: [
    [11, 640, 530, 180],
    [11, 1340, 567, 200],
    [11, 790, 930, 190],
  ],
  eclipse: [
    [12, 785, 513, 198],
    [12, 1240, 513, 198],
    [12, 784, 1010, 188],
    [12, 1240, 1010, 188],
  ],
  palacio: [
    [13, 965, 525, 176],
    [12, 1460, 495, 147],
    [12, 425, 495, 147],
  ],
  coracao: [
    [14, 1130, 430, 272],
    [11, 705, 1000, 165],
    [11, 1525, 1000, 165],
  ],
  mina: [
    [15, 870, 660, 150],
    [15, 1340, 570, 124],
    [15, 490, 1160, 146],
  ],
  galerias: [
    [15, 1230, 477, 160],
    [15, 685, 890, 160],
  ],
  observatorio: [
    [2, 647, 535, 180],
    [2, 1312, 890, 172],
  ],
  auralis: [
    [1, 990, 580, 180],
    [12, 820, 335, 181],
    [12, 1490, 330, 181],
  ],
  lago: [
    [9, 1770, 470, 116],
    [9, 1710, 328, 114],
  ],
  caverna: [
    [15, 445, 511, 170],
    [15, 805, 515, 145],
  ],
};
for (const [k, set] of Object.entries(furniture)) {
  const a = AREAS[k];
  for (const [i, x, y, h] of set) prop(a, 'land' + i, x, y, h, h);
}

// Marcos do cais, jardins ribeirinhos e restos da frota nas margens.
for (const [region, landmarks] of Object.entries({
  varzea: [
    ['forest-lily', 521, 881, 69, 42],
    ['forest-lotus', 590, 993, 68, 49],
    ['forest-lily', 542, 1145, 80, 45],
    ['forest-lanternpost', 273, 797, 54, 136],
    ['forest-fern', 458, 898, 68, 50],
    ['m2-daisies', 226, 979, 82, 48],
    ['m2-flowers-yellow', 414, 1140, 119, 55],
    ['forest-grass', 649, 940, 55, 37],
    ['forest-lanternpost', 1096, 804, 54, 136],
    ['forest-lanternpost', 1321, 805, 54, 136],
    ['forest-lotus', 1164, 1016, 70, 50],
    ['forest-lily', 920, 249, 72, 46],
    ['m2-flowerbush', 1537, 504, 103, 57],
    ['forest-lily', 1570, 569, 78, 39],
  ],
  avesso: [
    ['land10', 1820, 755, 147, 145],
    ['land9', 1110, 421, 96, 82],
    ['land11', 1622, 955, 101, 79],
    ['land11', 1404, 468, 93, 78],
    ['m2-barrel', 1652, 890, 54, 67],
    ['m2-barrel', 1688, 906, 47, 59],
    ['m2-lamp2', 1248, 639, 60, 110],
    ['m2-lamp2', 1248, 926, 60, 110],
    ['t4-rock3', 1544, 1067, 82, 69],
    ['t4-rock2', 1198, 1025, 76, 58],
    ['land9', 334, 599, 100, 85],
    ['m2-barrel', 306, 632, 51, 66],
    ['m2-lamp2', 564, 625, 60, 110],
    ['land11', 551, 901, 96, 74],
    ['m2-stones', 1649, 544, 65, 34],
    ['m2-stones', 1350, 944, 65, 34],
  ],
})) {
  for (const [img, x, y, w, h] of landmarks) prop(AREAS[region], img, x, y, w, h, false);
}
