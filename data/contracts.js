'use strict';
// Cidade de origem, retrato, morador, título, pista, condição, desfecho
const jobs = [
  [
    'village',
    7,
    'Rosa',
    'Sementes antigas',
    'Chame a coruja no jardim a leste do poço, perto do centro da vila.',
    (s) => s.secrets.village,
    'Uma pétala! Agora sei de que cor plantar a praça.',
  ],
  [
    'campos',
    6,
    'Davi',
    'O laço de Mel',
    'Use Mel para farejar o prado a oeste da fazenda.',
    (s) => s.secrets.campos,
    'Vou costurar dois sinos na fita. Assim ela sempre acha o rebanho.',
  ],
  [
    'forest',
    12,
    'Ivo',
    'Um javali sem trilha',
    'Afaste um javali de musgo das trilhas.',
    (s) => s.kills.boar,
    'O primeiro carro de mantimentos já passou.',
  ],
  [
    'templepath',
    28,
    'Dara',
    'Pedras que falam',
    'Decifre as três pedras rúnicas do caminho.',
    (s) => s.runesLit === 3,
    'Ouvi as pedras cantando sob os meus pés.',
  ],
  [
    'temple',
    34,
    'Luz',
    'A quarta cor',
    'Encontre a marca a leste do altar inferior com a coruja.',
    (s) => s.secrets.temple,
    'A quarta luz era a de uma criança com uma vela.',
  ],
  [
    'cripta',
    31,
    'Téo',
    'Correio subterrâneo',
    'Ligue o cristal da cripta e encontre a carta a sudoeste.',
    (s) => s.side.criptaSecret && s.secrets.cripta,
    'Vou entregar isto ao exilado. Espero que aceite.',
  ],
  [
    'vale',
    11,
    'Dália',
    'A névoa e o fogo',
    'Atravesse o vale ao norte. Ilumine as três lanternas do bosque.',
    (s) => s.side.bosqueSecret,
    'Os viajantes voltaram pela antiga clareira.',
  ],
  [
    'miralume',
    30,
    'Filó',
    'Receita de viagem',
    'Leve um Orvalho da botica para a cozinha.',
    (s) => s.inv.Orvalho,
    'Com uma gota o caldo dura toda a travessia.',
    'Orvalho',
  ],
  [
    'rota',
    16,
    'Rui',
    'Tábuas à deriva',
    'Conserte a ponte ao sul da rota.',
    (s) => s.side.ponteRota,
    'Minha canoa enfim pode descansar.',
  ],
  [
    'lago',
    15,
    'Bento',
    'Debaixo do espelho',
    'Baixe a água e explore a Ilha do Reflexo.',
    (s) => s.discovered.includes('ilha'),
    'Eu sabia que aquilo era um degrau!',
  ],
  [
    'ilha',
    17,
    'Sira',
    'Canção virada',
    'Registre o eco do centro da ilha e o da margem oeste do lago com Q.',
    (s) => s.secrets.ilha && s.secrets.lago,
    'Agora o refrão funciona nos dois sentidos.',
  ],
  [
    'bosque',
    26,
    'Íria',
    'A concha no bosque',
    'Vença a Madrepérola Cega junto às árvores do leste.',
    (s) => s.defeated.clam,
    'Um dia o mar chegou até aqui. Essa pérola prova.',
  ],
  [
    'caverna',
    32,
    'Eva',
    'Patinhas molhadas',
    'Reúna o filhote com Nina na Rota do Rio.',
    (s) => s.side.lostEntregue,
    'Nina já pendurou o guizo no pescoço dele.',
  ],
  [
    'mina',
    18,
    'Gil',
    'Fim do turno',
    'Recupere a caixa de Bram e devolva a ele.',
    (s) => s.side.mineiroDone,
    'Com as ferramentas ele pôde soltar o elevador.',
  ],
  [
    'galerias',
    19,
    'Otto',
    'Fundo falso',
    'Acione a ponte e descubra as flores a noroeste com Q.',
    (s) => s.side.galeriaPonte && s.secrets.galerias,
    'Vou cuidar daquelas flores mesmo no turno da noite.',
  ],
  [
    'montanhas',
    22,
    'Enzo',
    'Pedra sobre pedra',
    'Registre um golem fragmentado no bestiário.',
    (s) => s.kills.fraggolem,
    'Cada parte responde ao mesmo pulso. Fascinante!',
  ],
  [
    'ponte',
    14,
    'Mara',
    'Pano de proa',
    'Investigue a parte central do convés com Mel.',
    (s) => s.secrets.ponte,
    'Vou remendar a vela com fio de prata.',
  ],
  [
    'observatorio',
    29,
    'Lino',
    'O norte perdido',
    'Desperte os cristais e procure a estrela ao sul com a coruja.',
    (s) => s.side.obsGate && s.secrets.observatorio,
    'A estrela dança, mas ainda guia quem sabe esperar.',
  ],
  [
    'auralis',
    24,
    'Flora',
    'Tecer a verdade',
    'Leia o arquivo da Biblioteca com Sylwen.',
    (s) => s.side.sylwen,
    'Vou bordar cada nome de volta no estandarte.',
  ],
  [
    'jardins',
    11,
    'Nilo',
    'A raiz da família',
    'Visite o Solar da Rainha e ouça Célia.',
    (s) => s.side.solar,
    'As roseiras são de Noctel! Vou devolver as mudas.',
  ],
  [
    'biblioteca',
    13,
    'Luna',
    'Índice rebelde',
    'Silencie um Grimório Faminto.',
    (s) => s.kills.book,
    'As letras voltaram para as lombadas.',
  ],
  [
    'subsolo',
    8,
    'Bóris',
    'Silêncio de bronze',
    'Desarme o Sino da Vigília.',
    (s) => s.defeated.bell,
    'Depois de tanto tempo, consigo ouvir meu coração.',
  ],
  [
    'noctel',
    23,
    'Helena',
    'Perdão na muralha',
    'Ouça Kael e procure a espada a oeste com Mel.',
    (s) => s.side.kael && s.secrets.noctel,
    'Meu pai ficou. Eu também. Está na hora de conversarmos.',
  ],
  [
    'cinzas',
    6,
    'Elo',
    'Rastro triplo',
    'Proteja a caravana do Cérbero nas cinzas.',
    (s) => s.defeated.hound,
    'Já não ouvimos as três gargantas ao anoitecer.',
  ],
  [
    'pantano',
    26,
    'Mila',
    'Herbário mortal',
    'Vença a Orquídea Voraz e investigue as pedras com Mel.',
    (s) => s.defeated.pitcher && s.side.pantano,
    'Preparei o antídoto. Você salvou o povo do brejo.',
  ],
  [
    'porto',
    31,
    'Luca',
    'O último despacho',
    'Decida com Nerion o destino dos marinheiros.',
    (s) => s.choices.tide,
    'Vou escrever o que aconteceu. Até a parte difícil.',
  ],
  [
    'costa',
    14,
    'Ari',
    'A voz das conchas',
    'Escute com a coruja o eco a oeste da costa.',
    (s) => s.secrets.costa,
    'É a voz do meu irmão. Eu nunca esqueci.',
  ],
  [
    'fortaleza',
    10,
    'Heitor',
    'Rendição',
    'Desarme a Sentinela da Penumbra.',
    (s) => s.defeated.sentinel,
    'Os soldados largaram os escudos. O cerco acabou.',
  ],
  [
    'santuario',
    34,
    'Ayla',
    'Último inverno',
    'Vença o Cisne do Inverno e fale com Aelora.',
    (s) => s.side.aelora && s.defeated.swan,
    'A água descongelou. Ouça os sapos!',
  ],
  [
    'eclipse',
    35,
    'Elmo',
    'Três pontos de luz',
    'Descubra pelo menos doze memórias escondidas com Q.',
    (s) => Object.keys(s.secrets).length >= 12,
    'Vejo uma constelação nova atrás do eclipse.',
  ],
  [
    'palacio',
    21,
    'Aurélia',
    'Um minuto a mais',
    'Vença o Oráculo de Latão.',
    (s) => s.defeated.clock,
    'O ponteiro quebrou. Este minuto é nosso.',
  ],
  [
    'village',
    25,
    'Nina Luz',
    'O ovo de vidro',
    'Volte à Ilha do Reflexo e vença a Fênix.',
    (s) => s.defeated.phoenix,
    'Uma pequena chama ficou. Vou mantê-la acesa.',
  ],
  [
    'auralis',
    27,
    'Azim',
    'O outono que faltava',
    'Libere o Cervo na Caverna dos Sussurros.',
    (s) => s.defeated.elk,
    'As folhas voltaram a cair no calendário.',
  ],
  [
    'porto',
    16,
    'Nuno',
    'Mar de lembranças',
    'Registre todos os 32 ecos de Elarien.',
    (s) => Object.keys(s.secrets).length === 32,
    'Vou levar estas histórias para o outro lado do mar.',
  ],
];
jobs.forEach(([key, face, name], i) => {
  let a = AREAS[key],
    p = a.places?.shift() || {
      x: a.spawn.x + (a.spawn.x < a.w / 2 ? 210 : -210),
      y: a.spawn.y + (i >= 31 ? -195 : 46),
    };
  (a.npcs ??= []).push({ ...p, id: 'job' + i, job: i, face, name, post: i >= 31 });
});
const gift = (i) =>
  i === 31
    ? gear[55]
    : i === 32
      ? gear[47]
      : i === 33
        ? gear[39]
        : gear[(i % 7) * 8 + Math.min(6, 1 + Math.floor(i / 5))];
function contract(n) {
  const i = n.job,
    [, , , title, hint, test, end, cost] = jobs[i],
    status = state.contracts[i];
  let msg = hint;
  if (!status) {
    state.contracts[i] = 'ativa';
    msg = title + ' • ' + hint + ' Depois volte para falar comigo.';
  } else if (status === 'feita') msg = end;
  else if (test(state)) {
    state.contracts[i] = 'feita';
    if (cost) grant(cost, -1);
    grant(gift(i));
    money(18 + i);
    gainXp(35 + i * 3);
    sfx.coin();
    msg = end + ' Receba ' + gift(i) + ' e ' + (18 + i) + ' moedas.';
  }
  speak(n, msg);
  saveGame();
}
Object.assign(
  AREAS.village.npcs.find((n) => n.id === 'job0'),
  { x: 1244, y: 620 },
);
