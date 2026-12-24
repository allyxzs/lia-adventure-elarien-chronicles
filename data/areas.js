'use strict';
function rect(x, y, w, h) {
  return { x, y, w, h };
}
function rectF(x, y, w, h, fg) {
  return { x, y, w, h, fg };
} // fg: como redesenhar na frente da Lia ('house'|'tall')
function rectT(x, y, w, h, cw) {
  return { x, y, w, h, fg: 'tree', cw };
} // árvore: colisão só no tronco; cw = largura da copa
const AREAS = {
  village: {
    name: '🌇 Vila do Pôr do Sol',
    music: 'village',
    w: 1920,
    h: 1080,
    ground: '#5d8a4a',
    ground2: '#547e43',
    groundImg: 'village-ground', // CHÃO NOVO (arte da criadora): grama com
    // as trilhas de terra da vila, sob todas as peças.
    propsOnly: true, // MAPA LIMPO (pedido da criadora): sem arte pintada de
    // fundo — a vila é só o chão de grama/trilhas + as peças com sprite
    // próprio (lotes 1, 2 e o banco). Tudo que não tinha sprite (lagoa,
    // cachoeira, galinheiro, celeiro, horta, casas e árvores pintadas)
    // saiu do mapa, e cada colisão abaixo pertence a UMA peça desenhada:
    // a física é exatamente o que se vê, sem parede invisível.
    spawn: { x: 960, y: 600 },
    obstacles: [
      rect(120, 80, 242, 205), // casa vermelha do topo (peça do lote 2)
      rect(488, 90, 180, 184), // casa laranja (lote 2)
      rect(832, 60, 236, 228), // casa da guilda, sem as bandeiras laterais (lote 1)
      rect(1198, 110, 225, 202), // loja do toldo listrado (lote 1)
      rect(262, 382, 132, 74), // moinho: cúpula (as pás giram no ar, fora da colisão)
      rect(256, 456, 146, 143), // moinho: torre de pedra até a base da peça (y 599)
      rect(392, 556, 50, 43), // arbustos e caixas desenhados na base leste do moinho
      rect(1344, 362, 268, 227), // ferreiro (lote 2)
      rect(1306, 498, 42, 34), // pilha de lenha desenhada a oeste do ferreiro
      rect(1646, 520, 72, 58), // placa do ferreiro (lote 2)
      rect(459, 740, 290, 226), // casa azul de baixo, com a cerquinha (lote 2)
      rect(993, 745, 320, 221), // casa vermelha de baixo, com girassol (folha de todos juntos)
      rect(1378, 745, 437, 205), // casa marrom comprida (lote 1)
      rect(912, 462, 106, 72), // poço da praça: só a base de pedra (lote 1)
      rect(32, 506, 238, 134), // plantação de trigo cercada (lote 1)
      rect(300, 612, 264, 26),
      rect(576, 596, 36, 44), // cercadinho de cerca + canto, ao lado do trigo (lote 1)
      rect(767, 514, 92, 28),
      rect(1067, 514, 92, 28), // bancos da praça (última peça do lote)
      rect(790, 388, 54, 50),
      rect(1082, 388, 54, 50),
      rect(790, 613, 54, 52),
      rect(1082, 613, 54, 52), // floreiras da praça (lote 2)
      rect(819, 388, 12, 16),
      rect(1077, 388, 12, 16),
      rect(819, 606, 12, 16),
      rect(1077, 606, 12, 16), // bases dos lampiões da praça (lote 2)
      rect(773, 920, 12, 15),
      rect(527, 511, 12, 15), // bases dos lampiões das ruas (lote 2)
      rect(1478, 336, 68, 16),
      rect(1093, 1011, 68, 16), // pedras: só a base das pedras grandes (lote 2)
      // troncos das árvores — a colisão é só o tronco da peça; a copa é
      // profundidade (a peça é desenhada por cima quando a Lia passa atrás)
      rectT(726, 138, 42, 34, 160),
      rectT(534, 430, 32, 26, 155),
      rectT(649, 714, 32, 26, 150), // árvores grandes (lote 2)
      rectT(1619, 195, 42, 34, 160),
      rectT(89, 425, 42, 34, 160), // árvores grandes (lote 2)
      rectT(58, 1044, 32, 26, 190),
      rectT(1838, 680, 30, 28, 175),
      rectT(1860, 1052, 28, 24, 175),
      rectT(1820, 249, 30, 30, 160), // cerejeiras (lote 1)
    ],
    npcs: [
      { id: 'yume', name: 'Yume', x: 430, y: 318, img: 'yume', expr: 'lia-expr-normal' },
      { id: 'tatsuya', name: 'Tatsuya', x: 1420, y: 655, img: 'tatsuya', expr: 'lia-expr-normal' },
    ],
    flowers: [
      { x: 250, y: 695 },
      { x: 1460, y: 345 },
      { x: 150, y: 640 },
    ],
    chests: [{ x: 1750, y: 1015, coins: 25 }],
    // SEM FOGUEIRA NA VILA (pedido da criadora): a fogueira da praça e a
    // plataforma de madeira sob ela saíram do mapa. Descansar e salvar
    // continua possível nas fogueiras da Floresta e do Templo.
    portal: { x: 960, y: 1035, to: 'forest', label: 'Floresta Sussurrante' },
    // MAPA 2 (pedido da criadora): a continuação do mapa 1 pela TRILHA DA
    // DIREITA (leste). Só desbloqueia quando TODAS as missões do mapa 1
    // estão completas (flores da Yume + falar com o Tatsuya, ou seja,
    // quest 'torches' em diante) — a trava fica no interact() e no desenho.
    portal2: { x: 1872, y: 540, to: 'campos', label: 'Campos de Elarien' },
    // AS PEÇAS SÃO O MAPA: cada sprite individual da criadora (lotes 1, 2
    // e o banco) é um objeto da vila, desenhado sobre a grama, com a
    // profundidade pela base (base = onde a peça encosta no chão = fundo
    // da colisão dela, na lista de obstáculos acima).
    props: [
      { img: 'map2-red-house', x: 110, y: 30, w: 262, h: 255, base: 285 }, // casa vermelha de duas chaminés (topo) — as chaminés dela viraram peças animadas (ver abaixo)
      {
        img: 'anim-chimney-0',
        anim: ['anim-chimney-0', 'anim-chimney-1', 'anim-chimney-2', 'anim-chimney-3'],
        fps: 3,
        x: 148,
        y: 94,
        w: 35,
        h: 65,
        base: 286,
      }, // CHAMINÉ ANIMADA (folha de animações da criadora): a chaminé desenhada da casa vermelha foi APAGADA do sprite dela e substituída por esta, com a fumaça subindo em 4 quadros — posição e tamanho medidos na chaminé original
      {
        img: 'anim-chimney-0',
        anim: ['anim-chimney-0', 'anim-chimney-1', 'anim-chimney-2', 'anim-chimney-3'],
        fps: 3,
        x: 236,
        y: 55,
        w: 44,
        h: 83,
        base: 286,
      }, // chaminé animada 2 da casa vermelha (a maior, do lado da cumeeira)
      { img: 'map2-orange-house', x: 480, y: 40, w: 196, h: 234, base: 274 }, // casa laranja (topo) — idem: chaminé apagada do sprite
      {
        img: 'anim-chimney-0',
        anim: ['anim-chimney-0', 'anim-chimney-1', 'anim-chimney-2', 'anim-chimney-3'],
        fps: 3,
        x: 516,
        y: 63,
        w: 42,
        h: 80,
        base: 275,
      }, // chaminé animada da casa laranja
      { img: 'map-guild', x: 790, y: 10, w: 336, h: 278, base: 288 }, // casa da guilda — idem: chaminé apagada do sprite
      {
        img: 'anim-chimney-0',
        anim: ['anim-chimney-0', 'anim-chimney-1', 'anim-chimney-2', 'anim-chimney-3'],
        fps: 3,
        x: 1000,
        y: 27,
        w: 51,
        h: 96,
        base: 289,
      }, // chaminé animada da guilda
      { img: 'map-shop', x: 1190, y: 50, w: 241, h: 262, base: 312 }, // loja do toldo listrado — idem: as DUAS chaminés apagadas do sprite
      {
        img: 'anim-chimney-0',
        anim: ['anim-chimney-0', 'anim-chimney-1', 'anim-chimney-2', 'anim-chimney-3'],
        fps: 3,
        x: 1359,
        y: 69,
        w: 48,
        h: 91,
        base: 313,
      }, // chaminé animada da loja (a grande, com fumaça)
      {
        img: 'anim-chimney-0',
        anim: ['anim-chimney-0', 'anim-chimney-1', 'anim-chimney-2', 'anim-chimney-3'],
        fps: 3,
        x: 1219,
        y: 92,
        w: 38,
        h: 71,
        base: 313,
      }, // chaminé animada pequena da loja (o potinho da esquerda do telhado)
      {
        img: 'windmill-0',
        anim: ['windmill-0', 'windmill-1', 'windmill-2', 'windmill-3'],
        fps: 2.5,
        x: 228,
        y: 327,
        w: 208,
        h: 272,
        base: 599,
      }, // moinho — AGORA GIRANDO com a folha nova da criadora (4 quadros: as pás alternam X e +); a colisão continua medida na torre de pedra
      { img: 'map-wheat', x: 26, y: 500, w: 250, h: 140, base: 640 }, // plantação de trigo cercada
      { img: 'map2-blacksmith', x: 1340, y: 350, w: 272, h: 239, base: 589 }, // ferreiro — idem: as duas chaminés apagadas do sprite
      {
        img: 'anim-chimney-0',
        anim: ['anim-chimney-0', 'anim-chimney-1', 'anim-chimney-2', 'anim-chimney-3'],
        fps: 3,
        x: 1504,
        y: 365,
        w: 47,
        h: 88,
        base: 590,
      }, // chaminé animada do ferreiro (a da fumaça)
      {
        img: 'anim-chimney-0',
        anim: ['anim-chimney-0', 'anim-chimney-1', 'anim-chimney-2', 'anim-chimney-3'],
        fps: 3,
        x: 1384,
        y: 386,
        w: 38,
        h: 71,
        base: 590,
      }, // chaminé animada da esquerda do ferreiro (a de pedra embutida na cumeeira)
      { img: 'map2-sign', x: 1640, y: 478, w: 110, h: 100, base: 578 }, // placa do ferreiro
      { img: 'map-well', x: 904, y: 386, w: 132, h: 148, base: 534 }, // poço da praça
      { img: 'map3-bench', x: 765, y: 486, w: 97, h: 66, base: 552 }, // banco oeste da praça
      { img: 'map3-bench', x: 1065, y: 486, w: 97, h: 66, base: 552 }, // banco leste da praça
      { img: 'map2-planter', x: 794, y: 394, w: 60, h: 44, base: 438 }, // floreiras da praça
      { img: 'map2-planter', x: 1079, y: 394, w: 60, h: 44, base: 438 },
      { img: 'map2-planter', x: 794, y: 621, w: 60, h: 44, base: 665 },
      { img: 'map2-planter', x: 1079, y: 621, w: 60, h: 44, base: 665 },
      { img: 'map2-lamp', x: 813, y: 329, w: 24, h: 74, base: 403 }, // lampiões da praça e das ruas
      { img: 'map2-lamp', x: 1071, y: 329, w: 24, h: 74, base: 403 },
      { img: 'map2-lamp', x: 813, y: 545, w: 24, h: 74, base: 619 },
      { img: 'map2-lamp', x: 1071, y: 545, w: 24, h: 74, base: 619 },
      { img: 'map2-lamp', x: 767, y: 861, w: 24, h: 74, base: 935 },
      { img: 'map2-lamp', x: 521, y: 452, w: 24, h: 74, base: 526 },
      { img: 'map2-blue-house', x: 450, y: 690, w: 305, h: 276, base: 966 }, // casa azul com cerquinha (embaixo) — idem: chaminé apagada do sprite
      {
        img: 'anim-chimney-0',
        anim: ['anim-chimney-0', 'anim-chimney-1', 'anim-chimney-2', 'anim-chimney-3'],
        fps: 3,
        x: 528,
        y: 726,
        w: 47,
        h: 88,
        base: 967,
      }, // chaminé animada da casa azul
      { img: 'map-red-house-bottom', x: 985, y: 690, w: 336, h: 276, base: 966 }, // casa vermelha de baixo, com girassol — idem: as duas chaminés apagadas do sprite
      {
        img: 'anim-chimney-0',
        anim: ['anim-chimney-0', 'anim-chimney-1', 'anim-chimney-2', 'anim-chimney-3'],
        fps: 3,
        x: 1054,
        y: 745,
        w: 45,
        h: 85,
        base: 967,
      }, // chaminé animada 1 da casa vermelha de baixo
      {
        img: 'anim-chimney-0',
        anim: ['anim-chimney-0', 'anim-chimney-1', 'anim-chimney-2', 'anim-chimney-3'],
        fps: 3,
        x: 1187,
        y: 734,
        w: 51,
        h: 96,
        base: 967,
      }, // chaminé animada 2 da casa vermelha de baixo
      { img: 'map-house', x: 1370, y: 700, w: 453, h: 250, base: 950 }, // casa marrom comprida
      { img: 'map2-tree', x: 667, y: 3, w: 160, h: 169, base: 172 }, // árvores grandes da VILA — CORREÇÃO (pedido da criadora): os quadros da folha da FLORESTA que tinham entrado aqui por engano SAÍRAM; voltou o sprite original da árvore grande do lote 2, o da vila, no mesmo centro e na mesma base de antes (a colisão continua só no tronco)
      { img: 'map2-tree', x: 470, y: 287, w: 160, h: 169, base: 456 },
      { img: 'map2-tree', x: 585, y: 571, w: 160, h: 169, base: 740 },
      { img: 'map2-tree', x: 1560, y: 60, w: 160, h: 169, base: 229 },
      { img: 'map2-tree', x: 30, y: 290, w: 160, h: 169, base: 459 },
      { img: 'map-cherry', x: 6, y: 919, w: 150, h: 151, base: 1070 }, // cerejeiras rosas da VILA — idem: voltou a cerejeira original do lote 1, a da vila, na mesma base
      { img: 'map-cherry', x: 1758, y: 557, w: 150, h: 151, base: 708 },
      { img: 'map-cherry', x: 1782, y: 925, w: 150, h: 151, base: 1076 },
      { img: 'map-cherry', x: 1760, y: 128, w: 150, h: 151, base: 279 },
      { img: 'map-fence', x: 300, y: 600, w: 132, h: 40, base: 640 }, // cercadinho ao lado do trigo
      { img: 'map-fence', x: 432, y: 600, w: 132, h: 40, base: 640 },
      { img: 'map-fence-corner', x: 564, y: 582, w: 62, h: 58, base: 640 }, // canto do cercadinho
      { img: 'map2-bush', x: 755, y: 320, w: 62, h: 57, base: 377 }, // arbustos decorativos (sem colisão)
      { img: 'map2-bush', x: 1180, y: 985, w: 62, h: 57, base: 1042 },
      { img: 'map2-bush', x: 300, y: 668, w: 62, h: 57, base: 725 },
      { img: 'map2-rocks', x: 1470, y: 300, w: 84, h: 52, base: 352 }, // pedras com musgo (colisão na base)
      { img: 'map2-rocks', x: 1085, y: 975, w: 84, h: 52, base: 1027 },
    ],
  },
  /* MAPA 2 — CAMPOS DE ELARIEN (folhas novas da criadora): a continuação
     do mapa 1 pela trilha da direita. O chão é a arte nova dela (grama,
     trilhas e o rio ao norte, com a lagoa a oeste); por cima vão as peças
     recortadas da FOLHA COMPLETA do mapa 2 (casas, celeiro, ferreiro,
     barracas, horta, cercado das ovelhas, ponte, cachoeira, árvores...),
     todas com a revisão clean máxima e a colisão medida na base de cada
     peça, na mesma fila única de profundidade da vila. É aqui que mora a
     LARI — e é aqui que ela entra para o grupo e vira jogável (tecla T). */
  campos: {
    name: '🌻 Campos de Elarien',
    music: 'campos',
    w: 1920,
    h: 1080,
    ground: '#5d8a4a',
    ground2: '#547e43',
    groundImg: 'map2-ground',
    propsOnly: true,
    spawn: { x: 90, y: 365 },
    obstacles: [
      // ÁGUA (correção da criadora): a colisão agora cobre TODA a água
      // pintada no chão, medida pixel a pixel na arte (lagoa a oeste, o
      // riacho do norte com a cachoeira, o rio dos dois lados da ponte e
      // a curva que sai pelo canto nordeste) — antes os retângulos eram
      // menores que a lagoa e o rio desenhados, e as personagens ANDAVAM
      // SOBRE A ÁGUA. A ponte (x 866–1074) continua sendo a travessia.
      rect(205, 126, 190, 194), // lagoa: corpo central
      rect(88, 165, 162, 143), // lagoa: lobo oeste (a margem curva medida na arte)
      rect(375, 165, 110, 100), // lagoa: lobo leste, ligando no rio
      rect(217, 2, 169, 128), // cachoeira e o riacho do norte que cai na lagoa (alargado: cobre também as pedras do leste da peça da cachoeira)
      rect(458, 166, 414, 94), // rio a oeste da ponte
      rect(1068, 162, 180, 80), // rio a leste da ponte (trecho reto)
      rect(1200, 162, 200, 108), // rio a leste: a margem sul desce um pouco
      rect(1372, 116, 84, 116), // rio a leste: a curva já começa a subir aqui
      rect(1436, 40, 150, 132), // curva do rio subindo para o norte
      rect(1540, 0, 150, 112), // rio subindo pelo canto nordeste
      rect(1660, 0, 80, 58), // boca do rio no canto do mapa
      rect(142, 450, 222, 88), // celeiro: base da peça
      rect(408, 484, 102, 38), // feno
      rect(436, 724, 196, 72), // horta de tomates e verduras
      rect(676, 742, 126, 62), // horta de abóboras
      rect(994, 556, 210, 110), // casa azul dos campos
      rect(1510, 494, 224, 84), // casa marrom comprida
      rect(1572, 758, 210, 82), // ferreiro dos campos
      rect(194, 834, 210, 84), // casa laranja com placa
      rect(1194, 378, 204, 60), // barraca vermelha do mercado
      rect(1458, 362, 120, 60), // barraca azul
      rect(1300, 838, 198, 94), // cercado das ovelhas (metade sul da peça)
      rect(908, 638, 102, 34), // banco
      rect(1818, 786, 56, 34), // placa do ferreiro
      rect(996, 730, 76, 36),
      rect(1336, 510, 76, 36), // floreiras
      rect(768, 325, 12, 14),
      rect(1090, 547, 12, 14),
      rect(1496, 633, 12, 14), // bases dos lampiões
      rect(308, 1002, 76, 32),
      rect(1700, 972, 70, 30), // pedras: só a base
      rectT(389, 440, 32, 26, 150),
      rectT(1739, 440, 32, 26, 150), // troncos das árvores grandes
      rectT(931, 824, 32, 26, 150),
      rectT(599, 1045, 32, 26, 150), // troncos: cerejeira e árvore do sul
    ],
    npcs: [{ id: 'lari', name: 'Lari', x: 1252, y: 486, img: 'lari', expr: 'lari-expr-happy' }],
    // OVELHAS NPC (folhas novas da criadora): 3 ovelhinhas passeando pelo
    // cercado — a área de passeio é o INTERIOR da cerca (pés dentro destes
    // limites), e cada uma escolhe destinos aleatórios dentro dela.
    sheepPen: { x0: 1352, y0: 784, x1: 1450, y1: 874, count: 3 }, // área de passeio REMEDIDA: os pés ficam um passo DENTRO das grades desenhadas do cercado (antes elas encostavam nas grades do norte e do sul e o corpo vazava por cima da cerca)
    flowers: [],
    chests: [
      { x: 1760, y: 560, coins: 35 },
      { x: 180, y: 990, coins: 20 },
    ],
    campfire: { x: 1225, y: 905 }, // FOGUEIRA REPOSICIONADA (correção da criadora): ela ficava colada no tronco da cerejeira (a chama nascia DENTRO da árvore, parecendo que a árvore estava pegando fogo); agora ela fica na grama aberta entre o arbusto florido e o cercado das ovelhas, pertinho da trilha
    portal: { x: 56, y: 365, to: 'village', label: 'Vila do Pôr do Sol' },
    props: [
      { img: 'm2-bridge', x: 866, y: 96, w: 208, h: 202, base: 298, flat: true }, // ponte de pedra sobre o rio (a Lia pisa nela)
      // ÁGUAS SEM SPRITES SOLTOS (correção da criadora): as corredeiras
      // animadas que ficavam sobre o rio e a lagoa SAÍRAM — por mais que
      // fossem medidas, elas nunca encaixavam no canal pintado do chão e
      // pareciam riachos estranhos sobre a grama. Ficou SÓ a cachoeira,
      // que é a única peça de água: o resto é a água da própria arte do
      // chão. (A colisão da água continua a mesma, medida pixel a pixel.)
      {
        img: 'anim-falls-0',
        anim: ['anim-falls-0', 'anim-falls-1', 'anim-falls-2', 'anim-falls-3'],
        fps: 6,
        x: 218,
        y: 2,
        w: 168,
        h: 168,
        base: 170,
        flat: true,
      }, // CACHOEIRA — a coluna da queda foi centrada no riacho do norte (medido na arte: o riacho desce por x≈270–313 e se abre na lagoa); a piscina da peça se funde com a água da lagoa pintada
      { img: 'm2-stones', x: 892, y: 306, w: 120, h: 66, base: 372, flat: true }, // pedras de passagem ao sul da ponte
      { img: 'm2-daisies', x: 500, y: 420, w: 66, h: 60, base: 480, flat: true }, // margaridas decorativas
      { img: 'm2-flowers-yellow', x: 1150, y: 700, w: 60, h: 54, base: 754, flat: true }, // florzinhas amarelas
      { img: 'm2-barn', x: 128, y: 290, w: 250, h: 248, base: 538 }, // celeiro vermelho
      { img: 'm2-hay', x: 400, y: 428, w: 118, h: 94, base: 522 }, // fardos de feno
      { img: 'm2-garden', x: 430, y: 648, w: 208, h: 148, base: 796 }, // horta de tomates e verduras
      { img: 'm2-pumpkins', x: 668, y: 662, w: 142, h: 142, base: 804 }, // horta de abóboras
      { img: 'm2-fence', x: 430, y: 612, w: 170, h: 44, base: 656 }, // cerca da horta
      { img: 'm2-fence2', x: 610, y: 612, w: 140, h: 44, base: 656 },
      { img: 'm2-arch', x: 500, y: 560, w: 124, h: 108, base: 668 }, // arco de flores da horta (passa por baixo!)
      { img: 'm2-fence-corner', x: 354, y: 612, w: 80, h: 94, base: 706 }, // canto de cerca — REPOSICIONADO (revisão de espaçamento): ele ficava solto no meio da grama; agora o braço dele encosta no começo da cerca da horta e o poste desce virando a esquina da plantação
      { img: 'm2-house-blue', x: 980, y: 428, w: 238, h: 238, base: 666 }, // casa azul dos campos — a chaminé de pedra dela foi APAGADA do sprite
      {
        img: 'anim-chimney-0',
        anim: ['anim-chimney-0', 'anim-chimney-1', 'anim-chimney-2', 'anim-chimney-3'],
        fps: 3,
        x: 1135,
        y: 443,
        w: 43,
        h: 81,
        base: 667,
      }, // CHAMINÉ ANIMADA (folha de animações): no lugar da chaminé apagada entra a chaminé da folha, inteira (tijolos + fumaça em 4 quadros), medida na posição e no tamanho da original — substitui a antiga pecinha só de fumaça
      { img: 'm2-house-brown', x: 1496, y: 404, w: 252, h: 174, base: 578 }, // casa marrom comprida
      { img: 'm2-forge', x: 1558, y: 664, w: 238, h: 176, base: 840 }, // ferreiro dos campos — a chaminé dele foi APAGADA do sprite
      {
        img: 'anim-chimney-0',
        anim: ['anim-chimney-0', 'anim-chimney-1', 'anim-chimney-2', 'anim-chimney-3'],
        fps: 3,
        x: 1682,
        y: 675,
        w: 38,
        h: 71,
        base: 841,
      }, // chaminé animada do ferreiro, no lugar da apagada (substitui a antiga pecinha só de fumaça)
      { img: 'm2-sign', x: 1810, y: 742, w: 72, h: 78, base: 820 }, // placa do ferreiro
      { img: 'm2-house-orange', x: 180, y: 742, w: 238, h: 176, base: 918 }, // casa laranja com placa — a chaminé dela foi APAGADA do sprite
      {
        img: 'anim-chimney-0',
        anim: ['anim-chimney-0', 'anim-chimney-1', 'anim-chimney-2', 'anim-chimney-3'],
        fps: 3,
        x: 286,
        y: 746,
        w: 33,
        h: 61,
        base: 919,
      }, // chaminé animada da casa laranja, no lugar da apagada (substitui a antiga pecinha só de fumaça)
      { img: 'm2-stall', x: 1180, y: 282, w: 232, h: 156, base: 438 }, // barraca vermelha do mercado
      { img: 'm2-stall-blue', x: 1448, y: 272, w: 140, h: 150, base: 422 }, // barraca azul
      { img: 'm2-barrel', x: 1420, y: 452, w: 44, h: 52, base: 504 }, // barril
      { img: 'm2-fence-pen', x: 1288, y: 710, w: 222, h: 226, base: 932, penBack: 782, penSplit: 130 }, // cercado das ovelhas — AGORA EM DUAS CAMADAS (correção da criadora, print do cercado): a peça inteira entrava na fila pela base de baixo, então o sprite TODO do cercado (inclusive a cerca do fundo) pintava POR CIMA das ovelhinhas que estavam dentro dele, e elas pareciam "debaixo" da cerca. Agora a parte de trás (cerca do norte) desenha numa camada atrás das ovelhas e a parte da frente (cerca do sul + portão) numa camada na frente delas — ver drawOnePropPart e a fila no render()
      { img: 'm2-fence-gate', x: 1339, y: 874, w: 120, h: 58, base: 933 }, // portãozinho do cercado — REPOSICIONADO (revisão de espaçamento): ele flutuava atrás do canto do cercado; agora é o portão da frente sul do cercado, sobre a cerca
      // (as OVELHAS saíram das peças do mapa: com as folhas novas da criadora
      // elas viraram NPCs de verdade, que ANDAM pelo cercado — ver sheepPen
      // na definição da área e initSheep/updateSheep/drawSheep no código)
      { img: 'm2-bench', x: 902, y: 600, w: 114, h: 72, base: 672 }, // banco
      { img: 'm2-planter', x: 990, y: 690, w: 88, h: 76, base: 766 }, // floreiras
      { img: 'm2-planter', x: 1330, y: 470, w: 88, h: 76, base: 546 },
      { img: 'm2-lamp', x: 762, y: 240, w: 30, h: 99, base: 339 }, // lampiões
      { img: 'm2-lamp', x: 1084, y: 462, w: 30, h: 99, base: 561 },
      { img: 'm2-lamp', x: 1490, y: 548, w: 30, h: 99, base: 647 },
      {
        img: 'anim-lantern-0',
        anim: ['anim-lantern-0', 'anim-lantern-1', 'anim-lantern-2', 'anim-lantern-3'],
        fps: 6,
        x: 762,
        y: 243,
        w: 30,
        h: 39,
        base: 340,
      }, // LANTERNAS ACESAS (folha de animações): a chama tremula sobre a cabeça de cada lampião, medida na cabeça do poste
      {
        img: 'anim-lantern-0',
        anim: ['anim-lantern-0', 'anim-lantern-1', 'anim-lantern-2', 'anim-lantern-3'],
        fps: 6,
        x: 1084,
        y: 465,
        w: 30,
        h: 39,
        base: 562,
      },
      {
        img: 'anim-lantern-0',
        anim: ['anim-lantern-0', 'anim-lantern-1', 'anim-lantern-2', 'anim-lantern-3'],
        fps: 6,
        x: 1490,
        y: 551,
        w: 30,
        h: 39,
        base: 648,
      },
      {
        img: 'anim-treeg-0',
        anim: ['anim-treeg-0', 'anim-treeg-1', 'anim-treeg-2', 'anim-treeg-3'],
        fps: 2,
        x: 330,
        y: 310,
        w: 150,
        h: 164,
        base: 474,
      }, // árvores grandes — AGORA BALANÇANDO com os 4 quadros da folha de animações (mesma base e mesmo tronco)
      {
        img: 'anim-treeg-0',
        anim: ['anim-treeg-0', 'anim-treeg-1', 'anim-treeg-2', 'anim-treeg-3'],
        fps: 2,
        x: 1680,
        y: 310,
        w: 150,
        h: 164,
        base: 474,
      },
      {
        img: 'anim-treep-0',
        anim: ['anim-treep-0', 'anim-treep-1', 'anim-treep-2', 'anim-treep-3'],
        fps: 2,
        x: 867,
        y: 696,
        w: 160,
        h: 162,
        base: 858,
      }, // cerejeira — idem, com as pétalas caindo nos quadros
      {
        img: 'anim-treeg-0',
        anim: ['anim-treeg-0', 'anim-treeg-1', 'anim-treeg-2', 'anim-treeg-3'],
        fps: 2,
        x: 540,
        y: 915,
        w: 150,
        h: 164,
        base: 1079,
      }, // árvore do sul
      { img: 'm2-rocks', x: 296, y: 968, w: 100, h: 66, base: 1034 }, // pedras com musgo
      { img: 'm2-rocks2', x: 1690, y: 940, w: 90, h: 62, base: 1002 },
      { img: 'm2-sunflowers', x: 652, y: 600, w: 66, h: 88, base: 688 }, // girassóis da horta
      { img: 'm2-flowerbush', x: 1040, y: 880, w: 92, h: 80, base: 960 }, // arbustos floridos (sem colisão)
      { img: 'm2-pinkbush', x: 300, y: 540, w: 84, h: 68, base: 608 },
      { img: 'm2-bush', x: 1150, y: 940, w: 70, h: 54, base: 994 },
      { img: 'm2-bush', x: 700, y: 300, w: 70, h: 54, base: 354 },
    ],
  },
  /* MAPA DA FLORESTA — O MAIOR MAPA DO JOGO (folhas novas da criadora):
     o chão é a arte nova dela (3072×2048 de mundo: a cachoeira e a lagoa
     do noroeste, o lago do sudoeste, o rio do nordeste com a PONTE, o
     ACAMPAMENTO no centro-sul e as trilhas ligando tudo), e por cima vão
     as peças recortadas da FOLHA DA FLORESTA (árvores de 7 tipos, troncos,
     tocos, rochas com musgo, cogumelos, arbustos, lanternas, banco, ponte
     e vitórias-régias), colocadas onde os rótulos do mapa dela indicam
     (ÁRVORES, ROCHAS, COGUMELOS, TRONCOS, FLORES, LANTERNAS), com a
     revisão clean máxima e a colisão medida na base de cada peça. As
     lanternas ACENDEM com os 6 quadros da folha de animações — são elas
     as 3 "tochas" da missão da coruja. E a floresta tem CRIATURAS
     PRÓPRIAS: o JAVALI DE MUSGO (investida rápida) e o TRONCO VIVO
     (lento e forte), com as folhas de sprites deles. */
  forest: {
    name: '🌲 Floresta Sussurrante',
    music: 'forest',
    w: 3072,
    h: 2048,
    ground: '#2f5d33',
    ground2: '#2a5230',
    groundImg: 'forest-ground',
    propsOnly: true,
    spawn: { x: 1536, y: 1900 },
    obstacles: [
      // ÁGUA pintada no chão (medida na arte): cachoeira + lagoa do NW,
      // o riacho que sai da lagoa, o lago do SW e o rio do NE — a
      // travessia do rio é só pela PONTE (a faixa da ponte fica livre)
      // ÁGUA do chão NOVO sem textos (arte atualizada da criadora): a
      // colisão foi REMEDIDA pixel a pixel sobre a arte nova — 135
      // retângulos gerados da máscara de água pintada (cobertura de 100%
      // dos pixels de água na simulação), com a travessia livre só na
      // faixa da PONTE (x 1975–2265, y 530–725). A arte nova mexeu um
      // pouco nas margens: o lago do sudoeste desceu, e a margem oeste
      // do rio do nordeste avançou sobre a base de uma árvore (que foi
      // movida para a grama — ver forest-tree-5 nas peças).
      rect(458, -6, 92, 28),
      rect(426, 10, 124, 28),
      rect(410, 26, 108, 28),
      rect(2810, 26, 92, 28),
      rect(362, 42, 124, 28),
      rect(2762, 42, 140, 28),
      rect(346, 58, 124, 28),
      rect(2746, 58, 140, 28),
      rect(346, 74, 108, 44),
      rect(2714, 74, 156, 28),
      rect(2698, 90, 108, 28),
      rect(362, 106, 108, 28),
      rect(2714, 106, 76, 28),
      rect(378, 122, 124, 28),
      rect(2698, 122, 92, 28),
      rect(410, 138, 108, 28),
      rect(2650, 138, 124, 28),
      rect(426, 154, 108, 44),
      rect(2602, 154, 156, 28),
      rect(2554, 170, 188, 28),
      rect(426, 186, 124, 156),
      rect(2538, 186, 172, 28),
      rect(2522, 202, 156, 28),
      rect(2538, 218, 108, 28),
      rect(2522, 234, 108, 28),
      rect(2538, 250, 108, 28),
      rect(2538, 266, 140, 28),
      rect(2554, 282, 140, 28),
      rect(2586, 298, 124, 28),
      rect(2602, 314, 124, 28),
      rect(442, 330, 156, 28),
      rect(2602, 330, 108, 28),
      rect(362, 346, 252, 28),
      rect(2602, 346, 92, 28),
      rect(378, 362, 332, 28),
      rect(2570, 362, 124, 28),
      rect(378, 378, 364, 44),
      rect(2522, 378, 156, 28),
      rect(2474, 394, 188, 28),
      rect(378, 410, 380, 28),
      rect(2426, 410, 204, 28),
      rect(394, 426, 396, 28),
      rect(2394, 426, 204, 28),
      rect(442, 442, 364, 28),
      rect(2378, 442, 156, 28),
      rect(474, 458, 380, 28),
      rect(2394, 458, 108, 28),
      rect(538, 474, 380, 28),
      rect(2394, 474, 92, 28),
      rect(714, 490, 268, 28),
      rect(2378, 490, 108, 28),
      rect(746, 506, 268, 28),
      rect(2346, 506, 140, 28),
      rect(778, 522, 252, 28),
      rect(2314, 522, 156, 28),
      rect(826, 538, 252, 28),
      rect(2266, 538, 188, 28),
      rect(874, 554, 252, 28),
      rect(2250, 554, 204, 28),
      rect(954, 570, 204, 28),
      rect(2250, 570, 156, 28),
      rect(1018, 586, 156, 28),
      rect(2250, 586, 124, 28),
      rect(1050, 602, 124, 28),
      rect(2250, 602, 76, 28),
      rect(1114, 618, 44, 28),
      rect(2250, 618, 60, 28),
      rect(2250, 634, 44, 28),
      rect(1994, 714, 172, 28),
      rect(1946, 730, 204, 28),
      rect(1914, 746, 220, 28),
      rect(1898, 762, 204, 28),
      rect(1898, 778, 156, 44),
      rect(1930, 810, 124, 28),
      rect(1946, 826, 188, 28),
      rect(1962, 842, 204, 28),
      rect(2010, 858, 188, 28),
      rect(2042, 874, 172, 28),
      rect(2090, 890, 140, 28),
      rect(2122, 906, 124, 28),
      rect(2138, 922, 204, 28),
      rect(2138, 938, 252, 28),
      rect(2170, 954, 252, 28),
      rect(2202, 970, 252, 28),
      rect(2298, 986, 172, 28),
      rect(2346, 1002, 124, 28),
      rect(2378, 1018, 108, 28),
      rect(2394, 1034, 108, 28),
      rect(2394, 1050, 140, 28),
      rect(2394, 1066, 236, 28),
      rect(2426, 1082, 252, 28),
      rect(2442, 1098, 252, 28),
      rect(2490, 1114, 220, 28),
      rect(2570, 1130, 156, 28),
      rect(2586, 1146, 124, 28),
      rect(2602, 1162, 108, 28),
      rect(2602, 1178, 124, 28),
      rect(2634, 1194, 124, 28),
      rect(2650, 1210, 124, 28),
      rect(2650, 1226, 140, 28),
      rect(2682, 1242, 124, 28),
      rect(2698, 1258, 124, 28),
      rect(2714, 1274, 140, 44),
      rect(2730, 1306, 108, 44),
      rect(650, 1322, 28, 28),
      rect(714, 1322, 28, 28),
      rect(570, 1338, 92, 28),
      rect(666, 1338, 188, 28),
      rect(2746, 1338, 108, 28),
      rect(490, 1354, 412, 28),
      rect(2762, 1354, 108, 28),
      rect(458, 1370, 444, 28),
      rect(2762, 1370, 140, 28),
      rect(426, 1386, 476, 28),
      rect(2794, 1386, 140, 28),
      rect(362, 1402, 588, 28),
      rect(2810, 1402, 156, 28),
      rect(346, 1418, 636, 28),
      rect(2826, 1418, 140, 28),
      rect(346, 1434, 668, 44),
      rect(2842, 1434, 156, 28),
      rect(2858, 1450, 140, 28),
      rect(314, 1466, 700, 28),
      rect(2922, 1466, 60, 28),
      rect(314, 1482, 716, 28),
      rect(346, 1498, 700, 28),
      rect(362, 1514, 684, 28),
      rect(394, 1530, 636, 28),
      rect(426, 1546, 588, 28),
      rect(442, 1562, 556, 28),
      rect(442, 1578, 524, 28),
      rect(490, 1594, 428, 28),
      rect(538, 1610, 252, 28),
      rect(650, 1626, 28, 28),
      rect(682, 1626, 44, 28),
      // troncos das árvores (a colisão é só o tronco; a copa é profundidade)
      rect(214, 276, 32, 24),
      rect(1136, 236, 32, 24),
      rect(2794, 276, 32, 24),
      rect(214, 856, 32, 24),
      rect(1136, 896, 32, 24),
      rect(2794, 996, 32, 24),
      rect(214, 1856, 32, 24),
      rect(1336, 1366, 32, 24),
      rect(1336, 1936, 32, 24),
      rect(2794, 1936, 32, 24),
      rect(1064, 1596, 32, 24),
      rect(2159, 426, 32, 24), // (o último é o tronco da árvore movida para fora do rio)
      rect(601, 233, 110, 30),
      rect(462, 954, 90, 26),
      rect(1062, 1050, 110, 30),
      rect(2150, 1154, 90, 26),
      rect(1860, 1930, 110, 30), // rochas: só a base
      rect(653, 720, 200, 40),
      rect(1359, 920, 200, 40),
      rect(2619, 1700, 200, 40), // troncos caídos
      rect(860, 1216, 80, 34),
      rect(1860, 866, 80, 34), // tocos
      rect(1840, 1328, 120, 32), // banco do acampamento
      rect(1344, 1151, 16, 16),
      rect(2096, 1273, 16, 16),
      rect(1552, 1194, 16, 16), // bases das lanternas
    ],
    npcs: [],
    flowers: [],
    chests: [
      { x: 300, y: 560, coins: 30 },
      { x: 2900, y: 1900, coins: 20 },
    ],
    campfire: { x: 1736, y: 1300 }, // o ACAMPAMENTO do mapa dela: a fogueira de sempre, para descansar e salvar
    torches: [
      { x: 1352, y: 1137 },
      { x: 2104, y: 1259 },
      { x: 1560, y: 1180 },
    ], // as LANTERNAS da floresta: a coruja acende com Q, como as tochas
    portal: { x: 1643, y: 330, to: 'templepath', pc: 'purple', label: 'Caminho do Templo' },
    props: [
      { img: 'forest-bridge', x: 1990, y: 555, w: 260, h: 137, base: 692, flat: true }, // PONTE de madeira sobre o rio do nordeste (a Lia pisa nela) — centrada no canal pintado onde a trilha cruza (conferido por montagem: ela ficava sobre a grama, a oeste do rio)
      { img: 'forest-lily', x: 445, y: 1273, w: 110, h: 55, base: 1328, flat: true }, // vitórias-régias e lótus do lago do sudoeste
      { img: 'forest-lotus', x: 645, y: 1394, w: 110, h: 66, base: 1460, flat: true },
      { img: 'forest-lily', x: 365, y: 1423, w: 110, h: 55, base: 1478, flat: true },
      { img: 'forest-tree-0', x: 105, y: 90, w: 250, h: 210, base: 300 }, // ÁRVORES (onde o mapa dela marca): os 7 tipos da folha da floresta
      {
        img: 'ftree-0',
        anim: [
          'ftree-0',
          'ftree-1',
          'ftree-2',
          'ftree-3',
          'ftree-4',
          'ftree-5',
          'ftree-4',
          'ftree-3',
          'ftree-2',
          'ftree-1',
        ],
        fps: 1.6,
        x: 1041,
        y: 92,
        w: 223,
        h: 168,
        base: 260,
      }, // árvore redonda BALANÇANDO — quadros RE-EXTRAÍDOS e REGISTRADOS na base do tronco (correção da criadora: os recortes antigos deslizavam de um quadro para o outro e a árvore "saía do lugar"; agora todos os quadros compartilham a mesma âncora — centro e fundo das raízes —, só a copa balança, e a sequência vai e volta (ping-pong) em vez de pular do último quadro para o primeiro
      { img: 'forest-tree-6', x: 2690, y: 60, w: 240, h: 240, base: 300 },
      { img: 'forest-pine', x: 155, y: 718, w: 151, h: 162, base: 880 }, // PINHEIRO re-extraído na PROPORÇÃO NATIVA da folha (o sprite antigo estava achatado na vertical, ~25% mais baixo e largo que o desenho); tamanho/posição recalculados pela mesma altura de arte, mesmo centro de tronco e mesma base
      { img: 'forest-tree-2', x: 1027, y: 710, w: 250, h: 210, base: 920 },
      { img: 'forest-twisted', x: 2707, y: 854, w: 208, h: 166, base: 1020 }, // RETORCIDA re-extraída na PROPORÇÃO NATIVA da folha (o sprite antigo estava achatado na vertical); tamanho/posição recalculados pela mesma altura de arte, mesmo centro de tronco e mesma base
      { img: 'forest-tree-1', x: 105, y: 1665, w: 250, h: 215, base: 1880 },
      {
        img: 'ftree-0',
        anim: [
          'ftree-0',
          'ftree-1',
          'ftree-2',
          'ftree-3',
          'ftree-4',
          'ftree-5',
          'ftree-4',
          'ftree-3',
          'ftree-2',
          'ftree-1',
        ],
        fps: 1.6,
        x: 1241,
        y: 1222,
        w: 223,
        h: 168,
        base: 1390,
      },
      { img: 'forest-tree-4', x: 1227, y: 1755, w: 250, h: 205, base: 1960 },
      { img: 'forest-willow', x: 2687, y: 1758, w: 246, h: 202, base: 1960 }, // SALGUEIRO re-extraído colado na folha, na proporção nativa (a arte antiga estava ~6% menor dentro do canvas); posição recalculada pelo mesmo centro de tronco e mesma base
      { img: 'forest-tree-3', x: 955, y: 1410, w: 250, h: 210, base: 1620 }, // esta ficava com o tronco DENTRO do lago do sudoeste (conferido por montagem); mudou para a grama ao sul do lago, perto dos cogumelos
      { img: 'forest-tree-5', x: 2050, y: 240, w: 250, h: 210, base: 450 }, // esta árvore ficava com a base do tronco DENTRO do rio no chão NOVO sem textos (a margem oeste do rio mudou um pouco na arte nova); mudou para a grama seca a oeste, antes da curva do rio
      { img: 'forest-rock', x: 606, y: 157, w: 170, h: 103, base: 260 }, // ROCHAS com musgo
      { img: 'forest-rock2', x: 468, y: 885, w: 140, h: 95, base: 980 },
      { img: 'forest-rock', x: 1067, y: 977, w: 170, h: 103, base: 1080 },
      { img: 'forest-rock2', x: 2126, y: 1085, w: 140, h: 95, base: 1180 },
      { img: 'forest-rock', x: 1866, y: 1857, w: 170, h: 103, base: 1960 },
      { img: 'forest-mush', x: 1404, y: 314, w: 110, h: 86, base: 400 }, // COGUMELOS
      { img: 'forest-mush', x: 175, y: 994, w: 110, h: 86, base: 1080 },
      { img: 'forest-mush', x: 913, y: 1544, w: 110, h: 86, base: 1630 },
      { img: 'forest-log', x: 643, y: 661, w: 220, h: 99, base: 760 }, // TRONCOS caídos e tocos
      { img: 'forest-log2', x: 1349, y: 840, w: 220, h: 120, base: 960 },
      { img: 'forest-log', x: 2609, y: 1641, w: 220, h: 99, base: 1740 },
      { img: 'forest-stump', x: 825, y: 1151, w: 150, h: 99, base: 1250 },
      { img: 'forest-stump', x: 1825, y: 801, w: 150, h: 99, base: 900 }, // este toco ficava DENTRO do rio (conferido por montagem); mudou para a margem oeste, junto à trilha da ponte
      {
        img: 'flantern-0',
        anim: ['flantern-0', 'flantern-1', 'flantern-2', 'flantern-3', 'flantern-4', 'flantern-5'],
        fps: 5,
        x: 1295,
        y: 1017,
        w: 115,
        h: 150,
        base: 1167,
      }, // LANTERNAS animadas (6 quadros): são as "tochas" que a coruja acende — quadros RE-EXTRAÍDOS e REGISTRADOS na base do poste (os recortes antigos deslizavam ~190 px de um quadro para o outro e a lanterna "andava" sozinha; agora o poste fica cravado no mesmo pixel e só a chama tremula — e o desenho voltou à proporção alta e estreita da folha, sem o achatado de antes)
      {
        img: 'flantern-0',
        anim: ['flantern-0', 'flantern-1', 'flantern-2', 'flantern-3', 'flantern-4', 'flantern-5'],
        fps: 5,
        x: 2047,
        y: 1139,
        w: 115,
        h: 150,
        base: 1289,
      },
      {
        img: 'flantern-0',
        anim: ['flantern-0', 'flantern-1', 'flantern-2', 'flantern-3', 'flantern-4', 'flantern-5'],
        fps: 5,
        x: 1503,
        y: 1060,
        w: 115,
        h: 150,
        base: 1210,
      },
      { img: 'forest-bench', x: 1825, y: 1272, w: 150, h: 88, base: 1360 }, // banco do acampamento
      { img: 'forest-flowerbush', x: 811, y: 239, w: 130, h: 91, base: 330 }, // FLORES e matinhos espalhados pelos rótulos do mapa
      { img: 'forest-fern', x: 288, y: 379, w: 130, h: 91, base: 470 },
      { img: 'forest-flowerbush', x: 719, y: 1029, w: 130, h: 91, base: 1120 },
      { img: 'forest-fern', x: 903, y: 1239, w: 130, h: 91, base: 1330 },
      { img: 'forest-flowerbush', x: 1731, y: 929, w: 130, h: 91, base: 1020 },
      { img: 'forest-fern', x: 2101, y: 249, w: 130, h: 91, base: 340 },
      { img: 'forest-flowerbush', x: 2193, y: 619, w: 130, h: 91, base: 710 },
      { img: 'forest-fern', x: 2069, y: 789, w: 130, h: 91, base: 880 },
      { img: 'forest-grass', x: 1485, y: 1339, w: 130, h: 91, base: 1430 },
      { img: 'forest-flowerbush', x: 811, y: 1869, w: 130, h: 91, base: 1960 },
      { img: 'forest-fern', x: 2623, y: 1339, w: 130, h: 91, base: 1430 },
    ],
  },
  /* MAPA 4 — CAMINHO DO TEMPLO (folha nova da criadora): o chão é a
     arte dela (o templo no alto entre duas cachoeiras, a trilha dourada
     serpenteando, o lago e o disco solar), REMOVIDA a imagem como mapa
     pronto: por cima vão as PEÇAS recortadas da folha do mapa 4 — a
     FACHADA do templo cobrindo a pintada, a porta dourada, arcos,
     colunas, escadarias, rochas — e MUITAS ÁRVORES da floresta até a
     entrada (pedido da criadora), com a colisão só no tronco. As PEDRAS
     RÚNICAS do caminho acendem com E (são o selo da porta do templo), e
     atrás das árvores do noroeste fica a clareira secreta, com baú e um
     fragmento da Relíquia Solar. */
  templepath: {
    name: '🏛️ Caminho do Templo',
    music: 'temple',
    w: 2304,
    h: 1536,
    ground: '#4d7a3d',
    ground2: '#457036',
    groundImg: 'templepath-ground',
    propsOnly: true,
    spawn: { x: 1152, y: 1420 },
    obstacles: [
      rect(470, 16, 1360, 290),
      rect(470, 306, 600, 230),
      rect(1240, 306, 590, 230), // fachada do templo (a porta fica livre no meio)
      rect(180, 120, 180, 180),
      rect(140, 380, 420, 160),
      rect(430, 470, 300, 80), // cachoeira, lagoa e riacho do noroeste (arte do chão)
      rect(1980, 90, 220, 200),
      rect(1880, 280, 220, 220),
      rect(1720, 480, 240, 220),
      rect(1650, 680, 260, 200),
      rect(1780, 860, 320, 140), // rio do nordeste
      rect(190, 990, 540, 230), // lago do sudoeste
      rect(228, 276, 32, 24),
      rect(468, 356, 32, 24),
      rect(2028, 276, 32, 24),
      rect(228, 756, 32, 24),
      rect(2028, 756, 32, 24),
      rect(348, 1076, 32, 24),
      rect(1908, 1156, 32, 24),
      rect(828, 636, 32, 24),
      rect(1428, 836, 32, 24),
      rect(628, 1256, 32, 24),
      rect(1668, 1306, 32, 24), // troncos das árvores
      rect(880, 1010, 150, 26),
      rect(1330, 1010, 150, 26), // arcos do caminho: só as pernas
      rect(300, 180, 120, 60),
      rect(1880, 180, 120, 60), // rochas grandes
    ],
    npcs: [],
    flowers: [],
    chests: [
      { x: 440, y: 400, coins: 35 },
      { x: 1560, y: 1010, coins: 25 },
    ],
    portal: { x: 1152, y: 470, to: 'temple', pc: 'purple', label: 'Interior do Templo' },
    portal2: { x: 1152, y: 1470, to: 'forest', pc: 'green', label: 'Floresta Sussurrante' },
    sites: [
      {
        kind: 'sign',
        x: 1152,
        y: 1330,
        text: 'Inscrição antiga: “Três pedras guardam o caminho. Acenda as runas e a porta do templo se abrirá.”',
      },
      { kind: 'rune', x: 830, y: 1090 },
      { kind: 'rune', x: 1480, y: 1090 },
      { kind: 'rune', x: 1152, y: 760 },
      {
        kind: 'sign',
        x: 1560,
        y: 1085,
        text: 'O disco solar marca o meio do caminho. Os antigos diziam: o sol nasce, cruza o céu e se deita na floresta.',
      },
      { kind: 'relic', x: 270, y: 150 },
    ],
    props: [
      { img: 't4-temple', x: 460, y: 0, w: 1410, h: 594, base: 594, flat: true }, // FACHADA AO FUNDO (correção da criadora): ela era peça da fila de profundidade com base 594, então quando a Lia subia a escadaria e os pés dela passavam de y=594, a fachada INTEIRA pintava por cima dela e ela SUMIA atrás da pedra — sem nunca chegar visível à porta (o portal fica em y=470, atrás da fachada). Como as colisões bloqueiam a fachada toda exceto o corredor central da porta, e atrás dela é a borda do mapa, a Lia nunca precisa ficar "atrás" da fachada: como flat ela desenha no fundo, junto da porta e da escadaria (que já eram flat), e a Lia, os inimigos e os NPCs passam por cima dela o caminho todo até a porta.
      { img: 't4-door', x: 1027, y: 296, w: 250, h: 253, base: 549, flat: true },
      { img: 't4-stairs-wide', x: 880, y: 560, w: 545, h: 188, base: 748, flat: true },
      { img: 't4-sundisc', x: 1425, y: 925, w: 230, h: 169, base: 1094, flat: true },
      { img: 't4-arch', x: 855, y: 830, w: 200, h: 197, base: 1027 },
      { img: 't4-arch', x: 1305, y: 830, w: 200, h: 197, base: 1027 },
      { img: 't4-columns', x: 560, y: 620, w: 190, h: 176, base: 796 },
      { img: 't4-columns', x: 1560, y: 620, w: 190, h: 176, base: 796 },
      { img: 't4-brokencol', x: 700, y: 1180, w: 95, h: 137, base: 1317 },
      { img: 't4-archwall', x: 1750, y: 420, w: 185, h: 183, base: 603 },
      { img: 't4-wall', x: 330, y: 640, w: 250, h: 99, base: 739 },
      { img: 't4-corner', x: 1830, y: 1080, w: 150, h: 140, base: 1220 },
      { img: 't4-brokensteps', x: 420, y: 1150, w: 150, h: 101, base: 1251 },
      { img: 't4-rock6', x: 270, y: 130, w: 190, h: 138, base: 268 },
      { img: 't4-rock4', x: 1870, y: 140, w: 140, h: 102, base: 242 },
      { img: 't4-rock3', x: 520, y: 900, w: 110, h: 77, base: 977 },
      { img: 't4-rock5', x: 1700, y: 900, w: 125, h: 99, base: 999 },
      { img: 't4-rock2', x: 960, y: 1240, w: 85, h: 64, base: 1304 },
      { img: 'forest-tree-0', x: 105, y: 90, w: 250, h: 210, base: 300 },
      {
        img: 'ftree-0',
        anim: [
          'ftree-0',
          'ftree-1',
          'ftree-2',
          'ftree-3',
          'ftree-4',
          'ftree-5',
          'ftree-4',
          'ftree-3',
          'ftree-2',
          'ftree-1',
        ],
        fps: 1.6,
        x: 380,
        y: 190,
        w: 223,
        h: 168,
        base: 358,
      },
      { img: 'forest-tree-6', x: 1940, y: 60, w: 240, h: 240, base: 300 },
      { img: 'forest-pine', x: 155, y: 600, w: 151, h: 162, base: 762 },
      { img: 'forest-twisted', x: 1947, y: 610, w: 208, h: 166, base: 776 },
      { img: 'forest-tree-2', x: 280, y: 920, w: 250, h: 210, base: 1130 },
      { img: 'forest-willow', x: 1840, y: 1000, w: 246, h: 202, base: 1202 },
      { img: 'forest-tree-1', x: 760, y: 480, w: 250, h: 215, base: 695 },
      { img: 'forest-tree-3', x: 1360, y: 680, w: 250, h: 210, base: 890 },
      { img: 'forest-tree-4', x: 560, y: 1100, w: 250, h: 205, base: 1305 },
      { img: 'forest-tree-5', x: 1600, y: 1150, w: 250, h: 210, base: 1360 },
      { img: 'forest-mush', x: 420, y: 1250, w: 110, h: 86, base: 1336 },
      { img: 'forest-mush', x: 1780, y: 520, w: 110, h: 86, base: 606 },
      { img: 'glowflower', x: 900, y: 1150, w: 44, h: 53, base: 1203, flat: true },
      { img: 'glowflower', x: 1420, y: 700, w: 44, h: 53, base: 753, flat: true },
      { img: 'glowflower', x: 640, y: 820, w: 44, h: 53, base: 873, flat: true },
    ],
  },
  /* MAPA 5 — INTERIOR DO TEMPLO (folha nova da criadora): o chão é a
     arte dela (o salão de pedra com o altar do sol no alto), e por cima
     vão as PEÇAS da folha do interior: colunas nas posições das
     pintadas, braseiros, ruínas, entulho e o disco solar. No centro, o
     ENIGMA DOS TRÊS CRISTAIS: três pedestais (âmbar, azul e verde) que
     precisam ser ativados na ordem da inscrição do Caminho — ao
     resolver, as runas do chão acendem, a PORTA ANCESTRAL (o retângulo
     com gate nas colisões) se abre e a arena do GUARDIÃO ANCESTRAL é
     revelada no alto do salão. */
  temple: {
    name: '⛩️ Interior do Templo de Elarien',
    music: 'temple',
    w: 2304,
    h: 1536,
    ground: '#6b6f7a',
    ground2: '#61656f',
    groundImg: 'temple-ground',
    propsOnly: true,
    spawn: { x: 1152, y: 1380 },
    obstacles: [
      rect(40, 30, 2224, 110),
      rect(30, 0, 105, 1536),
      rect(2169, 0, 105, 1536), // paredes do salão (arte do chão)
      rect(30, 1430, 1010, 106),
      rect(1274, 1430, 990, 106), // parede de baixo (a porta do sul fica livre)
      rect(830, 110, 644, 180), // altar do sol
      rect(342, 408, 44, 30),
      rect(492, 408, 44, 30),
      rect(1102, 408, 44, 30),
      rect(1252, 408, 44, 30),
      rect(1602, 408, 44, 30),
      rect(1752, 408, 44, 30),
      rect(342, 668, 44, 30),
      rect(492, 668, 44, 30),
      rect(1102, 668, 44, 30),
      rect(1252, 668, 44, 30),
      rect(1602, 668, 44, 30),
      rect(1752, 668, 44, 30),
      rect(342, 928, 44, 30),
      rect(492, 928, 44, 30),
      rect(1102, 928, 44, 30),
      rect(1252, 928, 44, 30),
      rect(1602, 928, 44, 30),
      rect(1752, 928, 44, 30), // bases das colunas
      { x: 1004, y: 520, w: 296, h: 26, gate: true }, // PORTA ANCESTRAL: só abre com o Enigma dos Três Cristais resolvido
      rect(1850, 180, 220, 90),
      rect(240, 1150, 180, 70), // ruínas e entulho
    ],
    npcs: [],
    flowers: [],
    chests: [
      { x: 250, y: 1250, coins: 50 },
      { x: 2050, y: 1250, coins: 50 },
      { x: 2060, y: 330, coins: 80 },
    ],
    campfire: { x: 980, y: 1330 },
    portal: { x: 1152, y: 1465, to: 'templepath', pc: 'blue', label: 'Caminho do Templo' },
    sites: [
      {
        kind: 'sign',
        x: 1152,
        y: 1290,
        text: 'Inscrição na porta: “O sol nasce (âmbar), cruza o céu (azul) e se deita na floresta (verde). Toque os cristais nessa ordem.”',
      },
      { kind: 'crystal', color: 'amber', x: 760, y: 1120 },
      { kind: 'crystal', color: 'blue', x: 1152, y: 1180 },
      { kind: 'crystal', color: 'green', x: 1544, y: 1120 },
      {
        kind: 'sign',
        x: 2060,
        y: 420,
        text: 'Câmara secreta dos antigos. Quem guarda o templo dorme além da porta ancestral...',
      },
      { kind: 'relic', x: 1960, y: 250 },
      { kind: 'seedgift', x: 1152, y: 395 }, // EXPANSÃO: depois da queda do Guardião, a Semente de Elarien espera no altar — e a porta atrás dele se abre para a Cripta
    ],
    exits: [
      {
        x: 1152,
        y: 330,
        to: 'cripta',
        sx: 170,
        sy: 1020,
        label: 'Porta atrás do altar — Cripta das Raízes',
        pc: 'green',
        req: 'ancestral',
      },
    ],
    boss: { x: 1152, y: 330 },
    props: [
      { img: 't5-sundisc', x: 1050, y: 600, w: 204, h: 197, base: 797, flat: true },
      { img: 't5-colpair1', x: 315, y: 270, w: 250, h: 168, base: 438 },
      { img: 't5-colpair2', x: 1075, y: 270, w: 250, h: 168, base: 438 },
      { img: 't5-colpair3', x: 1575, y: 270, w: 250, h: 168, base: 438 },
      { img: 't5-colpair1', x: 315, y: 530, w: 250, h: 168, base: 698 },
      { img: 't5-colpair2', x: 1075, y: 530, w: 250, h: 168, base: 698 },
      { img: 't5-colpair3', x: 1575, y: 530, w: 250, h: 168, base: 698 },
      { img: 't5-colpair1', x: 315, y: 790, w: 250, h: 168, base: 958 },
      { img: 't5-colpair2', x: 1075, y: 790, w: 250, h: 168, base: 958 },
      { img: 't5-colpair3', x: 1575, y: 790, w: 250, h: 168, base: 958 },
      { img: 't5-brazier', x: 880, y: 180, w: 62, h: 127, base: 307 },
      { img: 't5-brazier', x: 1362, y: 180, w: 62, h: 127, base: 307 },
      { img: 't5-ruin1', x: 1860, y: 170, w: 150, h: 157, base: 327 },
      { img: 't5-ruin2', x: 280, y: 1080, w: 170, h: 143, base: 1223 },
      { img: 't5-ruin3', x: 1880, y: 1080, w: 180, h: 98, base: 1178 },
      { img: 't5-rubble1', x: 420, y: 1240, w: 115, h: 84, base: 1324 },
      { img: 't5-rubble2', x: 1780, y: 1240, w: 100, h: 68, base: 1308 },
      { img: 't5-altarbox', x: 2050, y: 240, w: 130, h: 76, base: 316 },
      { img: 't5-stub', x: 620, y: 420, w: 70, h: 88, base: 508 },
      { img: 't5-arch', x: 150, y: 420, w: 140, h: 133, base: 553 },
    ],
  },
  /* ================================================================
     EXPANSÃO MUNDIAL — O DESPERTAR DOS TRÊS FARÓIS (mapas 6 a 19)
     Mundo interconectado no espírito das rotas de RPG clássico: cada
     região tem saídas nomeadas (exits) com destino e ponto de chegada
     coerentes, retorno garantido, atalhos por mecanismos (gateFlag em
     state.side) e segredos. O cenário reaproveita as peças já limpas
     do jogo (árvores da floresta, casas da vila e dos Campos, peças do
     templo) + o décor desenhado no canvas (águas, penhascos, trilhos,
     convés da ponte) em drawAreaDecor. As criaturas novas têm defs
     próprias em ENEMY_DEFS e desenho próprio no drawEnemy.
     ================================================================ */
  /* MAPA 6 — CRIPTA DAS RAÍZES: passagem subterrânea sob a árvore
     gigante, atrás do altar do templo. A Semente brilha nas inscrições;
     um cristal antigo abre a passagem secreta de volta à Floresta. */
  cripta: {
    name: '🕯️ Cripta das Raízes',
    music: 'temple',
    w: 1920,
    h: 1200,
    ground: '#2e2a33',
    ground2: '#282430',
    propsOnly: true,
    spawn: { x: 170, y: 1020 },
    obstacles: [],
    props: [],
    npcs: [],
    flowers: [],
    chests: [
      { x: 300, y: 200, coins: 40, item: 'Fragmento de Cristal' },
      { x: 1620, y: 920, coins: 30 },
    ],
    campfire: { x: 250, y: 1100 },
    sites: [
      {
        kind: 'sign',
        x: 430,
        y: 920,
        seedGlow: true,
        text: 'Inscrição da Cripta: “Quando o guardião cair, a Semente despertará. Ela reconhece os Faróis: o das Águas, o da Rocha e o dos Ventos.” A Semente de Elarien BRILHA na sua mão ao ler isto.',
      },
      {
        kind: 'sign',
        x: 950,
        y: 620,
        text: 'Raízes da Árvore-Mãe atravessam a pedra. Os antigos desciam por aqui cantando, para que as raízes não acordassem.',
      },
      {
        kind: 'mech',
        flag: 'criptaSecret',
        x: 1560,
        y: 300,
        text: 'O cristal da cripta pulsa com a Semente... uma passagem secreta se abriu na parede norte: um atalho de volta à Floresta Sussurrante!',
      },
      {
        kind: 'relic',
        x: 1720,
        y: 1020,
        item: 'Fragmento de Cristal',
        msg: 'Fragmento de Cristal da cripta — o Ferreiro de Miralume trabalha com isto.',
      },
    ],
    enemies: [
      ['spider', 700, 500],
      ['spider', 1250, 800],
      ['spirit', 1000, 300],
      ['spirit', 500, 700],
      ['guardian', 1450, 600],
      ['raizlobo', 900, 950],
    ],
    exits: [
      { x: 120, y: 1080, to: 'temple', sx: 1152, sy: 640, label: 'Voltar ao Interior do Templo', pc: 'blue' },
      {
        x: 1800,
        y: 140,
        to: 'vale',
        sx: 150,
        sy: 820,
        label: 'Saída da montanha — Vale das Brumas',
        pc: 'green',
        req: 'seed',
      },
      {
        x: 960,
        y: 70,
        to: 'forest',
        sx: 1643,
        sy: 450,
        label: 'Passagem secreta — Floresta Sussurrante',
        pc: 'purple',
        req: 'criptaSecret',
      },
    ],
  },
  /* MAPA 7 — VALE DAS BRUMAS: a grande região aberta da expansão.
     Rio com ponte, lago, ruínas, mirante (missão do Cartógrafo) e três
     saídas: Miralume (leste), Bosque das Lanternas (norte) e a Cripta
     (oeste). Névoa, vagalumes e borboletas no décor animado. */
  vale: {
    name: '🌫️ Vale das Brumas',
    music: 'forest',
    w: 2560,
    h: 1600,
    ground: '#5d8a4a',
    ground2: '#527d42',
    propsOnly: true,
    spawn: { x: 150, y: 820 },
    obstacles: [],
    props: [],
    npcs: [{ id: 'viajante', name: 'Viajante', x: 760, y: 720, img: 'tatsuya', expr: 'lia-expr-normal' }],
    flowers: [],
    waters: [
      { x: 0, y: 880, w: 1180, h: 130 },
      { x: 1380, y: 880, w: 1180, h: 130 },
      { x: 180, y: 1180, w: 420, h: 260 },
    ],
    chests: [
      { x: 300, y: 300, coins: 35 },
      { x: 2300, y: 1350, coins: 40 },
      { x: 1250, y: 200, coins: 25, item: 'Moeda Antiga' },
    ],
    campfire: { x: 1250, y: 1250 },
    sites: [
      {
        kind: 'sign',
        x: 2120,
        y: 330,
        flag: 'cartoVista',
        text: 'MIRANTE DO VALE. Daqui se veem três terras: o rio que desce para Miralume, a fumaça da Mina ao longe e, bem no fundo, a torre do Observatório. (O Cartógrafo vai adorar ouvir isto.)',
      },
      {
        kind: 'sign',
        x: 1250,
        y: 1080,
        text: 'Placa de madeira: “Ponte do Vale — Miralume a leste. Bosque das Lanternas ao norte, onde as luzes nunca se apagam.”',
      },
      {
        kind: 'relic',
        x: 280,
        y: 170,
        item: 'Flor Rara',
        msg: 'Flor Rara do vale — só nasce onde a névoa dorme.',
      },
    ],
    enemies: [
      ['mistwolf', 600, 500],
      ['mistwolf', 1900, 900],
      ['moth', 900, 1100],
      ['moth', 1700, 400],
      ['mushjump', 450, 1350],
      ['mushjump', 2200, 600],
      ['mistwolf', 1300, 1450],
    ],
    exits: [
      { x: 80, y: 820, to: 'cripta', sx: 1720, sy: 200, label: 'Voltar à Cripta das Raízes', pc: 'purple' },
      { x: 2500, y: 820, to: 'miralume', sx: 140, sy: 620, label: 'Vila de Miralume', pc: 'orange' },
      { x: 1280, y: 70, to: 'bosque', sx: 960, sy: 1060, label: 'Bosque das Lanternas', pc: 'green' },
    ],
  },
  /* MAPA 8 — VILA DE MIRALUME: segunda vila do mundo. Praça com fonte
     (fogueira/ponto de descanso), pousada, biblioteca, oficina e loja;
     seis NPCs com falas que mudam com a saga e duas missões locais:
     o Cartógrafo (mirante do Vale → Mapa Regional) e o Ferreiro
     (2 Fragmentos de Cristal → lâmina melhorada). */
  miralume: {
    name: '🏘️ Vila de Miralume',
    music: 'village',
    w: 1920,
    h: 1200,
    ground: '#6a9a52',
    ground2: '#61914b',
    propsOnly: true,
    spawn: { x: 140, y: 620 },
    obstacles: [],
    props: [],
    flowers: [],
    npcs: [
      { id: 'ancia', name: 'Anciã de Miralume', x: 700, y: 400, img: 'yume', expr: 'lia-expr-normal' },
      { id: 'cartografo', name: 'Cartógrafo', x: 920, y: 370, img: 'tatsuya', expr: 'lia-expr-normal' },
      { id: 'ferreiroM', name: 'Ferreiro Bram', x: 1330, y: 400, img: 'tatsuya', expr: 'lia-expr-normal' },
      { id: 'comercianteM', name: 'Comerciante Íris', x: 1120, y: 640, img: 'yume', expr: 'lia-expr-normal' },
      { id: 'crianca', name: 'Pim, a Curiosa', x: 560, y: 720, img: 'lari', expr: 'lari-expr-happy' },
      {
        id: 'guardiaoVila',
        name: 'Guardião da Vila',
        x: 1640,
        y: 560,
        img: 'tatsuya',
        expr: 'lia-expr-normal',
      },
    ],
    chests: [
      { x: 150, y: 150, coins: 30 },
      { x: 1760, y: 1060, coins: 40, item: 'Moeda Antiga' },
    ],
    campfire: { x: 960, y: 800 },
    sites: [
      {
        kind: 'sign',
        x: 960,
        y: 730,
        text: 'Fonte de Miralume. A água dela vem do Rio Prateado — e ultimamente desce escura, devagar, como se o rio estivesse doente.',
      },
    ],
    enemies: [],
    exits: [
      { x: 70, y: 620, to: 'vale', sx: 2420, sy: 820, label: 'Voltar ao Vale das Brumas', pc: 'green' },
      { x: 1860, y: 620, to: 'rota', sx: 140, sy: 620, label: 'Rota do Rio Prateado', pc: 'blue' },
    ],
  },
  /* MAPA 9 — ROTA DO RIO PRATEADO: o rio corta o mapa de norte a sul,
     escuro e parado enquanto o Farol das Águas dorme. Duas pontes: a
     do norte está inteira; a do sul está quebrada e só passa depois
     de consertada na alavanca da margem oeste. A Caverna dos
     Sussurros se esconde na margem leste, ao norte. */
  rota: {
    name: '🏞️ Rota do Rio Prateado',
    music: 'campos',
    w: 2304,
    h: 1200,
    ground: '#55855c',
    ground2: '#4c7a52',
    propsOnly: true,
    spawn: { x: 140, y: 620 },
    obstacles: [{ x: 1090, y: 790, w: 220, h: 100, gateFlag: 'ponteRota' }],
    props: [],
    flowers: [],
    waters: [
      { x: 1100, y: 0, w: 200, h: 350 },
      { x: 1100, y: 430, w: 200, h: 370 },
      { x: 1100, y: 890, w: 200, h: 310 },
    ],
    npcs: [{ id: 'pescadora', name: 'Pescadora Nina', x: 920, y: 480, img: 'lari', expr: 'lari-expr-happy' }],
    chests: [
      { x: 400, y: 1020, coins: 35 },
      { x: 1850, y: 1020, coins: 45, item: 'Moeda Antiga' },
    ],
    campfire: { x: 300, y: 700 },
    sites: [
      {
        kind: 'sign',
        x: 1010,
        y: 300,
        text: 'O rio corre escuro e quase parado. Uma placa antiga diz: “Quando o Farol das Águas acordar, o Prateado voltará a cantar.”',
      },
      {
        kind: 'mech',
        flag: 'ponteRota',
        x: 990,
        y: 845,
        text: 'Você encaixou as tábuas e travou a alavanca: a ponte do sul está CONSERTADA! Agora dá para cruzar o rio pelos dois caminhos.',
      },
      { kind: 'relic', x: 2050, y: 200, item: 'Flor Rara', msg: 'Flor Rara da margem — cheira a chuva boa.' },
    ],
    enemies: [
      ['glassfrog', 700, 900],
      ['glassfrog', 1500, 300],
      ['misteel', 1600, 800],
      ['misteel', 800, 200],
      ['mistwolf', 2000, 600],
    ],
    exits: [
      { x: 70, y: 620, to: 'miralume', sx: 1790, sy: 620, label: 'Voltar à Vila de Miralume', pc: 'orange' },
      { x: 2240, y: 620, to: 'lago', sx: 140, sy: 780, label: 'Lago Espelhado', pc: 'blue' },
      { x: 1750, y: 70, to: 'caverna', sx: 640, sy: 820, label: 'Uma abertura entre as pedras…', pc: 'purple' },
    ],
  },
  /* MAPA 10 — LAGO ESPELHADO + SANTUÁRIO DAS MARÉS: o grande lago do
     Farol das Águas. No meio, uma ilha com mecanismo antigo; na margem
     nordeste, as ruínas do Santuário, onde o Guardião das Marés
     espera. Derrotá-lo restaura o Farol das Águas, clareia o rio e
     faz a Semente reagir pela primeira vez. */
  lago: {
    name: '💧 Lago Espelhado',
    music: 'forest',
    w: 2304,
    h: 1536,
    ground: '#5d8a4a',
    ground2: '#527d42',
    propsOnly: true,
    spawn: { x: 140, y: 780 },
    obstacles: [],
    props: [],
    npcs: [],
    flowers: [],
    waters: [
      { x: 450, y: 350, w: 500, h: 820 },
      { x: 1350, y: 350, w: 500, h: 820 },
      { x: 950, y: 350, w: 400, h: 200 },
      { x: 950, y: 870, w: 130, h: 300 },
      { x: 1220, y: 870, w: 130, h: 300 },
    ],
    chests: [
      { x: 250, y: 1350, coins: 40 },
      { x: 2050, y: 1350, coins: 35, item: 'Fragmento de Cristal' },
      { x: 1150, y: 760, coins: 50 },
    ],
    campfire: { x: 280, y: 900 },
    sites: [
      {
        kind: 'sign',
        x: 1150,
        y: 1010,
        text: 'Pedestal da ilha: “Quem acender o mecanismo das marés verá o caminho do reflexo.”',
      },
      {
        kind: 'mech',
        flag: 'ilhaOpen',
        x: 1150,
        y: 640,
        text: 'O mecanismo gira, a água baixa um palmo… e degraus antigos surgem rumo à ILHA DO REFLEXO, ao norte da ilha!',
      },
      {
        kind: 'sign',
        x: 1980,
        y: 300,
        text: 'SANTUÁRIO DAS MARÉS. Salas inundadas, cristais azuis e um guardião que não dorme desde que o Farol apagou.',
      },
    ],
    enemies: [
      ['glassfrog', 600, 1250],
      ['glassfrog', 1700, 1250],
      ['lumefish', 350, 600],
      ['lumefish', 2000, 700],
      ['misteel', 900, 250],
      ['misteel', 1500, 250],
    ],
    bossSpawn: { type: 'tideboss', x: 1980, y: 420 },
    exits: [
      { x: 70, y: 780, to: 'rota', sx: 2170, sy: 620, label: 'Voltar à Rota do Rio Prateado', pc: 'green' },
      {
        x: 1150,
        y: 580,
        to: 'ilha',
        sx: 640,
        sy: 830,
        label: 'Degraus submersos — Ilha do Reflexo',
        pc: 'blue',
        req: 'ilhaOpen',
      },
      {
        x: 2240,
        y: 200,
        to: 'mina',
        sx: 150,
        sy: 1120,
        label: 'Túnel da margem — Mina de Cristal',
        pc: 'purple',
      },
    ],
  },
  /* MAPA 19 — ILHA DO REFLEXO (secreta): altar antigo, inscrição sobre
     a origem da Semente e uma recompensa rara. Não é dungeon: é um
     lugar de descoberta. */
  ilha: {
    name: '🌙 Ilha do Reflexo',
    music: 'forest',
    w: 1280,
    h: 960,
    ground: '#4d7a52',
    ground2: '#44704a',
    propsOnly: true,
    spawn: { x: 640, y: 830 },
    obstacles: [],
    props: [],
    npcs: [],
    flowers: [],
    waters: [
      { x: 0, y: 0, w: 1280, h: 70 },
      { x: 0, y: 890, w: 1280, h: 70 },
    ],
    chests: [{ x: 200, y: 200, coins: 60 }],
    sites: [
      {
        kind: 'sign',
        x: 640,
        y: 330,
        text: 'INSCRIÇÃO DA ILHA: “A Semente não nasceu da árvore, mas da primeira luz. Quando os três Faróis dormem, ela é a última faísca — e quem a carrega escolhe se o mundo acorda ou apaga.”',
      },
      {
        kind: 'relic',
        x: 640,
        y: 250,
        item: 'Coração do Lago',
        msg: 'CORAÇÃO DO LAGO — uma gema que pulsa como água viva. Recompensa rara da Ilha do Reflexo!',
      },
    ],
    enemies: [['lumespirit', 400, 500]],
    exits: [{ x: 640, y: 880, to: 'lago', sx: 1150, sy: 700, label: 'Voltar ao Lago Espelhado', pc: 'blue' }],
  },
  /* MAPA 11 — BOSQUE DAS LANTERNAS (opcional): floresta mágica de
     luzes. Acender as 3 lanternas antigas revela a clareira secreta do
     norte, com o Sábio das Lanternas, baú e flor rara. */
  bosque: {
    name: '🏮 Bosque das Lanternas',
    music: 'forest',
    w: 1920,
    h: 1200,
    ground: '#2f5d33',
    ground2: '#2a5230',
    propsOnly: true,
    spawn: { x: 960, y: 1060 },
    obstacles: [
      { x: 0, y: 170, w: 860, h: 44 },
      { x: 860, y: 170, w: 200, h: 44, gateFlag: 'bosqueSecret' },
      { x: 1060, y: 170, w: 860, h: 44 },
    ],
    props: [],
    flowers: [],
    walls: [{ x: 0, y: 150, w: 1920, h: 64 }],
    npcs: [
      { id: 'sabioBosque', name: 'Sábio das Lanternas', x: 960, y: 110, img: 'yume', expr: 'lia-expr-normal' },
    ],
    chests: [
      { x: 960, y: 90, coins: 55 },
      { x: 200, y: 1000, coins: 30 },
    ],
    campfire: { x: 880, y: 1000 },
    sites: [
      { kind: 'lantern', countFlag: 'lanternasBosque', need: 3, openFlag: 'bosqueSecret', x: 400, y: 420 },
      { kind: 'lantern', countFlag: 'lanternasBosque', need: 3, openFlag: 'bosqueSecret', x: 1520, y: 380 },
      { kind: 'lantern', countFlag: 'lanternasBosque', need: 3, openFlag: 'bosqueSecret', x: 960, y: 720 },
      {
        kind: 'sign',
        x: 960,
        y: 950,
        text: 'Placa coberta de musgo: “Três lanternas acesas, e o bosque mostra o que esconde.”',
      },
      {
        kind: 'relic',
        x: 1080,
        y: 100,
        item: 'Flor Rara',
        msg: 'Flor Rara da clareira secreta — brilha azul no escuro.',
      },
    ],
    enemies: [
      ['lumespirit', 500, 800],
      ['lumespirit', 1400, 850],
      ['rootspider', 700, 300],
      ['rootspider', 1300, 600],
      ['floralguardian', 960, 500],
    ],
    exits: [
      { x: 960, y: 1140, to: 'vale', sx: 1280, sy: 150, label: 'Voltar ao Vale das Brumas', pc: 'green' },
    ],
  },
  /* MAPA 12 — MINA DE CRISTAL: dungeon do Farol da Rocha. Trilhos,
     carrinhos e cristais gigantes; um cristal-mecanismo abre a porta
     mecânica da arena do Colosso de Quartzo. A Caixa de Ferramentas
     perdida do comerciante está no fundo leste. */
  mina: {
    name: '💎 Mina de Cristal',
    music: 'temple',
    w: 2304,
    h: 1536,
    ground: '#3a3340',
    ground2: '#332c38',
    propsOnly: true,
    spawn: { x: 150, y: 1120 },
    obstacles: [
      { x: 0, y: 430, w: 1050, h: 40 },
      { x: 1050, y: 430, w: 200, h: 40, gateFlag: 'minaGate' },
      { x: 1250, y: 430, w: 1054, h: 40 },
    ],
    props: [],
    npcs: [],
    flowers: [],
    walls: [{ x: 0, y: 418, w: 2304, h: 64 }],
    chests: [
      { x: 300, y: 300, coins: 50, item: 'Fragmento de Cristal' },
      { x: 2050, y: 300, coins: 45 },
      { x: 600, y: 1300, coins: 35 },
    ],
    campfire: { x: 230, y: 1180 },
    sites: [
      {
        kind: 'mech',
        flag: 'minaGate',
        x: 700,
        y: 600,
        text: 'O cristal-mecanismo gira nos trilhos e a PORTA MECÂNICA da arena se abre, rangendo pedra contra pedra!',
      },
      {
        kind: 'sign',
        x: 1150,
        y: 520,
        text: 'Aviso dos mineiros antigos: “O Colosso não guarda ouro. Guarda o Farol — e confunde todo mundo com ladrão.”',
      },
      {
        kind: 'relic',
        x: 1980,
        y: 1250,
        item: 'Caixa de Ferramentas',
        msg: 'Caixa de Ferramentas com nome gravado: “Bram — Miralume”. Alguém na mina perdeu isto…',
      },
    ],
    enemies: [
      ['crystalbeetle', 600, 900],
      ['crystalbeetle', 1500, 1000],
      ['crystalbeetle', 900, 1300],
      ['stonebat', 800, 400],
      ['stonebat', 1700, 600],
      ['fraggolem', 1300, 800],
      ['fraggolem', 1900, 1100],
    ],
    bossSpawn: { type: 'quartzboss', x: 1150, y: 260 },
    exits: [
      { x: 80, y: 1120, to: 'lago', sx: 2170, sy: 260, label: 'Voltar ao Lago Espelhado', pc: 'blue' },
      { x: 2240, y: 700, to: 'galerias', sx: 150, sy: 620, label: 'Galerias Profundas', pc: 'purple' },
    ],
  },
  /* MAPA 13 — GALERIAS PROFUNDAS: túneis interligados entre a Mina e
     as Montanhas, com ponte sobre o abismo (alavanca), o mineiro Bram
     (missão da Caixa de Ferramentas) e uma passagem secreta de volta
     à Cripta das Raízes. */
  galerias: {
    name: '🕳️ Galerias Profundas',
    music: 'temple',
    w: 1920,
    h: 1200,
    ground: '#332e3a',
    ground2: '#2c2833',
    propsOnly: true,
    spawn: { x: 150, y: 620 },
    obstacles: [{ x: 900, y: 560, w: 140, h: 120, gateFlag: 'galeriaPonte' }],
    props: [],
    flowers: [],
    npcs: [{ id: 'mineiro', name: 'Bram, o Mineiro', x: 520, y: 520, img: 'tatsuya', expr: 'lia-expr-normal' }],
    chests: [
      { x: 1700, y: 200, coins: 45 },
      { x: 300, y: 1000, coins: 30, item: 'Fragmento de Cristal' },
    ],
    campfire: { x: 250, y: 700 },
    sites: [
      {
        kind: 'mech',
        flag: 'galeriaPonte',
        x: 820,
        y: 700,
        text: 'A alavanca range e uma ponte de pedra desliza sobre o abismo: atalho aberto nas galerias!',
      },
      {
        kind: 'sign',
        x: 960,
        y: 300,
        text: 'Marcas na parede: setas antigas apontam para cima — “o eco mora logo acima da pedra”.',
      },
    ],
    enemies: [
      ['stonebat', 700, 900],
      ['stonebat', 1400, 400],
      ['fraggolem', 1100, 900],
      ['spider', 1600, 800],
    ],
    exits: [
      { x: 70, y: 620, to: 'mina', sx: 2170, sy: 700, label: 'Voltar à Mina de Cristal', pc: 'purple' },
      { x: 1860, y: 620, to: 'montanhas', sx: 150, sy: 1320, label: 'Subida — Montanhas do Eco', pc: 'orange' },
      {
        x: 960,
        y: 70,
        to: 'cripta',
        sx: 960,
        sy: 1100,
        label: 'Passagem secreta — Cripta das Raízes',
        pc: 'green',
        req: 'seed',
      },
    ],
  },
  /* MAPA 14 — MONTANHAS DO ECO: altitude, penhascos em zigue-zague
     com vãos de passagem, mirantes e as criaturas do alto. */
  montanhas: {
    name: '🏔️ Montanhas do Eco',
    music: 'forest',
    w: 2304,
    h: 1600,
    ground: '#66788f',
    ground2: '#5d6f84',
    propsOnly: true,
    spawn: { x: 150, y: 1320 },
    obstacles: [
      { x: 0, y: 980, w: 1900, h: 36 },
      { x: 450, y: 640, w: 1854, h: 36 },
    ],
    props: [],
    npcs: [],
    flowers: [],
    chests: [
      { x: 2100, y: 1450, coins: 40 },
      { x: 250, y: 250, coins: 50, item: 'Moeda Antiga' },
    ],
    campfire: { x: 280, y: 1400 },
    sites: [
      {
        kind: 'sign',
        x: 400,
        y: 900,
        text: 'MIRANTE DO ECO. Grite e a montanha devolve sua voz três vezes. Os antigos diziam que é o Farol dos Ventos ensaiando acordar.',
      },
      {
        kind: 'sign',
        x: 1950,
        y: 560,
        text: 'Placa de altitude: “Daqui em diante, o vento manda. Respeite as rajadas da Ponte.”',
      },
      {
        kind: 'relic',
        x: 2150,
        y: 250,
        item: 'Moeda Antiga',
        msg: 'Moeda Antiga no ninho vazio — cunhada com um sol de três raios.',
      },
    ],
    enemies: [
      ['cloudgoat', 700, 1200],
      ['cloudgoat', 1500, 1100],
      ['stormcrow', 1000, 800],
      ['stormcrow', 1900, 500],
      ['heightserpent', 600, 450],
      ['heightserpent', 1600, 300],
    ],
    exits: [
      {
        x: 80,
        y: 1320,
        to: 'galerias',
        sx: 1790,
        sy: 620,
        label: 'Voltar às Galerias Profundas',
        pc: 'purple',
      },
      { x: 2240, y: 300, to: 'ponte', sx: 140, sy: 550, label: 'Ponte dos Ventos', pc: 'orange' },
    ],
  },
  /* MAPA 15 — PONTE DOS VENTOS: ponte suspensa entre penhascos.
     Rajadas periódicas empurram a Lia para trás (oeste); entre uma
     rajada e outra, há janelas de calmaria para atravessar. */
  ponte: {
    name: '🌉 Ponte dos Ventos',
    music: 'forest',
    w: 1920,
    h: 1080,
    ground: '#7a6a55',
    ground2: '#71634f',
    propsOnly: true,
    spawn: { x: 140, y: 550 },
    obstacles: [
      { x: 0, y: 0, w: 1920, h: 300 },
      { x: 0, y: 780, w: 1920, h: 300 },
    ],
    props: [],
    npcs: [],
    flowers: [],
    chasm: true,
    chests: [{ x: 960, y: 380, coins: 35 }],
    sites: [
      {
        kind: 'sign',
        x: 300,
        y: 520,
        text: 'Placa balançando: “O vento sopra em rajadas. Espere a calmaria, olhe as bandeiras — e atravesse sem correr.”',
      },
    ],
    enemies: [
      ['stormcrow', 800, 500],
      ['stormcrow', 1300, 600],
    ],
    exits: [
      { x: 70, y: 550, to: 'montanhas', sx: 2170, sy: 320, label: 'Voltar às Montanhas do Eco', pc: 'orange' },
      { x: 1860, y: 550, to: 'observatorio', sx: 150, sy: 920, label: 'Observatório Antigo', pc: 'blue' },
    ],
  },
  /* MAPA 16 — OBSERVATÓRIO ANTIGO + Farol dos Ventos: enigmas de
     estrelas — três cristais estelares abrem o selo da arena do
     Grifo do Vendaval, o chefe voador do terceiro farol. */
  observatorio: {
    name: '🔭 Observatório Antigo',
    music: 'temple',
    w: 1920,
    h: 1200,
    ground: '#4a5570',
    ground2: '#424e66',
    propsOnly: true,
    spawn: { x: 150, y: 920 },
    obstacles: [
      { x: 1250, y: 560, w: 170, h: 40 },
      { x: 1420, y: 560, w: 200, h: 40, gateFlag: 'obsGate' },
      { x: 1620, y: 560, w: 300, h: 40 },
      { x: 1250, y: 150, w: 670, h: 40 },
      { x: 1250, y: 150, w: 40, h: 410 },
    ],
    props: [],
    flowers: [],
    walls: [
      { x: 1250, y: 548, w: 670, h: 64 },
      { x: 1250, y: 138, w: 670, h: 64 },
      { x: 1238, y: 150, w: 64, h: 410 },
    ],
    npcs: [
      { id: 'explorador', name: 'Explorador Tomé', x: 500, y: 800, img: 'tatsuya', expr: 'lia-expr-normal' },
    ],
    chests: [
      { x: 250, y: 250, coins: 45 },
      { x: 1750, y: 1050, coins: 40, item: 'Moeda Antiga' },
    ],
    campfire: { x: 260, y: 1000 },
    sites: [
      {
        kind: 'lantern',
        countFlag: 'estrelasObs',
        need: 3,
        openFlag: 'obsGate',
        label: 'Cristal estelar',
        x: 400,
        y: 350,
      },
      {
        kind: 'lantern',
        countFlag: 'estrelasObs',
        need: 3,
        openFlag: 'obsGate',
        label: 'Cristal estelar',
        x: 960,
        y: 200,
      },
      {
        kind: 'lantern',
        countFlag: 'estrelasObs',
        need: 3,
        openFlag: 'obsGate',
        label: 'Cristal estelar',
        x: 1120,
        y: 465,
      },
      {
        kind: 'sign',
        x: 960,
        y: 1050,
        text: 'Relógio de sol partido: “Três estrelas de pedra acesas, e o selo do vento se abre. O céu observa quem observa o céu.”',
      },
    ],
    enemies: [
      ['stormcrow', 700, 600],
      ['stormcrow', 1200, 700],
      ['lumespirit', 600, 300],
      ['lumespirit', 1400, 900],
    ],
    bossSpawn: { type: 'griffinboss', x: 1520, y: 380 },
    exits: [
      { x: 80, y: 920, to: 'ponte', sx: 1790, sy: 550, label: 'Voltar à Ponte dos Ventos', pc: 'orange' },
      {
        x: 1860,
        y: 920,
        to: 'auralis',
        sx: 150,
        sy: 780,
        label: 'Cidade de Auralis',
        pc: 'blue',
        req: 'beaconWind',
      },
    ],
  },
  /* O Grande Portão e os acessos da cidade são conectados em awakening.js. */
  auralis: {
    name: '🏛️ Cidade de Auralis',
    music: 'village',
    w: 2304,
    h: 1536,
    ground: '#5a5f7a',
    ground2: '#52576e',
    propsOnly: true,
    spawn: { x: 150, y: 780 },
    obstacles: [],
    props: [],
    flowers: [],
    npcs: [
      {
        id: 'bibliotecaria',
        name: 'Bibliotecária Sábia',
        x: 700,
        y: 520,
        img: 'yume',
        expr: 'lia-expr-normal',
      },
      {
        id: 'conselheiro',
        name: 'Conselheiro Aurélio',
        x: 1180,
        y: 430,
        img: 'tatsuya',
        expr: 'lia-expr-normal',
      },
      { id: 'curadora', name: 'Curadora do Museu', x: 1560, y: 620, img: 'lari', expr: 'lari-expr-happy' },
      { id: 'viajanteA', name: 'Viajante de Auralis', x: 900, y: 950, img: 'tatsuya', expr: 'lia-expr-normal' },
    ],
    chests: [
      { x: 200, y: 1400, coins: 50 },
      { x: 2120, y: 200, coins: 60, item: 'Moeda Antiga' },
    ],
    campfire: { x: 1150, y: 820 },
    sites: [
      { kind: 'gatefinal', x: 1150, y: 260 },
      {
        kind: 'sign',
        x: 1150,
        y: 900,
        text: 'Praça de Auralis. A fonte canta baixinho à noite, e as estátuas parecem olhar para quem carrega luz antiga.',
      },
    ],
    enemies: [],
    exits: [
      {
        x: 80,
        y: 780,
        to: 'observatorio',
        sx: 1790,
        sy: 920,
        label: 'Voltar ao Observatório Antigo',
        pc: 'blue',
      },
    ],
  },
  /* MAPA 18 — CAVERNA DOS SUSSURROS (opcional): escondida na Rota do
     Rio. Um filhote perdido espera no escuro — a Pescadora Nina, na
     rota, procura por ele. Recompensa: a Pérola do Rio. */
  caverna: {
    name: '🔮 Caverna dos Sussurros',
    music: 'temple',
    w: 1280,
    h: 960,
    ground: '#2c2833',
    ground2: '#262230',
    propsOnly: true,
    spawn: { x: 640, y: 820 },
    obstacles: [],
    props: [],
    flowers: [],
    npcs: [{ id: 'filhote', name: 'Filhote perdido', x: 640, y: 300, img: 'owl', expr: 'lia-expr-normal' }],
    chests: [{ x: 1060, y: 200, coins: 40 }],
    sites: [
      {
        kind: 'sign',
        x: 640,
        y: 700,
        text: 'As paredes repetem seus passos com um sussurro de atraso. Alguém pequeno está chorando mais ao fundo…',
      },
      {
        kind: 'relic',
        x: 300,
        y: 250,
        item: 'Selo dos Sussurros',
        msg: 'Selo dos Sussurros — uma pedra que guarda um som antigo.',
      },
    ],
    enemies: [
      ['stonebat', 400, 500],
      ['stonebat', 900, 600],
      ['lumespirit', 1000, 350],
    ],
    exits: [
      { x: 640, y: 880, to: 'rota', sx: 1750, sy: 140, label: 'Voltar à Rota do Rio Prateado', pc: 'green' },
    ],
  },
};
/* ---------- Cenário das regiões novas (preenchimento) ----------
   Cada mapa novo recebe suas peças a partir das artes JÁ limpas do
   jogo, com colisão medida na base de cada peça (tronco/base), como
   nos mapas 1–5. A dispersão é determinística (semente fixa por mapa)
   e respeita os pontos protegidos (spawn, saídas, NPCs, baús, sites,
   fogueira e chefe): nada nasce em cima de caminho ou interação. */
function _lcg(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function _protectedPts(a) {
  const pts = [[a.spawn.x, a.spawn.y]];
  for (const [, x, y] of a.enemies || []) pts.push([x, y]);
  for (const e of a.exits || []) pts.push([e.x, e.y]);
  for (const n of a.npcs || []) pts.push([n.x, n.y]);
  for (const c of a.chests || []) pts.push([c.x, c.y]);
  for (const s of a.sites || []) pts.push([s.x, s.y]);
  if (a.campfire) pts.push([a.campfire.x, a.campfire.y]);
  if (a.bossSpawn) pts.push([a.bossSpawn.x, a.bossSpawn.y]);
  if (a.portal) pts.push([a.portal.x, a.portal.y]);
  if (a.portal2) pts.push([a.portal2.x, a.portal2.y]);
  return pts;
}
function _scatter(id, cfg) {
  const a = AREAS[id];
  if (!a) return;
  const rnd = _lcg(cfg.seed || 7),
    pts = _protectedPts(a);
  const clear = (x, y, r) => pts.every((p) => Math.hypot(p[0] - x, p[1] - y) > (r || 120));
  const put = (img, x, y, w, h, col) => {
    a.props.push({ img, x: x - w / 2, y: y - h, w, h, base: y });
    if (col === 'trunk') a.obstacles.push(rect(x - 16, y - 24, 32, 24));
    else if (col === 'base') a.obstacles.push(rect(x - w * 0.36, y - 26, w * 0.72, 26));
  };
  const kinds = {
    tree: [
      'forest-tree-0',
      'forest-tree-1',
      'forest-tree-2',
      'forest-tree-3',
      'forest-tree-4',
      'forest-tree-5',
      'forest-tree-6',
    ],
    pine: ['forest-pine'],
    willow: ['forest-willow'],
    twisted: ['forest-twisted'],
    rock: ['forest-rock', 'forest-rock2', 't4-rock3', 't4-rock4', 't4-rock5'],
    mush: ['forest-mush'],
    log: ['forest-log', 'forest-log2'],
    stump: ['forest-stump'],
    col: ['t5-colpair1', 't5-colpair2', 't5-colpair3'],
    glow: ['glowflower'],
  };
  const dims = {
    tree: [250, 215],
    pine: [151, 162],
    willow: [246, 202],
    twisted: [208, 166],
    rock: [150, 100],
    mush: [110, 86],
    log: [220, 105],
    stump: [150, 99],
    col: [250, 168],
    glow: [44, 53],
  };
  for (const kind of Object.keys(cfg)) {
    if (kind === 'seed') continue;
    const n = cfg[kind];
    if (!n) continue;
    for (let i = 0; i < n; i++) {
      let x = 0,
        y = 0,
        tries = 0;
      do {
        x = 90 + rnd() * (a.w - 180);
        y = 140 + rnd() * (a.h - 220);
        tries++;
      } while (!clear(x, y, 125) && tries < 24);
      if (
        tries >= 24 ||
        a.obstacles.some((o) => x > o.x - 50 && x < o.x + o.w + 50 && y > o.y - 35 && y < o.y + o.h + 35)
      )
        continue;
      pts.push([x, y]);
      const img = kinds[kind][Math.floor(rnd() * kinds[kind].length)];
      const [w, h] = dims[kind];
      put(
        img,
        x,
        y,
        w,
        h,
        kind === 'tree' || kind === 'pine' || kind === 'willow' || kind === 'twisted'
          ? 'trunk'
          : kind === 'rock' || kind === 'col' || kind === 'stump'
            ? 'base'
            : null,
      );
    }
  }
}
function _place(id, img, x, y, w, h, col) {
  const a = AREAS[id];
  a.props.push({ img, x, y, w, h, base: y + h });
  if (col === 'base') a.obstacles.push(rect(x + w * 0.14, y + h - 30, w * 0.72, 30));
  else if (col === 'flat') {
    const p = a.props[a.props.length - 1];
    p.flat = true;
  }
}
/* águas viram colisão (a travessia é pelas pontes/vãos desenhados) */
for (const id of Object.keys(AREAS)) {
  const a = AREAS[id];
  for (const wrect of a.waters || []) a.obstacles.push(rect(wrect.x, wrect.y, wrect.w, wrect.h));
}
/* dispersão temática por região */
_scatter('cripta', { seed: 11, rock: 7, log: 4, mush: 6, col: 3, glow: 5 });
_scatter('vale', { seed: 21, tree: 16, pine: 3, willow: 2, rock: 6, mush: 4, glow: 3 });
_scatter('rota', { seed: 31, tree: 12, willow: 3, rock: 5, mush: 3, glow: 2 });
_scatter('lago', { seed: 41, tree: 12, willow: 4, rock: 6, glow: 5, mush: 2 });
_scatter('ilha', { seed: 43, tree: 5, willow: 2, glow: 6, rock: 3 });
_scatter('bosque', { seed: 51, tree: 15, twisted: 3, mush: 7, glow: 6, log: 3 });
_scatter('mina', { seed: 61, rock: 10, stump: 2, log: 3 });
_scatter('galerias', { seed: 71, rock: 8, mush: 4, log: 3, col: 2 });
_scatter('montanhas', { seed: 81, pine: 13, rock: 9, tree: 3 });
_scatter('caverna', { seed: 91, rock: 6, mush: 5, glow: 4 });
_scatter('observatorio', { seed: 101, col: 5, rock: 4 });
_scatter('miralume', { seed: 111, tree: 5, rock: 2 });
_scatter('auralis', { seed: 121, col: 4, rock: 2 });
/* Miralume: construções com identidade própria (madeira e pedra) */
_place('miralume', 'map2-red-house', 90, 60, 262, 255, 'base'); // pousada
_place('miralume', 'map2-orange-house', 470, 50, 196, 234, 'base'); // biblioteca
_place('miralume', 'map2-blacksmith', 1290, 90, 272, 239, 'base'); // oficina do ferreiro
_place('miralume', 'map-shop', 1560, 300, 241, 262, 'base'); // loja da Íris
_place('miralume', 'map2-blue-house', 300, 830, 305, 276, 'base'); // casa de pedra e cerca
_place('miralume', 'map-house', 1420, 830, 453, 250, 'base'); // casa comprida
_place('miralume', 'map-well', 900, 690, 132, 148, 'base'); // fonte da praça
_place('miralume', 'map-wheat', 60, 430, 250, 140, 'base'); // plantações
_place('miralume', 'map2-lamp', 840, 600, 24, 74, 'base');
_place('miralume', 'map2-lamp', 1050, 600, 24, 74, 'base');
_place('miralume', 'map2-planter', 790, 760, 60, 44, 'base');
_place('miralume', 'map2-planter', 1080, 760, 60, 44, 'base');
/* Auralis: pedra ornamentada, torres e o disco solar da praça */
_place('auralis', 't4-temple', 450, 0, 1410, 594, 'flat'); // Torre do Conselho ao fundo (a base dela é a parede norte)
AREAS.auralis.obstacles.push(rect(450, 470, 590, 60), rect(1260, 470, 600, 60)); // parede da torre com o corredor central livre: é por ele que se chega ao Grande Portão (1150,260)
_place('auralis', 'map-guild', 120, 700, 336, 278, 'base'); // biblioteca
_place('auralis', 'map2-red-house', 120, 1100, 262, 255, 'base'); // pousada
_place('auralis', 'map-shop', 1850, 700, 241, 262, 'base'); // mercado
_place('auralis', 'map2-blacksmith', 1850, 1100, 272, 239, 'base'); // oficina
_place('auralis', 't4-sundisc', 1040, 640, 230, 169, 'flat'); // disco solar da praça
_place('auralis', 't4-columns', 700, 1000, 190, 176, 'base');
_place('auralis', 't4-columns', 1450, 1000, 190, 176, 'base');
_place('auralis', 'map-well', 1090, 760, 132, 148, 'base'); // fonte central
_place('auralis', 'map2-lamp', 1000, 700, 24, 74, 'base');
_place('auralis', 'map2-lamp', 1290, 700, 24, 74, 'base');
/* Ponte dos Ventos: lanternas nas cabeceiras e o convés no décor */
_place('ponte', 'flantern-0', 180, 300, 115, 150, 'base');
_place('ponte', 'flantern-0', 1690, 300, 115, 150, 'base');
/* Observatório: o grande disco e as colunas do pátio */
_place('observatorio', 't4-sundisc', 820, 880, 230, 169, 'flat');
_place('observatorio', 't5-altarbox', 900, 300, 130, 76, 'base');

AREAS.village.enemies = [
  ['slime', 380, 760],
  ['slime', 1200, 1020],
  ['slime', 250, 880],
  ['slimeRoxo', 700, 1000],
];

AREAS.campos.enemies = [
  ['slime', 520, 540],
  ['slime', 1120, 780],
  ['slime', 480, 890],
  ['slime', 840, 760],
  ['slimeRoxo', 1620, 330],
  ['slimeRoxo', 920, 980],
  ['slimeRoxo', 760, 880],
];

AREAS.forest.enemies = [
  ['boar', 760, 820],
  ['boar', 2050, 1150],
  ['trunk', 1250, 1080],
  ['trunk', 2500, 1580],
  ['slime', 620, 1740],
  ['slime', 1750, 760],
  ['slimeRoxo', 2150, 1750],
];

AREAS.templepath.enemies = [
  ['guardian', 900, 950],
  ['guardian', 1420, 720],
  ['spider', 600, 1150],
  ['spider', 1750, 1180],
  ['spirit', 1152, 620],
  ['slime', 760, 1300],
  ['slime', 1560, 1320],
];

AREAS.temple.enemies = [
  ['guardian', 700, 900],
  ['guardian', 1600, 900],
  ['guardian', 1152, 760],
  ['spirit', 600, 600],
  ['spirit', 1700, 600],
  ['spider', 420, 1080],
  ['spider', 1880, 1080],
];
