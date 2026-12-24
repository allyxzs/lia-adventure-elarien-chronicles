# Validação da candidata 2.0 • 24 de dezembro de 2026

A rota automatizada chegou ao epílogo e voltou a explorar o mundo. A candidata ainda tem requisitos em aberto. O tempo de uma partida humana, o acabamento das animações e a experiência em celulares físicos exigem validação adicional.

## Como reproduzir

Execute na raiz com Python 3 e Node.js disponíveis. O primeiro comando é o teste do fluxo de integração contínua. A segunda suíte abre um servidor HTTP local em porta dinâmica e usa um perfil temporário do navegador.

```bash
python3 tests/validate.py
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/browser.py
```

Se já tiver Chromium instalado, é possível definir CHROMIUM com o caminho do executável. Para reproduzir os números abaixo, a execução usou Chromium 158.0.8127.0 em Linux, sem janela.

## Registro das doze fases

A tabela relaciona cada fase às verificações da revisão integrada. Não há doze execuções independentes arquivadas.

| Fase | Trabalho e problemas corrigidos | Evidência e cobertura |
|---|---|---|
| 1. Auditoria | Comparação dos anexos com a base 993c40c, inventário do código e das imagens, revisão do fluxo interrompido em Auralis. | [Diagnóstico](AUDITORIA.md). Diferença vazia em sprites/ nos 73 arquivos. |
| 2. Arquitetura | O HTML deixou de conter a simulação inteira. Dados, física, desenho, entrada e regras separados por responsabilidade. | Verificação de sintaxe pelo Node, referências no HTML e abertura em Chromium. |
| 3. Saves | A morte apagava a sessão. A gravação em slots passou a incluir cópia anterior, validação e retomada. | Recarga, novo processo com mesmo perfil, cópia de segurança, importação em outro slot, dados inválidos e retomada após derrota. |
| 4. Arte | Folhas e atlas reduzem a quantidade de transferências. A galeria usa carregamento sob demanda. | Referências e limites dos retângulos conferidos. Revisão visual das capturas em tela larga e retrato. |
| 5. Animação | Ações de Lari e Mel e folhas de criaturas substituem desenhos provisórios na rota normal. | Verificação das folhas, quadros em quatro direções de Lari e Mel e resolução de arte por criatura. |
| 6. Mapas antigos | Corrigidos o cristal atrás da própria barreira no Observatório, a saída no terreno alagado do Vale e um baú cercado no Caminho do Templo. | Busca de caminhos com colisão e caminhada da vila até Auralis, incluindo os três faróis. |
| 7. Novos mapas | O portão abre o Subsolo e a passagem às Ruínas. Pontos de chegada e obstáculos revistos. | Navegação e renderização de 42 ambientes. A rota de campanha visita os 32 principais. |
| 8. História | Flores coletadas antes da conversa, entrega da Semente e encerramento provisório tratados. | Regressões de estado, encontro com Lari, ativação do portão, escolha em Lunamar, epílogo e retorno ao Palácio. |
| 9. Combate | Tiros bloqueados por portas, limpeza de projéteis na transição, proteção de arena e de recompensas. | Tiro contra obstáculo, dano fora de arena, esquiva, troca de heroína e 15 encontros vencidos. |
| 10. Progressão | Entregas e baús passam a ter registro de uso. Equipamentos, habilidades e economia ligados ao estado. | Baú repetido, pedido entregue de novo, compra e revenda, talento e equipamento salvos. |
| 11. Entrada e desempenho | Perder foco limpou teclas, menus bloqueiam ações do mundo e o dedo de ataque pode ser solto mantendo o direcional. | Eventos de foco e teclado, dois contatos por CDP, cancelamento, pausa e limites de tela em cinco tamanhos. |
| 12. Revisão | Verificações de dados, caminhada, persistência e interação repetidas após correções. | Suítes locais aprovadas. [Vila](vila.png), [Campos](campos.png), [floresta em movimento](floresta.gif), [Templo](templo.png), [Leviatã](leviata.png) e [retrato](retrato.png). |

## Resultados e método

- **Estrutura**. tests/data.cjs conferiu 42 ambientes, 68 registros de atores, incluindo aliados e o filhote, 34 pedidos e 77 itens. Há 35 tipos comuns, nove chefes da campanha, seis minibosses e dois adversários do pós-jogo. O [catálogo](CATALOGO.md) separa interiores de territórios principais.
- **Navegação**. A inspeção isolada de cada ambiente abre as barreiras para verificar a geometria e o acesso aos alvos. Outros testes preparam estados específicos para tentar ações inválidas. Essas verificações isoladas não medem a progressão da campanha.
- **Campanha**. Em uma nova partida, walkAll em tests/walk.js calcula rotas, move as protagonistas e aciona as funções de jogo. O navegador avança o motor com passos de 40 ms, abrevia falas e desenha apenas parte dos quadros. A rotina percorreu 37 transições, voltou ao Palácio no nível 16, confirmou a vitória salva e conferiu que os guardiões derrotados não reapareceram. O percurso incluiu o Bosque, a Caverna e a Ilha. A simulação é acelerada e usa as ações internas do motor. Uma partida inteira com entradas físicas continua pendente.
- **Duração**. Foram 19.200 passos, cerca de 12 min 48 s de tempo interno em uma rota otimizada. A medida exclui leitura, procura de soluções e a maior parte das atividades opcionais. A escala observada é curta em relação às metas de 6–10 horas e 12–18 horas. Não há evidência para anunciar essas durações.
- **Pós-jogo**. Depois da rota principal, a função revisit usa enterArea diretamente para isolar cada ambiente. A partir da entrada, caminha pelos cenários, aciona as técnicas e interage com os alvos. Recuperou os 32 ecos, venceu a Fênix e o Cervo, concluiu os 34 pedidos e tentou entregá-los novamente para verificar a proteção de recompensas. Os requisitos foram satisfeitos antes de aceitar os pedidos nessa sequência. Nos quatro circuitos, venceu as doze ondas e verificou os prêmios e o isolamento do bestiário. A suíte também verifica o bloqueio de gravação durante o desafio e o começo de outro ciclo com o nível preservado.
- **Correções na rodada ampliada**. A cura chamava uma função da antiga mochila após consumir a poção. O jogo agora grava a cura e a quantidade restante. Foram acrescentados testes específicos para o atalho e o consumo na mochila. Os ecos dos treze novos territórios passaram a ocupar posições diferentes conforme a planta. A primeira estratégia de arena perdeu uma das repetições em Noctel sem equipamento. O teste passou a vestir os itens ganhos nos pedidos antes dos circuitos.
- **Tela e controles**. Emulação de toque em 360×640, 390×844, 844×390, 667×375 e 768×1024. O teste mede a posição do palco, do direcional, da corrida e da pausa. O gesto simultâneo foi exercitado em 390×844.

| Amostra na Vila do Pôr do Sol | Intervalos de requestAnimationFrame | FPS médio | Percentil 95 do intervalo |
|---|---:|---:|---:|
| 1200 × 785 | 180 | 60,0 | 16,7 ms |
| 390 × 844, toque emulado | 180 | 60,0 | 16,7 ms |

Uma segunda execução repetiu a travessia em 19.292 passos (12 min 52 s de tempo interno) e mediu 60,0 FPS nas duas resoluções, com percentil 95 de 16,8 ms. Cada amostra durou aproximadamente três segundos com a personagem parada. A medição indica cadência do navegador nesse ambiente. Batalhas prolongadas, consumo de memória, bateria, redes lentas e aparelhos de entrada precisam de ensaios próprios.

## Critérios que permanecem abertos

- **Arte e movimento**. Há espelhamento, variação de cadência, deslocamentos e poses compartilhadas. Faltam ciclos independentes para todas as ações nas quatro ou oito direções solicitadas, inclusive corrida, descanso e ações especiais. Ainda é preciso revisar as expressões em todas as cenas, transições de terreno, decoração de interiores e animações ambientais.
- **Variedade**. Alguns interiores compartilham mobília e alguns enigmas reutilizam a lógica de selos. Moradores têm rotinas simples. A agenda por profissão e horário, a diversidade dos pedidos e a identidade visual de cada encontro merecem outra rodada de criação. O mapa regional é esquemático.
- **Qualidade e balanceamento**. Faltam partidas humanas cronometradas, avaliação do ritmo dos seis atos, das duas escolhas e da economia, verificação dos 34 pedidos em outras ordens e uma segunda campanha em Novo Jogo+.
- **Compatibilidade**. Faltam aparelhos físicos Android e iOS, outros motores de navegador, avaliação auditiva em alto-falantes e fones e medição longa de desempenho. Os atlas essenciais ainda carregam juntos e os scripts compartilham o escopo da página. Saves antigos já perdidos em memória não são recuperáveis.
- **Regressão**. Os testes verificam cenários selecionados. Não há cobertura automatizada de cada quadro de cada personagem, de toda combinação de equipamentos, de cada sequência de missão ou de cada defeito visual. A aprovação local não certifica ausência de erros críticos.
