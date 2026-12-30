# Guia de animação e cenas

## Inspecionar uma ação

Sirva a raiz com `python -m http.server 8000` e abra o [ateliê local](http://127.0.0.1:8000/tools/preview.html#Viajantes%2Fluccas%2Fattack%2Fright). Selecione personagem, ação e direção. Pause, arraste o cursor e compare o contato com a âncora e o retângulo de colisão. A referência dos viajantes mostra a célula da 3.0.7. Os outros grupos com comparação usam a referência histórica do ateliê.

![Inspeção de um ataque com marcação dos pés](atelie.jpg)

## Relógio e prioridade

1. A simulação decide deslocamento, dano, interrupções e rumo. No caminho de desenho dos viajantes, queda e golpe ativo precedem esquiva, dano, carga, fala e gesto. Caminhada, corrida, proteção e repouso completam a seleção. A interrupção do combate continua no controlador da partida.
2. A passada usa a distância real. O ataque usa idade em segundos, rumo registrado, instante de impacto e duração. A marca de 40% da pose coincide com o evento real. No golpe comum de 420 ms são 150 ms de preparação e 270 ms de retorno. O finalizador ajusta essa relação sem alterar a duração total.
3. Para um viajante, defina os pesos em [travelers308.js](../../src/travelers308.js) com soma 100 e a duração de referência em [studio305.js](../../tools/studio305.js). Desenhe a partir dos pés, salve e restaure o contexto. Mantenha o movimento secundário separado das coordenadas da física. O perfil esquerdo espelha o direito. As costas têm articulação mais discreta.
4. Para uma sequência de folha, confira o registro em [actors305.js](../../src/actors305.js) e a seleção em [heroes.js](../../src/heroes.js). Os atores da campanha e as poses da apresentação compartilham as fontes. Os ajustes de movimento aplicados durante a partida podem diferir da prévia isolada.

[Tempos e API dos viajantes](MOVIMENTO.md) · [Gestos e ameaças](HABITANTES.md) · [Ambiente e profundidade](AMBIENTE.md)

## Montar uma cena

O [relógio independente](../../src/cinema308.js) recebe uma lista e as funções de entrada, desenho e encerramento. Cada plano informa duração em segundos e pode incluir uma deixa de áudio. A entrada atualiza legenda, retrato e progresso. O desenho recebe o tempo local e a fração do plano. A pausa descarta o intervalo até a retomada. Avançar em pausa exibe um quadro já iluminado. A saída restaura o foco e limpa os comandos sem iniciar a campanha.

Em [opening.js](../../src/opening.js), use uma entrada de personagem com identificador do grupo, texto de [ptBR.js](../../data/ptBR.js), expressão, posição, rumo, escala, deslocamento lateral e efeito. Registre as peças e a paleta em `themes`. O fundo tem base de 384 × 216 e o palco mede 768 × 432. O primeiro plano percorre mais pixels que o horizonte. O elenco usa os pés como âncora e o retrato é mantido em cache por pessoa e expressão. Use apenas peças disponíveis na carga inicial.

Para verificar uma alteração, rode os testes da [lista de regressão](TESTES.md). Ao mudar arquivos do jogo, execute `node tools/offline.cjs` antes da validação. O modo de gravação do ateliê substitui a matriz e as pranchas desta edição.
