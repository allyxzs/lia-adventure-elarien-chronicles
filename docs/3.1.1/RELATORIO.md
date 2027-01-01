# Lia Adventure 3.1.1 · Verificação de lançamento

[Notas](LANCAMENTO.md) · [Jogar](https://allyxzs.github.io/lia-adventure-elarien-chronicles/) · [Código de referência da 3.1.0](https://github.com/allyxzs/lia-adventure-elarien-chronicles/commit/4364ca518069bca49c21ba18f8fac079afc08470) · [Execuções da integração](https://github.com/allyxzs/lia-adventure-elarien-chronicles/actions/workflows/ci.yml)

A edição em português foi preparada em 1º de janeiro para a data oficial de 9 de janeiro de 2027. A verificação abaixo cobre software e perfis emulados. **Ainda falta a validação humana de lançamento.** Não houve acesso a dois celulares físicos, ao Safari de um iPhone ou a um jogador humano durante o desenvolvimento.

## O que mudou

| Na 3.1.0 | Na 3.1.1 | Evidência |
|---|---|---|
| A arte do grupo ocupava a tela de título | A marca fica sozinha no fim da abertura. A ilustração passou para a galeria | [Capa](capa.jpg) · [Menu](inicio.jpg) |
| Barra permanente no desktop e invisível no telefone | Dicas fechadas por padrão, com botão ?, F1 ou R3. A última escolha fica no navegador | [Teclado](dicas.jpg) · [Toque](toque.jpg) · [Paisagem](paisagem.jpg) |
| A conversa exigia E ou toque | Enter e Espaço também avançam. O evento de soltar a tecla é consumido | [Teste de entrada](../../tests/guia311.py) |
| Pássaros e lebres faziam gestos quase sempre no mesmo lugar | 30 aves e 13 lebres em 18 regiões percorrem trajetos locais, viram, param e reagem à aproximação | [Praça](praca.gif) · [Floresta](bosque.gif) |
| O efeito de transparência das copas também afetava casas | A fila de profundidade mantém o telhado opaco ao passar atrás da casa e libera a frente na base | [Auditoria](../../tests/brisa311.py) |

As oito orientações curtas cobrem movimento, interação, ataque, esquiva, técnica, troca de líder, fogueiras e mapa. Só uma aparece por vez. O jogo registra as já vistas no arquivo, desativa as instruções iniciais nos saves antigos e preserva o HUD completo por padrão. O modo compacto recolhe o minimapa, o retrato e a barra de experiência. Em telas muito baixas o painel de dicas permite rolagem por toque, Page Up e Page Down ou LB e RB.

## Cenários e leitura do jogo

A inspeção do código da 3.1.0 encontrou movimento prévio em bandeiras, plantas baixas, reflexos e anéis na água. A nova camada usa o mesmo vento para mover as copas em faixas de pixels, mudar a ondulação das flâmulas e levantar os toldos. O ciclo continua com oito minutos. Na visão de cima, duas camadas de sombras de nuvens atravessam o piso. O céu, as estrelas e a lua aparecem no relógio, com reflexos na água. O deslocamento de folhas nas bordas foi limitado à floresta e ao bosque.

As janelas dos interiores iluminam partículas suspensas. O lago recebe brilho móvel e as fontes de calor ganham halos. Pólen, folhas, gotas, esporos, luzes noturnas e neve usam sementes fixas. A chuva depende do clima já existente. A nova camada desenha antes dos atores e reduz a intensidade perto de inimigos. Não foram adicionadas folhas de sprites ou colisões aos animais.

| Verificação | Resultado |
|---|---|
| Orçamento da nova camada | Até 112 amostras em Máximo, 40 em Equilibrado e zero em Economia. Combate reduz a intensidade para 28%. O teto se refere à camada nova, sem contar efeitos anteriores e ataques |
| Acessibilidade | Pausa congela deslocamentos. Movimento reduzido neutraliza as novas animações. Desligar partículas mantém luz e vegetação |
| Profundidade | 44 ambientes, 36 fachadas com base bloqueada e telhado opaco, 174 árvores com base verificada, duas peças de escada e dez portas atravessadas nos dois sentidos |
| Arte | 2.408 recortes sem tinta na borda. O ateliê exercitou 14.189 quadros. A verificação de opacidade da 3.1.0 continua cobrindo 248 células, entre elas 64 ícones |
| Capturas | Quatro GIFs do canvas com 60 quadros distintos cada, a 12 por segundo. [Lago](lago.gif) · [Interior](casa.gif) · [Combate](combate.jpg) |

As medições de profundidade usam pontos de amostragem, colisões e a opacidade real do desenho. Não garantem que todos os pixels de todos os beirais estejam corretos. A casa esconde o corpo quando ele passa atrás do telhado. Volte à frente para vê-lo de novo.

## Execução e desempenho

A suíte local concluiu 42 etapas, incluindo geração do portátil, testes de campanha, combate, portais, modo offline, arquivos antigos, abertura, telas, arte e desempenho. Os testes específicos da 3.1.1 foram executados à parte. Chromium 158, Firefox 153 e WebKit 26.5 passaram nos testes de dicas e ambiente. Foram usados sete tamanhos de tela, de 320 × 568 a 1920 × 1080. O controle foi simulado pela Gamepad API.

O percurso automatizado acelerado chegou a 100% da expedição após reabrir o arquivo, com 44 locais, 34 pedidos, 51 baús, 18 guardiões e quatro circuitos. Os testes de expedição verificaram os dois epílogos. O [passeio em tempo normal](../../tests/passeio311.py) lê a malha e envia teclas ou gestos de toque em Chromium, sem alterar posições ou o relógio. Seguiu de Yume às três flores, Tatsuya, a passagem leste e Lari. A última execução chegou a Lari em 39,7 s com teclado e 44,4 s por toque, sem derrotas. São tempos de um roteiro com avanço rápido das falas.

Durante o desenvolvimento, o roteiro errou curvas junto ao moinho e um toque diagonal começou fora do círculo do direcional. A correção foi no condutor de teste. Uma execução da preparação de save histórico na CI parou na Sentinela da Penumbra da 3.1.0. O gerador de arquivos históricos agora fixa a sequência aleatória apenas no teste. As verificações de vitória e de integridade do save continuam obrigatórias. Não houve ajuste de dificuldade baseado nessas tentativas.

### Medições locais

Foram medidos 180 intervalos de requestAnimationFrame por cenário em Chromium headless, em execuções isoladas do mesmo roteiro. O limite observado foi de 60 FPS. Tarefas concorrentes reduziram algumas amostras da 3.1.1 para 57,8 FPS. O tempo até o botão de início habilitado, com o comando de pular a abertura, variou de 313 a 535 ms na 3.1.1. A referência da 3.1.0 foi 354 ms. Esse tempo inclui a automação local, sem baixar pela internet.

| Cenário | 3.1.0 | 3.1.1 | 95º percentil da 3.1.1 |
|---|---:|---:|---:|
| Vila, 1920 × 1080, Equilibrado | 60 FPS | 60 FPS | 16,7 ms |
| Floresta, 1366 × 768, Máximo | 60 FPS | 60 FPS | 16,8 ms |
| Lago, 768 × 1024, Equilibrado | 60 FPS | 60 FPS | 16,8 ms |
| Vila, 390 × 844, Economia | 60 FPS | 60 FPS | 16,7 ms |
| Porto, 844 × 390, Máximo | 60 FPS | 60 FPS | 16,7 ms |

A [sonda de camadas](../../tests/camadas311.py) acrescentou sucessivamente vento, sombras de nuvens e aves, partículas, feixes de luz e folhas na borda à mesma cena da floresta. Os resultados foram 60, 60, 60, 59,7 e 60 FPS. A fauna local estava ativa em todas as etapas.

### Perfis móveis e arquivos

O ensaio de 44 áreas com cache local mediu pequenas janelas de sete quadros logo após mudar de ambiente. Inclui o custo de preparar o cenário. O perfil Pixel 5 em Chromium registrou mínimo, mediana e máximo de 35, 60 e 60 FPS. Em WebKit, o iPhone 13 marcou 11, 38,5 e 54 e o iPad de 7ª geração marcou 12, 29,5 e 50. Os valores baixos de entrada em área merecem comparação em hardware. Para reduzir o trabalho gráfico, use Economia.

Nos três perfis, o áudio iniciou após toque. A rotação, os oito botões, o cache de 44 áreas, o modo mudo e a exportação e importação foram exercitados. Um JSON gravado pelo jogo 3.1.0 no perfil Pixel 5 foi importado e regravado pela 3.1.1 no perfil iPhone 13. Os testes de atualização offline cobriram 2.0, 3.0, 3.0.1, 3.0.2 e 3.0.4 até 3.1.0.

O portátil abriu em Chromium e Firefox com a rede desativada. No WebKit, a opção offline do driver bloqueou a própria navegação local. Uma nova execução permitiu o arquivo local e bloqueou HTTP e HTTPS. Os controles também passaram nessa condição. O teste completo dos 44 ambientes do portátil foi realizado em Chromium.

### Distribuição

- A instalação passa de 32.149.206 para 31.652.571 bytes, em 123 recursos. A capa anterior fica na galeria sob demanda e no arquivo portátil.
- O projeto tem cerca de 351,84 MB de arquivos versionados, sem o histórico Git. A pasta de evidências desta edição acrescenta cerca de 3,5 MB. O [protótipo original](../../historico/lia-adventure-jogo.html) conserva os bytes da referência histórica.
- [HTML portátil](https://github.com/allyxzs/lia-adventure-elarien-chronicles/releases/download/v3.1.1/Lia-Adventure-3.1.1.html) com 108.315.760 bytes e [soma de verificação](SHA256SUMS). A publicação depende do sucesso da integração e da conferência do arquivo gerado.

### Reproduzir

Use um clone com histórico completo, Python 3.12 ou superior, Playwright com os três navegadores, Pillow, Node.js e FFmpeg para os GIFs.

```sh
python3 tests/validate.py
python3 tests/integrity.py
CHECK_FIREFOX=1 CHECK_WEBKIT=1 python3 tests/guia311.py
CHECK_FIREFOX=1 CHECK_WEBKIT=1 python3 tests/brisa311.py
python3 tests/passeio311.py
python3 tests/passeio311.py --touch
python3 tests/browser.py
python3 tests/upgrade.py --from310
python3 tests/mobile307.py
python3 tests/performance303.py
python3 tests/camadas311.py
node tools/portable.cjs
sha256sum --check docs/3.1.1/SHA256SUMS
python3 tests/portable303.py Lia-Adventure-3.1.1.html
CHECK_FIREFOX=1 CHECK_WEBKIT=1 python3 tests/guia311.py --portable Lia-Adventure-3.1.1.html
```

## Validação ainda pendente

- Uma pessoa precisa jogar até um final e registrar o tempo de cada ato, mortes por chefe, bloqueios de objetivo e percepção de dificuldade. Também falta a experiência humana do primeiro ato por toque.
- Android e iPhone físicos precisam confirmar áreas seguras, barras do navegador, instalação na tela inicial, desempenho, retomada do áudio após trocar de aba e transferência de saves. WebKit em Linux não reproduz todos os comportamentos do Safari em iOS.
