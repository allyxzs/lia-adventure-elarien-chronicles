# Movimento em Elarien

A silhueta orienta a leitura em movimento. Lia conserva a franja vermelha, o vestido preto e a lâmina azul. Lari usa o arco dos cabelos castanhos, a blusa clara e a luz dourada. A câmera vê o chão em perspectiva elevada. A cabeça e os ombros continuam legíveis mesmo quando os pés estão atrás de um objeto.

## Comparação de poses

Cada bloco traz o ataque da Lia e a corrida da Lari, olhando para cima, para baixo, para a esquerda e para a direita. O bloco superior veio da 3.0.1. O inferior veio da implementação da 3.0.2. As imagens foram desenhadas pelas respectivas funções do jogo no Chromium, com posição e tempo controlados para comparar as silhuetas em fundo uniforme. A posição de ataque é a de 190 ms após o início, com o último movimento lateral para a direita.

![Poses dirigidas das versões anterior e atual](HEROINAS.webp)

## Cores de referência

| Ambiente | Sombra | Cor local | Luz de contraste |
|---|---|---|---|
| Vila, campos e floresta | #23382d | #69ac45 | #ffe78a |
| Vale e águas | #193b50 | #277e8f | #adebd3 |
| Cristais e serra | #2c2345 | #8569ae | #9ee5ff |
| Auralis | #33243f | #745383 | #ffe4a3 |
| Cinzas e Lunamar | #302633 | #994f50 | #ffd0a3 |
| Elarien ancestral | #181635 | #414679 | #f9c874 |

Reservar branco frio para a crista dos cortes, amarelo quente para conjurações e verde claro para a resposta após esquiva. Delimitar cabelo e roupa com o tom mais escuro da própria família. Sombras curtas, centradas no apoio. Não aplicar uma chave global de branco, que também apagaria o brilho das lâminas e o tecido da blusa.

## Catálogo das folhas da 3.0.2

A arte adicional foi gerada para o projeto com assistência de IA e referências das folhas do proprietário, sem alterações em sprites/. Duas folhas WebP com transparência, 768 × 768 px cada, têm seis posições por linha. O manifesto heroTracks de src/heroes.js registra o retângulo, o sentido, a duração total em segundos, os eventos, a repetição e o pivô de cada sequência. O início da célula é o canto superior esquerdo. A base dos pés é (64, 123) na célula de 128 × 128 px. Os nomes de trilha seguem personagem-ação-direção.

| Linha | [heroes](../../assets/v3/heroes.webp) | [gestures](../../assets/v3/gestures.webp) |
|---|---|---|
| 1 | Lia ataca de frente | Lia corre de lado |
| 2 | Lia ataca de costas | Lia corre de frente |
| 3 | Lia corre de costas | Lia sofre dano e cai |
| 4 | Lari corre de frente | Lari sofre dano e cai |
| 5 | Lari corre de costas | Lia coleta |
| 6 | Lari corre de lado | Lari coleta |

São 72 células em 12 sequências originais. As duas corridas laterais espelhadas elevam a 14 as opções do [ateliê](../../tools/preview.html). A corrida repete em 390 ms. A coleta ocupa 350 ms e a queda, 660 ms. Os primeiros quadros da queda mostram a reação ao dano. A esquiva usa as passadas rápidas de cada direção. O impacto do ataque usa diretamente o relógio da simulação. O ateliê permite repetir em câmera lenta e verificar cada quadro nos fundos escuro, claro e quadriculado. Para abri-lo, sirva a raiz com HTTP e acesse tools/preview.html.

As folhas existentes preservam oito passos por direção da Lia e quatro da Lari, além dos oito quadros laterais de espada e quatro fases de magia dourada em cada direção. O modo de caminhada da dupla usa quatro poses por direção. Durante a corrida e o ataque da Lia com a coruja pousada, a ave é composta sobre o cabelo. O segundo golpe inverte o sentido da fita. Os golpes fortes ampliam o arco. As variações de combo compartilham as poses básicas. Queda e coleta usam vista frontal. Repouso, vitória e carga ainda utilizam poses, sem ciclos independentes em cada sentido.

## Verificação de integração

- Ao exportar, manter alfa, escala proporcional e amostragem pelo vizinho mais próximo. Reservar margem para a ponta da espada. Conferir em fundos contrastantes e no cenário.
- Na validação local, nenhuma das 72 poses tocou o limite de recorte. O Chromium abriu as 14 trilhas e executou as duas heroínas nas quatro direções, com três estágios de ataque em relógio controlado. Nos pontos de contato a função heroFrameIndex retornou 3. Não houve exceção de página durante o ensaio.
- A prévia seleciona apenas estados visuais. Não grava progresso nem exercita o cálculo de dano. A confirmação de dano e a navegação ficam a cargo das suítes da versão integrada.
