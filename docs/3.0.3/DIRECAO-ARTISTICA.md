# Guia de arte · Elarien Evolution

![A praça, o lago e a mochila na 3.0.2 à esquerda e na 3.0.3 à direita](comparacao.jpg)

## O que deve continuar reconhecível

Lia tem cabelos vermelhos e golpeia com luz azul. A silhueta da coruja deve ser legível acima da cabeça, mesmo durante a corrida. Lari usa castanhos quentes e magia dourada. Mel se aproxima pelo chão. O brilho não deve encobrir o contato da lâmina nem a direção dos disparos. A expressão muda quando a vida cai abaixo de um quarto no retrato do HUD em telas largas.

O jogo compõe a cena em 960 × 540. Use os pés como âncora, preserve a razão entre largura e altura e arredonde a posição final da câmera. A base do objeto determina sua ordem na fila. Mantenha chão e marcas de perigo atrás dos atores. Não aplique suavização ao canvas. Quando a tela não comportar um múltiplo inteiro, priorize a proporção. Uma escala fracionária pode produzir pixels de larguras diferentes.

## O Guardião do altar

![Nove células com transparência](../../assets/v3/ancient.webp)

A folha nova foi produzida com assistência de IA a partir das formas e cores dos arquivos originais de bossanc. A pedra cinza, o musgo, o colar de ouro e a gema azul permanecem. O novo volume vem de planos de pedra em violeta frio, ocre iluminado e folhas em dois níveis. A luz da gema aparece entre as rachaduras apenas quando o corpo começa a ceder.

Cada célula ocupa 192 × 192 no WebP sem perdas. A ordem de leitura é horizontal. O carregador recorta uma célula no primeiro uso. O jogo exibe a figura em uma caixa de 186 pixels. Os pés e o entulho ocupam a mesma linha de base.

| Índices | Ação visível |
|---|---|
| 0–2 | Guarda, punho erguido e contato com o piso |
| 3 | Preparação de raízes ou espinheiro |
| 4 | Dano e início da queda |
| 5–8 | Joelhos, cabeça baixa, desmonte e entulho com a gema |

Os cinco tempos da queda original continuam sincronizados com a vitória. Ao passar atrás de uma coluna do templo o chefe permanece legível. Um teste desloca o chefe para a frente e para o lado da coluna para conferir que a transparência cessa. O arquivo original de cada postura segue preservado.

## Luz e ritmo

| Ambiente | Base e contraste | Movimento |
|---|---|---|
| Vila e Campos | Ocre das estradas, verdes vivos e lâmpadas âmbar | Trigo, fumaça, árvores e pétalas fora de sincronia |
| Floresta e vale | Verdes fechados e névoa fria | A luz responde à Semente e ao farol das águas |
| Lago e costa | Turquesa, reflexos claros e noite azul | Ondas, garoa e tempestade costeira |
| Pedra e templo | Sombras violetas, tocha quente e gema fria | Luz local em interiores secos |
| Ponte e montanha | Céu claro e bordas frias | Rajadas com intervalos calmos |

O céu completa o ciclo em 480 segundos ativos. Nos confrontos, preserve o texto de aviso e o tracejado mesmo em Economia. Em painéis novos, mantenha as cores de fundo azul-escuro, destaque verde-petróleo e foco dourado, com rótulos que dispensem a identificação por cor.

## Revisão visual

[Corrida e combo](lia.gif) · [Carinho e magia](lari.gif) · [Lago](lago.gif) · [Templo](boss.gif) · [Semente](semente.jpg)

Os GIFs registram a execução do motor a 12,5 quadros por segundo de simulação, com duas atualizações de 40 ms por imagem. A cena do templo abre o portão, aproxima Lia e inicia o chefe com 42% da vida em um perfil de captura. São recortes diretos do canvas. O teste de desempenho usa outro método. As imagens de referência preservam o horário e a posição aproximada, com pequenas diferenças de enquadramento e animação. Para revisar pixels, abra a folha com ampliação inteira e vizinho mais próximo.

Os demais atores usam arte da 3.0.2, com novas decisões de pose, movimento e reação. Ainda há quadros compartilhados e criaturas menores de desenho simples, incluindo o guardião comum do templo. A revisão de todas as espécies exigiria novas folhas individuais.
