# Lia Adventure · Auditoria da Edição Completa

**Fase 0 • 25 de dezembro de 2026 • base [6e6514c](https://github.com/allyxzs/lia-adventure-elarien-chronicles/commit/6e6514cf8a17e92e8eaf5508d75cc8bad7aaf630)**

A candidata 2.0 permite chegar aos créditos. Antes de expandir o mundo, a prioridade é proteger os arquivos de progresso e corrigir duas indicações que desviam a aventura para dentro de casas. Os três problemas foram reproduzidos em perfis temporários.

## O que foi feito

Conferência do README, changelog, catálogo, direção técnica, validação, diagnóstico histórico, licença e rascunho de falas. Revisão de src/, data/, testes, ferramentas e CI. Execução da campanha da raiz e criação de [sondas de regressão](../tests/audit30.py). A auditoria de 993c40c descreve a edição anterior. O avanço pelo Portão, o armazenamento em três arquivos e a troca de protagonistas já existem em 6e6514c.

A Fase 0 mantém o jogo sem alterações. Preserva os 73 arquivos de sprites/, a pasta game/ e lia-adventure-jogo.html. Crédito a Allyson Santos Lima (allyxzs) · © TOTTENHAMSTUDIOS.

## Achados por prioridade

| Prioridade | Evidência | Correção proposta e critério de teste |
|---|---|---|
| **Crítico · C1** | src/save.js aceita um JSON com etapa flowers, contador 1 e índices 0, 1 e 2 já colhidos. Depois de carregar, a vila pede duas flores que já desapareceram. O caso exige um arquivo inconsistente. Não ocorreu na rota normal. | Conferir etapa, contagem e índices antes de substituir o slot. Recusar dados incompatíveis ou restaurar o estado coerente. Testar flores, runas, tochas, cristais e portas com arquivos 2.0 e cópia anterior. |
| **Importante · I1** | Após os selos dos Jardins, goal() e waypoint() indicam o Solar da Rainha. Após a escolha de Nerion, indicam o Empório das Ilhas. A última saída da lista passou a ser a de um interior. | Declarar a saída de campanha e usá-la no texto e na bússola. Verificar Biblioteca e Costa mesmo após reordenar os interiores. |
| **Importante · I2** | data/enemies.js favorece Lia em 40 das 52 fichas e Lari em 12. Vaelthar também muda de afinidade em combate. Javali, raposa e aranhas usam o bote e recuo de voo. O corvo consta em duas listas e recebe a primeira classificação. | Rever por espécie, medir a utilidade da troca, registrar o comportamento no bestiário e testar as três dificuldades. |
| **Importante · I3** | Em src/render.js, uma pessoa com face recebe uma única imagem folk. O deslocamento vertical simula passos. As 36 entradas beasts alternam com lunges. Nas oito extra, a substituição do nome não muda a imagem. A rotação na derrota é compartilhada. | Criar quadros de passada com apoio alternado, antecipação, impacto, dano e queda. Conferir as âncoras junto a obstáculos e verificar quadros distintos por estado. Preservar as folhas próprias das criaturas antigas. |
| **Importante · I4** | O mapa e o diário fixam 32 regiões. Os dez interiores oferecem serviços ou conversa, sem a mesma cobertura de ecos. Os 34 pedidos têm condição única e a verificação atual cumpre os requisitos antes de aceitá-los. | Registrar progresso real por local, testar também a ordem inversa, reentrada e gravação a meio da tarefa. Separar as metas de exploração e história. |
| **Importante · I5** | Duas trilhas e uma ambiência em src/audio.js. O caráter musical depende de uma comparação com temple. Não há suporte a controle, opção independente de redução de flashes, instalação ou cache offline. | Testar desconexão do controle, menus, perda de foco, teclado e dois toques. Ensaiar uma abertura offline completa e a atualização do cache sem perder saves. |
| **Importante · I6** | O fluxo de CI executa a validação estrutural. Não executa a suíte de navegador. Em src/loader.js, o início depende do carregamento conjunto das folhas. | Medir tempo até jogar, memória e travamentos em combate. Ampliar os testes para cenas, bifurcações, controles e Novo Jogo+ até o fim. |
| **Polimento · P1** | Lia utiliza o último lado para atacar verticalmente. Algumas corridas alternam apenas a cadência. As rotinas de moradores são predominantemente horizontais e os interiores compartilham decoração. | Dar legibilidade à direção de ataque, gestos por profissão e pistas visuais próprias para cada serviço. |
| **Polimento · P2** | A escolha de Nerion muda a recompensa e uma fala. Há seis rascunhos antigos com condições que precisam de revisão, incluindo Yume e Tatsuya no grupo da fogueira. | Separar cenas propostas para decisão do autor. Conferir desfechos e mudanças no cenário. Não introduzir as falas automaticamente. |
| **Polimento · P3** | Ferramentas históricas de recorte apontam para caminhos locais específicos. | Usar caminhos relativos ou parâmetros nas novas ferramentas e registrar proveniência e licença de cada folha. |

## Como reproduzir

Em um ambiente com Python, Node.js, Playwright e Chromium, execute na raiz da branch. A variável CHROMIUM pode apontar para o executável instalado.

```bash
python3 tests/validate.py
python3 tests/browser.py
python3 tests/audit30.py
```

O último comando usa um perfil isolado e relata os casos de C1 e I1. A opção `--verify` exige que ambos estejam resolvidos e é esperada uma falha na base 2.0. Os cenários dirigidos preparam estados específicos. Não importe arquivos de teste nos slots de uma partida pessoal.

## Resultados de 25 de dezembro

| Verificação | Resultado observado |
|---|---|
| Estrutura | 42 ambientes, 68 atores, 34 pedidos, 77 itens, 806 imagens de origem. Validação aprovada. |
| Campanha | Chromium 158.0.8127.0 em Linux. A rota automatizada atravessou 32 territórios, venceu 15 encontros principais e intermediários, chegou aos créditos e voltou ao Palácio no nível 16. |
| Pós-jogo | 32 ecos, 34 pedidos entregues, 17 adversários especiais derrotados no total. Os quatro circuitos foram vencidos. O ensaio acessa cada ambiente diretamente para testar os encontros locais. |
| Progresso e controles | Recarga em outro processo, cópia anterior, exportação, importação em outro slot, foco, toque simultâneo, cancelamento e cinco dimensões passaram na suíte existente. C1 foi detectado pela sonda adicional. |
| Fluidez | Na vila, em 180 intervalos de animação por resolução, 60,0 FPS em 1200 × 785 e 390 × 844. Percentil 95 de 16,7 ms e 16,8 ms respectivamente. |
| Carregamento | Em HTTP local, 12.291.835 bytes de recursos medidos na abertura. 1.114 imagens em IMG equivalem a 110.144.328 bytes se todas forem representadas em RGBA de 8 bits. É uma estimativa por dimensões, não uma medição da memória do dispositivo. |

A campanha acelerada consumiu 769,76 segundos de tempo interno em 19.245 passos, encurtando diálogos e usando busca de caminho. Esse valor não estima o tempo humano. Faltam aparelhos físicos, controles reais, outros navegadores, sessões prolongadas, avaliação do áudio, todas as ordens possíveis de missão e a travessia integral de Novo Jogo+. A conclusão de 100% continua sem certificação.

## Plano para aprovação

1. **Estabilidade**. Corrigir C1 e I1, testar arquivos 2.0, entrada e retorno das áreas, ações fora de ordem e repetição de prêmios. Registrar os estados anteriores às correções para comparação.
2. **Combate**. Dar ao javali uma corrida terrestre com freada e às aranhas emboscadas. Equilibrar afinidades. Testar um golpe em que a coruja marca alvos e Mel rompe a guarda. Oferecer História, Normal e Desafio, mantendo Normal como padrão de saves antigos.
3. **História**. Submeter [as propostas de texto](ROTEIRO-3.0.md) antes de integrá-las. Conferir cenas puláveis, consequências e finais.
4. **Mundo**. Revisar os 42 ambientes com uma lista de visita, descoberta, interação e retorno. Criar pesca, botica e acervo. Só então abrir os dois territórios propostos. Verificar o percentual de conclusão por região e a viagem rápida.
5. **Arte, som e controles**. Animar primeiro moradores, criaturas e chefes, depois as protagonistas. Comparar sequências reais no navegador, revisar interface, áudio, controle, flashes, escala e toque em retrato e paisagem.
6. **Lançamento**. Validar instalação e retomada offline, documentar origem das artes e músicas, atualizar catálogo e créditos. Repetir rotas, comparar medidas e publicar na main somente com autorização.

O próximo passo após a aprovação do plano é a Fase 1. Cada fase terá registro de alterações, reprodução, resultados, riscos e próximo passo.
