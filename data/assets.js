'use strict';
const ASSET_LIST=[
  ['lia-idle-down-0','assets/lia-idle-down-0.png'],['lia-idle-down-1','assets/lia-idle-down-1.png'],
  ['lia-idle-down-2','assets/lia-idle-down-2.png'],['lia-idle-down-3','assets/lia-idle-down-3.png'],
  ['lia-idle-up-0','assets/lia-idle-up-0.png'],['lia-idle-up-1','assets/lia-idle-up-1.png'],
  ['lia-idle-up-2','assets/lia-idle-up-2.png'],['lia-idle-up-3','assets/lia-idle-up-3.png'],
  ['lia-walk-down-0','assets/lia-walk-down-0.png'],['lia-walk-down-1','assets/lia-walk-down-1.png'],
  ['lia-walk-down-2','assets/lia-walk-down-2.png'],['lia-walk-down-3','assets/lia-walk-down-3.png'],
  ['lia-walk-up-0','assets/lia-walk-up-0.png'],['lia-walk-up-1','assets/lia-walk-up-1.png'],
  ['lia-walk-up-2','assets/lia-walk-up-2.png'],['lia-walk-up-3','assets/lia-walk-up-3.png'],
  ['lia-walk-left-0','assets/lia-walk-left-0.png'],['lia-walk-left-1','assets/lia-walk-left-1.png'],
  ['lia-walk-left-2','assets/lia-walk-left-2.png'],['lia-walk-left-3','assets/lia-walk-left-3.png'],
  ['lia-walk-right-0','assets/lia-walk-right-0.png'],['lia-walk-right-1','assets/lia-walk-right-1.png'],
  ['lia-walk-right-2','assets/lia-walk-right-2.png'],['lia-walk-right-3','assets/lia-walk-right-3.png'],
  ['lia-run-down-0','assets/lia-run-down-0.png'],['lia-run-down-1','assets/lia-run-down-1.png'],
  ['lia-run-down-2','assets/lia-run-down-2.png'],['lia-run-down-3','assets/lia-run-down-3.png'],
  ['lia-run-left-0','assets/lia-run-left-0.png'],['lia-run-left-1','assets/lia-run-left-1.png'],
  ['lia-run-left-2','assets/lia-run-left-2.png'],['lia-run-left-3','assets/lia-run-left-3.png'],
  ['lia-run-right-0','assets/lia-run-right-0.png'],['lia-run-right-1','assets/lia-run-right-1.png'],
  ['lia-run-right-2','assets/lia-run-right-2.png'],['lia-run-right-3','assets/lia-run-right-3.png'],
  ['lia-walk2-right-0','assets/lia-walk2-right-0.png'],['lia-walk2-right-1','assets/lia-walk2-right-1.png'],
  ['lia-walk2-right-2','assets/lia-walk2-right-2.png'],['lia-walk2-right-3','assets/lia-walk2-right-3.png'],
  ['lia-walk2-right-4','assets/lia-walk2-right-4.png'],['lia-walk2-right-5','assets/lia-walk2-right-5.png'],
  ['lia-walk2-right-6','assets/lia-walk2-right-6.png'],['lia-walk2-right-7','assets/lia-walk2-right-7.png'],
  ['lia-walk2-left-0','assets/lia-walk2-left-0.png'],['lia-walk2-left-1','assets/lia-walk2-left-1.png'],
  ['lia-walk2-left-2','assets/lia-walk2-left-2.png'],['lia-walk2-left-3','assets/lia-walk2-left-3.png'],
  ['lia-walk2-left-4','assets/lia-walk2-left-4.png'],['lia-walk2-left-5','assets/lia-walk2-left-5.png'],
  ['lia-walk2-left-6','assets/lia-walk2-left-6.png'],['lia-walk2-left-7','assets/lia-walk2-left-7.png'],
  ['lia-attack-right-0','assets/lia-attack-right-0.png'],['lia-attack-right-1','assets/lia-attack-right-1.png'],
  ['lia-attack-right-2','assets/lia-attack-right-2.png'],['lia-attack-right-3','assets/lia-attack-right-3.png'],
  ['lia-attack-right-4','assets/lia-attack-right-4.png'],['lia-attack-right-5','assets/lia-attack-right-5.png'],
  ['lia-attack-right-6','assets/lia-attack-right-6.png'],['lia-attack-right-7','assets/lia-attack-right-7.png'],
  ['lia-attack-left-0','assets/lia-attack-left-0.png'],['lia-attack-left-1','assets/lia-attack-left-1.png'],
  ['lia-attack-left-2','assets/lia-attack-left-2.png'],['lia-attack-left-3','assets/lia-attack-left-3.png'],
  ['lia-attack-left-4','assets/lia-attack-left-4.png'],['lia-attack-left-5','assets/lia-attack-left-5.png'],
  ['lia-attack-left-6','assets/lia-attack-left-6.png'],['lia-attack-left-7','assets/lia-attack-left-7.png'],
  ['lia-walk3-up-0','assets/lia-walk3-up-0.png'],['lia-walk3-up-1','assets/lia-walk3-up-1.png'],
  ['lia-walk3-up-2','assets/lia-walk3-up-2.png'],['lia-walk3-up-3','assets/lia-walk3-up-3.png'],
  ['lia-walk3-up-4','assets/lia-walk3-up-4.png'],['lia-walk3-up-5','assets/lia-walk3-up-5.png'],
  ['lia-walk3-up-6','assets/lia-walk3-up-6.png'],['lia-walk3-up-7','assets/lia-walk3-up-7.png'],
  ['lia-walk3-down-0','assets/lia-walk3-down-0.png'],['lia-walk3-down-1','assets/lia-walk3-down-1.png'],
  ['lia-walk3-down-2','assets/lia-walk3-down-2.png'],['lia-walk3-down-3','assets/lia-walk3-down-3.png'],
  ['lia-walk3-down-4','assets/lia-walk3-down-4.png'],['lia-walk3-down-5','assets/lia-walk3-down-5.png'],
  ['lia-walk3-down-6','assets/lia-walk3-down-6.png'],['lia-walk3-down-7','assets/lia-walk3-down-7.png'],
  ['owl-atk-right-0','assets/owl-atk-right-0.png'],['owl-atk-right-1','assets/owl-atk-right-1.png'],
  ['owl-atk-right-2','assets/owl-atk-right-2.png'],['owl-atk-right-3','assets/owl-atk-right-3.png'],
  ['owl-atk-right-4','assets/owl-atk-right-4.png'],
  ['owl-atk-left-0','assets/owl-atk-left-0.png'],['owl-atk-left-1','assets/owl-atk-left-1.png'],
  ['owl-atk-left-2','assets/owl-atk-left-2.png'],['owl-atk-left-3','assets/owl-atk-left-3.png'],
  ['owl-atk-left-4','assets/owl-atk-left-4.png'],
  // VOO NOVO DA CORUJINHA (folha nova da criadora): 4 quadros batendo as
  // asas em cada direcao — frente (down), costas (up), esquerda e direita.
  // E a animacao dela voando ao lado da Lia, seguindo a direcao do olhar.
  ['owl-fly2-down-0','assets/owl-fly2-down-0.png'],['owl-fly2-down-1','assets/owl-fly2-down-1.png'],
  ['owl-fly2-down-2','assets/owl-fly2-down-2.png'],['owl-fly2-down-3','assets/owl-fly2-down-3.png'],
  ['owl-fly2-up-0','assets/owl-fly2-up-0.png'],['owl-fly2-up-1','assets/owl-fly2-up-1.png'],
  ['owl-fly2-up-2','assets/owl-fly2-up-2.png'],['owl-fly2-up-3','assets/owl-fly2-up-3.png'],
  ['owl-fly2-left-0','assets/owl-fly2-left-0.png'],['owl-fly2-left-1','assets/owl-fly2-left-1.png'],
  ['owl-fly2-left-2','assets/owl-fly2-left-2.png'],['owl-fly2-left-3','assets/owl-fly2-left-3.png'],
  ['owl-fly2-right-0','assets/owl-fly2-right-0.png'],['owl-fly2-right-1','assets/owl-fly2-right-1.png'],
  ['owl-fly2-right-2','assets/owl-fly2-right-2.png'],['owl-fly2-right-3','assets/owl-fly2-right-3.png'],
  ['lia-duo-idle-down-0','assets/lia-duo-idle-down-0.png'],['lia-duo-idle-down-1','assets/lia-duo-idle-down-1.png'],
  ['lia-duo-idle-down-2','assets/lia-duo-idle-down-2.png'],['lia-duo-idle-down-3','assets/lia-duo-idle-down-3.png'],
  ['lia-duo-idle-up-0','assets/lia-duo-idle-up-0.png'],['lia-duo-idle-up-1','assets/lia-duo-idle-up-1.png'],
  ['lia-duo-idle-up-2','assets/lia-duo-idle-up-2.png'],['lia-duo-idle-up-3','assets/lia-duo-idle-up-3.png'],
  ['lia-duo-walk-down-0','assets/lia-duo-walk-down-0.png'],['lia-duo-walk-down-1','assets/lia-duo-walk-down-1.png'],
  ['lia-duo-walk-down-2','assets/lia-duo-walk-down-2.png'],['lia-duo-walk-down-3','assets/lia-duo-walk-down-3.png'],
  ['lia-duo-walk-up-0','assets/lia-duo-walk-up-0.png'],['lia-duo-walk-up-1','assets/lia-duo-walk-up-1.png'],
  ['lia-duo-walk-up-2','assets/lia-duo-walk-up-2.png'],['lia-duo-walk-up-3','assets/lia-duo-walk-up-3.png'],
  ['lia-duo-walk-left-0','assets/lia-duo-walk-left-0.png'],['lia-duo-walk-left-1','assets/lia-duo-walk-left-1.png'],
  ['lia-duo-walk-left-2','assets/lia-duo-walk-left-2.png'],['lia-duo-walk-left-3','assets/lia-duo-walk-left-3.png'],
  ['lia-duo-walk-right-0','assets/lia-duo-walk-right-0.png'],['lia-duo-walk-right-1','assets/lia-duo-walk-right-1.png'],
  ['lia-duo-walk-right-2','assets/lia-duo-walk-right-2.png'],['lia-duo-walk-right-3','assets/lia-duo-walk-right-3.png'],
  ['lia-duo-run-down-0','assets/lia-duo-run-down-0.png'],['lia-duo-run-down-1','assets/lia-duo-run-down-1.png'],
  ['lia-duo-run-down-2','assets/lia-duo-run-down-2.png'],['lia-duo-run-down-3','assets/lia-duo-run-down-3.png'],
  ['lia-duo-run-right-0','assets/lia-duo-run-right-0.png'],['lia-duo-run-right-1','assets/lia-duo-run-right-1.png'],
  ['lia-duo-run-right-2','assets/lia-duo-run-right-2.png'],['lia-duo-run-right-3','assets/lia-duo-run-right-3.png'],
  ['lia-duo-run-left-0','assets/lia-duo-run-left-0.png'],['lia-duo-run-left-1','assets/lia-duo-run-left-1.png'],
  ['lia-duo-run-left-2','assets/lia-duo-run-left-2.png'],['lia-duo-run-left-3','assets/lia-duo-run-left-3.png'],
  ['lia-duo-expr-0','assets/lia-duo-expr-0.png'],['lia-duo-expr-1','assets/lia-duo-expr-1.png'],
  ['lia-duo-expr-2','assets/lia-duo-expr-2.png'],['lia-duo-expr-3','assets/lia-duo-expr-3.png'],
  ['lia-duo-expr-4','assets/lia-duo-expr-4.png'],['lia-duo-expr-5','assets/lia-duo-expr-5.png'],
  ['lia-duo-big','assets/lia-duo-big.png'],['lia-duo-sit','assets/lia-duo-sit.png'],
  ['lia-duo-rest','assets/lia-duo-rest.png'],['lia-duo-rest-mini','assets/lia-duo-rest-mini.png'],
  ['lia-expr-normal','assets/lia-expr-normal.png'],['lia-expr-happy','assets/lia-expr-happy.png'],
  ['lia-expr-blush','assets/lia-expr-blush.png'],['lia-expr-sad','assets/lia-expr-sad.png'],
  ['lia-expr-surprised','assets/lia-expr-surprised.png'],['lia-expr-confused','assets/lia-expr-confused.png'],
  ['lia-expr-sit','assets/lia-expr-sit.png'],['lia-expr-sleep','assets/lia-expr-sleep.png'],
  // Folhas novas da criadora: expressões da Yume e do Tatsuya para os
  // blocos de fala — 8 retratos de cada (feliz, sorrindo, sério/a, bravo/a,
  // surpreso/a, triste, confiante, sonolento/a), fundo removido por flood
  // fill a partir das bordas + limpeza de friso e color bleed, como nas
  // limpezas anteriores. São os retratos das conversas com os dois.
  ['yume-expr-happy','assets/yume-expr-happy.png'],['yume-expr-smile','assets/yume-expr-smile.png'],
  ['yume-expr-neutral','assets/yume-expr-neutral.png'],['yume-expr-angry','assets/yume-expr-angry.png'],
  ['yume-expr-surprised','assets/yume-expr-surprised.png'],['yume-expr-sad','assets/yume-expr-sad.png'],
  ['yume-expr-smug','assets/yume-expr-smug.png'],['yume-expr-sleepy','assets/yume-expr-sleepy.png'],
  ['tatsuya-expr-happy','assets/tatsuya-expr-happy.png'],['tatsuya-expr-smile','assets/tatsuya-expr-smile.png'],
  ['tatsuya-expr-neutral','assets/tatsuya-expr-neutral.png'],['tatsuya-expr-angry','assets/tatsuya-expr-angry.png'],
  ['tatsuya-expr-surprised','assets/tatsuya-expr-surprised.png'],['tatsuya-expr-sad','assets/tatsuya-expr-sad.png'],
  ['tatsuya-expr-smug','assets/tatsuya-expr-smug.png'],['tatsuya-expr-sleepy','assets/tatsuya-expr-sleepy.png'],
  ['lia','assets/lia-transparent.png'],['yume','assets/yume-transparent.png'],
  ['tatsuya','assets/tatsuya-transparent.png'],['owl','assets/owl-transparent.png'],
  ['owl-fly','assets/owl-fly-transparent.png'],
  ['title','assets/title-art.png'],
  // CHÃO DA VILA (arte nova da criadora): a grama com as trilhas de terra
  // da vila, desenhada sob as peças — a arte é 1675×939 e cobre o mundo
  // de 1920×1080 inteiro.
  ['village-ground','assets/village-ground.jpg'],
  // LOTE 1 de peças individuais do mapa (criadora): cada objeto da vila
  // virou um sprite próprio, desenhado sobre a arte e com a física medida
  // nele — casa, poço, trigo, loja, moinho, guilda, cercas, cerejeiras e
  // a plataforma da lagoa.
  ['map-house','assets/map-house.png'],['map-well','assets/map-well.png'],
  ['map-wheat','assets/map-wheat.png'],['map-shop','assets/map-shop.png'],
  ['map-windmill','assets/map-windmill.png'],['map-guild','assets/map-guild.png'],
  ['map-fence','assets/map-fence.png'],['map-cherry','assets/map-cherry.png'],
  ['map-fence-corner','assets/map-fence-corner.png'],['map-bench','assets/map-bench.png'],
  // LOTE 2 de peças individuais do mapa (criadora): casa vermelha de duas
  // chaminés, casa laranja, ferreiro (sem a placa, que é peça própria),
  // casa azul com cerca, árvore grande, arbusto, floreira, lampião,
  // placa do ferreiro e pedras — fundo branco removido, recorte justo.
  ['map2-red-house','assets/map2-red-house.png'],['map2-orange-house','assets/map2-orange-house.png'],
  ['map2-blacksmith','assets/map2-blacksmith.png'],['map2-blue-house','assets/map2-blue-house.png'],
  ['map2-tree','assets/map2-tree.png'],['map2-bush','assets/map2-bush.png'],
  ['map2-planter','assets/map2-planter.png'],['map2-lamp','assets/map2-lamp.png'],
  ['map2-sign','assets/map2-sign.png'],['map2-rocks','assets/map2-rocks.png'],
  // CORREÇÃO DE POSIÇÃO (pedido da criadora, com a folha de todos juntos
  // como referência): o banco que faltava do lote (map3-bench) e a casa
  // vermelha de baixo, recortada da folha com todos os sprites juntos.
  ['map3-bench','assets/map3-bench.png'],['map-red-house-bottom','assets/map-red-house-bottom.png'],
  // MAPA 2 + LARI (folhas novas da criadora): o chão dos Campos de Elarien
  // (grama, trilhas e o rio), as 44 peças recortadas da folha completa do
  // mapa 2 e a Lari (arte grande + 8 retratos de fala). TODOS passaram
  // pela revisão clean máxima: fundo removido por flood-fill a partir das
  // bordas, bolsões internos grandes removidos, anel branco fora do
  // contorno apagado em 2 passadas e color bleed nos pixels transparentes
  // — nenhum quadradinho branco vai para o jogo. Os quadros de andar da
  // Lari (16) entram pelo laço yume/tatsuya/lari mais abaixo.
  ['map2-ground','assets/map2-ground.jpg'],
  ['lari-big','assets/lari-big.png'],
  ['lari-expr-happy','assets/lari-expr-happy.png'],['lari-expr-smile','assets/lari-expr-smile.png'],
  ['lari-expr-neutral','assets/lari-expr-neutral.png'],['lari-expr-angry','assets/lari-expr-angry.png'],
  ['lari-expr-surprised','assets/lari-expr-surprised.png'],['lari-expr-sad','assets/lari-expr-sad.png'],
  ['lari-expr-smug','assets/lari-expr-smug.png'],['lari-expr-sleepy','assets/lari-expr-sleepy.png'],
  ['m2-house-blue','assets/m2-house-blue.png'],['m2-house-red','assets/m2-house-red.png'],
  ['m2-forge','assets/m2-forge.png'],['m2-house-orange','assets/m2-house-orange.png'],
  ['m2-barn','assets/m2-barn.png'],['m2-house-brown','assets/m2-house-brown.png'],
  ['m2-tree','assets/m2-tree.png'],['m2-tree2','assets/m2-tree2.png'],
  ['m2-cherry','assets/m2-cherry.png'],['m2-bridge','assets/m2-bridge.png'],
  ['m2-pond','assets/m2-pond.png'],['m2-waterfall','assets/m2-waterfall.png'],
  ['m2-waterfall2','assets/m2-waterfall2.png'],['m2-topiary','assets/m2-topiary.png'],
  ['m2-lights','assets/m2-lights.png'],['m2-fence-pen','assets/m2-fence-pen.png'],
  ['m2-stall','assets/m2-stall.png'],['m2-stall-blue','assets/m2-stall-blue.png'],
  ['m2-fence','assets/m2-fence.png'],['m2-fence2','assets/m2-fence2.png'],
  ['m2-fence-gate','assets/m2-fence-gate.png'],['m2-fence-corner','assets/m2-fence-corner.png'],
  ['m2-fence-arch','assets/m2-fence-arch.png'],['m2-arch','assets/m2-arch.png'],
  ['m2-garden','assets/m2-garden.png'],['m2-pumpkins','assets/m2-pumpkins.png'],
  ['m2-hay','assets/m2-hay.png'],['m2-sheep','assets/m2-sheep.png'],['m2-sheep2','assets/m2-sheep2.png'],
  // OVELHAS NPC (folhas novas da criadora): 16 quadros de andar (4 por
  // direção) + os 2 sprites parados de lado — as ovelhas que passeiam
  // pelo cercado dos Campos (ver initSheep/updateSheep/drawSheep)
  ['sheep-walk-down-0','assets/sheep-walk-down-0.png'],['sheep-walk-down-1','assets/sheep-walk-down-1.png'],
  ['sheep-walk-down-2','assets/sheep-walk-down-2.png'],['sheep-walk-down-3','assets/sheep-walk-down-3.png'],
  ['sheep-walk-up-0','assets/sheep-walk-up-0.png'],['sheep-walk-up-1','assets/sheep-walk-up-1.png'],
  ['sheep-walk-up-2','assets/sheep-walk-up-2.png'],['sheep-walk-up-3','assets/sheep-walk-up-3.png'],
  ['sheep-walk-left-0','assets/sheep-walk-left-0.png'],['sheep-walk-left-1','assets/sheep-walk-left-1.png'],
  ['sheep-walk-left-2','assets/sheep-walk-left-2.png'],['sheep-walk-left-3','assets/sheep-walk-left-3.png'],
  ['sheep-walk-right-0','assets/sheep-walk-right-0.png'],['sheep-walk-right-1','assets/sheep-walk-right-1.png'],
  ['sheep-walk-right-2','assets/sheep-walk-right-2.png'],['sheep-walk-right-3','assets/sheep-walk-right-3.png'],
  ['sheep-idle-left','assets/sheep-idle-left.png'],['sheep-idle-right','assets/sheep-idle-right.png'],
  ['m2-lamp','assets/m2-lamp.png'],['m2-lamp2','assets/m2-lamp2.png'],
  ['m2-planter','assets/m2-planter.png'],['m2-sign','assets/m2-sign.png'],
  ['m2-flowerbush','assets/m2-flowerbush.png'],['m2-bench','assets/m2-bench.png'],
  ['m2-stones','assets/m2-stones.png'],['m2-rocks','assets/m2-rocks.png'],['m2-rocks2','assets/m2-rocks2.png'],
  ['m2-bush','assets/m2-bush.png'],['m2-pinkbush','assets/m2-pinkbush.png'],
  ['m2-sunflowers','assets/m2-sunflowers.png'],['m2-daisies','assets/m2-daisies.png'],
  ['m2-flowers-yellow','assets/m2-flowers-yellow.png'],['m2-barrel','assets/m2-barrel.png'],
];
/* Folhas novas da criadora: Yume e Tatsuya andando nas 4 direções,
   4 quadros cada — recortados das folhas enviadas, fundo removido. */
for(const who of ['yume','tatsuya','lari']) for(const dir of ['down','up','left','right']) for(let i=0;i<4;i++)
  ASSET_LIST.push([`${who}-walk-${dir}-${i}`,`assets/${who}-walk-${dir}-${i}.png`]);
/* Folha nova da criadora: ATAQUE da Lari — 4 quadros em cada direção
   (a onda dourada), recortados da folha 4×4 por componentes, com a
   revisão clean máxima de sempre (flood-fill a partir das bordas,
   bolsões brancos internos, anel branco fora do contorno e color bleed
   nos pixels transparentes). Substitui o antigo "giro dourado"
   provisório, que era feito com quadros de andar + arco desenhado. */
for(const dir of ['down','up','left','right']) for(let i=0;i<4;i++)
  ASSET_LIST.push([`lari-attack-${dir}-${i}`,`assets/lari-attack-${dir}-${i}.png`]);
/* Folhas novas da criadora: SLIMES verde e roxo — parado (idle), andando
   e atacando nas 4 direções, 3 quadros por direção. Recortados das folhas
   por componentes (o corpo de cada quadro + as marquinhas dele, sem vazar
   nada do quadro vizinho), com a limpeza máxima de sempre: flood fill a
   partir das bordas, friso removido e color bleed nos pixels transparentes. */
for(const p of ['slimeg','slimep']){
  ASSET_LIST.push([p+'-idle',`assets/${p}-idle.png`]);
  for(const dir of ['down','left','right','up']) for(let i=0;i<3;i++){
    ASSET_LIST.push([`${p}-walk-${dir}-${i}`,`assets/${p}-walk-${dir}-${i}.png`]);
    ASSET_LIST.push([`${p}-atk-${dir}-${i}`,`assets/${p}-atk-${dir}-${i}.png`]);
  }
}
/* Folhas NOVAS da criadora (esta leva): a FOGUEIRA com 6 quadros (a chama
   dançando sobre os troncos — é o sprite das fogueiras da Floresta, do
   Templo e dos Campos), o MOINHO do mapa 1 com 4 quadros (as pás girando
   entre X e +) e as ANIMAÇÕES do mapa 2: cachoeira caindo,
   chaminé soltando fumaça, lanterna acesa e as árvores verde e rosa
   balançando — 4 quadros de cada. Todos recortados por componentes com a
   revisão clean máxima (flood-fill, friso, color bleed) e normalizados
   numa tela comum por conjunto, alinhados pela base, para a animação
   não pular de um quadro para o outro. */
for(let i=0;i<6;i++) ASSET_LIST.push([`campfire-${i}`,`assets/campfire-${i}.png`]);
for(let i=0;i<4;i++) ASSET_LIST.push([`windmill-${i}`,`assets/windmill-${i}.png`]);
for(const s of ['anim-falls','anim-chimney','anim-lantern','anim-treeg','anim-treep'])
  for(let i=0;i<4;i++) ASSET_LIST.push([`${s}-${i}`,`assets/${s}-${i}.png`]);
/* GRANDE ATUALIZAÇÃO (folhas novas da criadora): ATAQUE das ovelhas
   (4×4 — a ovelhinha Mel segue a Lari e investe nos inimigos com estes
   quadros), ÁRVORES ANIMADAS do mapa 1 (6 quadros da árvore verde da
   folha de animações A e 6 da cerejeira rosa da folha B), o MAPA DA
   FLORESTA inteiro (chão novo + peças da folha da floresta + lanternas
   animadas) e as CRIATURAS da floresta com as folhas COMPLETAS: o
   JAVALI DE MUSGO (parado, andando, preparando a investida, investida,
   atingido e derrotado) e o TRONCO VIVO (parado, andando, golpe de
   braço, ataque de raízes, atingido e derrotado). Tudo recortado por componentes/grade com a limpeza máxima:
   flood-fill a partir das bordas, bolsões e friso branco removidos,
   vizinhos que vazavam para o quadro cortados (só o maior componente
   fica) e color bleed nos pixels transparentes. */
for(const dir of ['down','up','left','right']) for(let i=0;i<4;i++)
  ASSET_LIST.push([`sheep-atk-${dir}-${i}`,`assets/sheep-atk-${dir}-${i}.png`]);
/* LIMPEZA MÁXIMA DA FLORESTA (pedido da criadora, a mesma dos mapas 1
   e 2): os 142 PNGs da floresta (peças forest-*, ftree, flantern,
   campfire, boar-*, trunk-*) passaram por remoção de BOLSÕES brancos
   fechados por componentes (ponte, banco, copas, cogumelos e os vãos
   do corpo do Tronco Vivo — branco que o flood-fill das bordas não
   alcança), remoção do resíduo acinzentado ao redor dos bolsões,
   descontaminação da franja de borda (pixel claro recoloreado com a
   cor da arte vizinha), remoção de partículas e color bleed refeito
   em todos os pixels transparentes. Protegidos por zona/posição: os
   rostos acesos do Tronco Vivo e a alminha do derrotado. Nenhum canvas
   mudou de tamanho e o alfa das peças animadas ficou idêntico — as
   âncoras registradas não se moveram. */
/* CORREÇÃO FINAL DA FRANJA + SPRITES CORTADOS (a criadora: "alguns
   sprites estão cortados" e "ainda há fragmentos brancos na floresta"):
   a medição nova achou a causa que faltava — o resíduo NÃO era branco
   puro (255), e sim os pixels de CONTORNO misturados com o branco da
   folha na extração (cinza-esbranquiçado, alfa 255): 40–82% do contorno
   das peças da floresta; os trunk-dir (folha de fundo preto) mediam 0%.
   Correção: DEFRINGE (des-mistura do branco em direção à arte vizinha)
   em 131 arquivos — forest-*, ftree, flantern, boar-*, trunk-* (menos
   os dir), campfire, anim-treeg/treep/lantern, m2-cherry e sheep-atk —
   com a medição final do contorno esbranquiçado entre 0% e 7% nas
   peças da floresta. CORTADOS re-extraídos das folhas originais:
   forest-twisted (copa fatiada no topo) e forest-pine (ponta cortada)
   da forest-anim-b (fileiras 8 e 7), forest-willow junto (fileira 4),
   recolocados nos MESMOS canvas e âncoras de base; e os 4 quadros
   sheep-atk-*-3 (o corpo da Mel era cortado na borda esquerda)
   recortados da folha de ataque por componentes da fileira inteira,
   no mesmo tamanho e com a base no mesmo lugar. Fatias de vizinho
   removidas: fragmento no topo de trunk-idle-4, fragmento de canto em
   trunk-hit-2 e a ponta de placa vizinha em map2-blacksmith (x>=266).
   Os arquivos m1tree e m1cherry (PNGs antigos) NÃO são mais carregados
   pelo jogo (a vila usa map-cherry/map2-tree) e ficaram fora desta leva. */
for(let i=0;i<6;i++){
  // (os quadros m1tree/m1cherry — recortes da folha da floresta que tinham
  // ido parar nas árvores da vila — não são mais carregados: a vila voltou
  // aos sprites dela, map2-tree e map-cherry)
  ASSET_LIST.push([`ftree-${i}`,`assets/ftree-${i}.png`]);
  ASSET_LIST.push([`flantern-${i}`,`assets/flantern-${i}.png`]);
}
for(let i=0;i<7;i++) ASSET_LIST.push([`forest-tree-${i}`,`assets/forest-tree-${i}.png`]);
for(const n of ['forest-log','forest-log2','forest-stump','forest-rock','forest-rock2','forest-mush',
  'forest-bush','forest-flowerbush','forest-fern','forest-grass','forest-lanternpost','forest-lantern',
  'forest-bench','forest-bridge','forest-lily','forest-lotus','forest-willow','forest-pine','forest-twisted'])
  ASSET_LIST.push([n,`assets/${n}.png`]);
ASSET_LIST.push(['forest-ground','assets/forest-ground.jpg']);
/* TEMPLO DE ELARIEN (folhas novas da criadora): o CAMINHO DO TEMPLO
   (mapa 4) e o INTERIOR DO TEMPLO (mapa 5) — os chãos são as artes dela
   e por cima vão as PEÇAS recortadas das duas folhas do templo (fachada,
   porta dourada, arcos, colunas, escadarias, disco solar, rochas; altar,
   colunas, braseiros, ruínas, portas do sol), cada uma separada por
   componentes com a revisão profunda: flood-fill do branco a partir das
   bordas, bolsões brancos fechados removidos, defringe do contorno e
   color bleed nos pixels transparentes. Os PORTAIS usam TODOS os 32
   quadros da folha de portais (4 cores × 8 quadros), registrados numa
   tela comum por cor, ancorados no centro e na base, para a animação
   girar sem pular. E os inimigos do templo e o chefe foram CRIADOS em
   pixel art para esta atualização: Guardião de Pedra, Espírito Rúnico,
   Aranha das Ruínas e o Guardião Ancestral, mais pedras rúnicas,
   cristais do enigma, flores luminosas e a Relíquia Solar. */
ASSET_LIST.push(['templepath-ground','assets/templepath-ground.jpg']);
ASSET_LIST.push(['temple-ground','assets/temple-ground.jpg']);
for(const n of ['t4-temple','t4-door','t4-wall','t4-corner','t4-brokensteps','t4-archwall','t4-arch','t4-columns','t4-brokencol','t4-stairs-wide','t4-stairs-med','t4-stairs-small','t4-sundisc','t4-rock1','t4-rock2','t4-rock3','t4-rock4','t4-rock5','t4-rock6',
  't5-altar','t5-altar-med','t5-altar-small','t5-altarbox','t5-col1','t5-col2','t5-col3','t5-stub','t5-colpair1','t5-colpair2','t5-colpair3','t5-door','t5-sundoor1','t5-sundoor2','t5-sundoor3','t5-arch','t5-ramp','t5-stairs-small','t5-stairs-med','t5-stairs-wide','t5-sundisc','t5-suntile','t5-brazier','t5-brazier-off','t5-ruin1','t5-ruin2','t5-ruin3','t5-rubble1','t5-rubble2',
  'guardian-idle','guardian-walk','guardian-atk','spirit-idle','spirit-shoot','spider-idle','spider-walk','bossanc-idle','bossanc-atk','bossanc-roots','bossanc-hurt',
  'runestone-off','runestone-on','glowflower','relic'])
  ASSET_LIST.push([n,`assets/${n}.png`]);
for(const col of ['blue','green','amber']) for(const s of ['off','on'])
  ASSET_LIST.push([`crystal-${col}-${s}`,`assets/crystal-${col}-${s}.png`]);
for(const col of ['blue','purple','green','orange']) for(let i=0;i<8;i++)
  ASSET_LIST.push([`portal-${col}-${i}`,`assets/portal-${col}-${i}.png`]);
for(let i=0;i<4;i++){
  ASSET_LIST.push([`boar-idle-${i}`,`assets/boar-idle-${i}.png`]);
  ASSET_LIST.push([`boar-walk-${i}`,`assets/boar-walk-${i}.png`]);
  ASSET_LIST.push([`boar-atk-${i}`,`assets/boar-atk-${i}.png`]);
  ASSET_LIST.push([`boar-prep-${i}`,`assets/boar-prep-${i}.png`]);
  ASSET_LIST.push([`boar-hit-${i}`,`assets/boar-hit-${i}.png`]);
}
for(let i=0;i<5;i++){
  ASSET_LIST.push([`boar-dead-${i}`,`assets/boar-dead-${i}.png`]);
  ASSET_LIST.push([`trunk-idle-${i}`,`assets/trunk-idle-${i}.png`]);
  ASSET_LIST.push([`trunk-hit-${i}`,`assets/trunk-hit-${i}.png`]);
  ASSET_LIST.push([`trunk-dead-${i}`,`assets/trunk-dead-${i}.png`]);
}
for(let i=0;i<6;i++){
  ASSET_LIST.push([`trunk-walk-${i}`,`assets/trunk-walk-${i}.png`]);
  ASSET_LIST.push([`trunk-atk-${i}`,`assets/trunk-atk-${i}.png`]);
  ASSET_LIST.push([`trunk-atk2-${i}`,`assets/trunk-atk2-${i}.png`]);
}
/* Folha DIRECIONAL nova da criadora (Tronco Vivo andando/atacando nas
   8 direções, 5 quadros por direção, sobre fundo preto): recortada com
   a limpeza máxima — flood-fill do preto a partir das bordas (o oco
   escuro do rosto fica, porque é fechado), as linhas e bordas dos
   rótulos da folha removidas por componentes, partículas descartadas
   e os 40 quadros REGISTRADOS na mesma âncora (o centro e o fundo do
   corpo), para ele andar e atacar virado para qualquer lado sem pular
   de lugar. Atingido e derrotado continuam nas fileiras da folha
   anterior, que a folha nova não tem. */
for(const d8 of ['n','ne','e','se','s','sw','w','nw']) for(let i=0;i<5;i++)
  ASSET_LIST.push([`trunk-dir-${d8}-${i}`,`assets/trunk-dir-${d8}-${i}.png`]);
/* CORREÇÃO DO TEMPLO (pedido da criadora): os inimigos novos ganharam
   os conjuntos DIRECIONAIS de 8 rumos, no mesmo padrão do Tronco Vivo —
   guardian-dir, spider-dir e spirit-dir, 5 quadros por rumo (postura,
   passo, ataque carregado, ataque solto e o outro passo), desenhados
   em pixel art na paleta e nas telas dos sprites de uma direção que já
   existiam, registrados na mesma âncora (centro e base), com alfa duro
   (0/255): sem halo, sem fragmento branco — a medição de limpeza dos
   120 quadros deu ZERO pixel quase-branco fora do branco dos olhos do
   Espírito, que é arte (o mesmo branco do sprite original dele). E o
   chefe ganhou a DERROTA dele: bossanc-dead-0..4, o Guardião Ancestral
   cambaleando, rachando com luz dourada vazando, ajoelhando,
   desmoronando em entulho com a cabeça tombada e, no fim, só o monte
   de pedras com o cristal do peito brilhando quieto em cima. */
for(const d8 of ['n','ne','e','se','s','sw','w','nw']) for(let i=0;i<5;i++){
  ASSET_LIST.push([`guardian-dir-${d8}-${i}`,`assets/guardian-dir-${d8}-${i}.png`]);
  ASSET_LIST.push([`spider-dir-${d8}-${i}`,`assets/spider-dir-${d8}-${i}.png`]);
  ASSET_LIST.push([`spirit-dir-${d8}-${i}`,`assets/spirit-dir-${d8}-${i}.png`]);
}
for(let i=0;i<5;i++) ASSET_LIST.push([`bossanc-dead-${i}`,`assets/bossanc-dead-${i}.png`]);
// (as corredeiras do rio e a fumacinha solta SAÍRAM da lista: a criadora
// pediu os sprites das águas fora do jogo — ficou só a cachoeira — e a
// fumaça solta foi substituída pela chaminé animada inteira)
