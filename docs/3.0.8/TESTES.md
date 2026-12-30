# Testes e regressões da 3.0.8

A execução final de 30/12/2026 concluiu 35 etapas locais com código de saída zero, incluindo geração do portátil. Usamos Python 3.12, Playwright, Node.js e cópias descartáveis da campanha. As imagens e os GIFs são capturas da execução com estados preparados por script.

## Cobertura

| Área | Resultado |
|---|---|
| Conteúdo | 44 ambientes, 70 moradores, 34 pedidos, 87 itens, 806 imagens de origem na validação do jogo e 883 chaves de texto resolvidas. |
| Campanha | Rota automatizada até os créditos, Novo Jogo+, dois epílogos, derrota, retorno e pedidos fora de ordem. A expedição recarregou com todos os marcadores completos, inclusive 51 baús e 18 guardiões. |
| Movimento | 1.672 chamadas de desenho e 144 ataques simulados em passos de 30, 60 e 144 Hz. Direção, contato, recuperação e ações da coruja e de Mel verificados. |
| Ateliê | 3.273 sequências e 14.189 posições renderizadas. Nenhuma imagem vazia, nenhuma sequência inteira estática e nenhum contato com a borda da superfície de teste. Nas folhas da 3.0.5, 2.408 células sem tinta na borda. |
| Mundo | 16 rotinas, 53 espécies, 38 fases de guardiões, 34 regiões, dez salas e 70 quadros de ambiente novos. Verificação das 90 conexões e passagem nas duas direções pelas dez portas. |
| Abertura | Chromium 158, Firefox 153 e WebKit 26.5 passaram nos onze planos, nas pausas, no avanço, no retorno ao menu e na repetição. Testados 320 × 568, 568 × 320, 390 × 844, 844 × 390 e 1366 × 768. Reprodução completa sem avanço em Chromium e Firefox. |
| Interface | Teclado, mouse, toque simultâneo, controle emulado, mochila, busca, ajustes, mapa, modo foto, exportação PNG e seis trocas de líder. |
| Saves | Campanhas aceleradas de 2.0, 3.0, 3.0.1, 3.0.2, 3.0.4, 3.0.5, 3.0.6 e 3.0.7 retomadas e regravadas sem rede. A 3.0.3 foi uma edição local sem revisão própria disponível para este teste. |
| Distribuição | Atualização do cache, áudio parcial, 44 ambientes offline e recarga do templo. O HTML independente de 106.901.399 bytes passou pelo teste do portátil e pelo teste dos onze planos sem rede. |

## Desempenho observado

| Tela e cena | Perfil | Chromium, FPS | Firefox, FPS |
|---|---|---:|---:|
| 1920 × 1080, vila | Equilibrado | 56,3 | 57,4 |
| 1366 × 768, floresta | Máximo | 59,0 | 60,0 |
| 768 × 1024, lago | Equilibrado | 59,0 | 59,3 |
| 390 × 844, vila | Economia | 57,1 | 59,3 |
| 844 × 390, porto | Máximo | 59,7 | 60,0 |

O botão inicial ficou pronto em 437 ms no Chromium e 1.070 ms no Firefox com servidor local. Após 132 passagens aceleradas pelo mapa no Chromium, a partida seguia ativa sem falhas de recursos. O heap JavaScript registrado passou de 8,36 para 9,50 MB. A amostra não determina o consumo total de memória.

| Perfil móvel emulado | Motor | FPS mínimo | Mediana | Máximo |
|---|---|---:|---:|---:|
| Pixel 5 | Chromium | 20 | 60 | 60 |
| iPhone 13 | WebKit | 8 | 31 | 46 |
| iPad de 7ª geração | WebKit | 10 | 31,5 | 39 |

Os três perfis aceitaram o áudio após toque e passaram pela rotação, oito botões, cache, mudo e exportação e importação. O teste móvel mede janelas curtas de sete intervalos de quadro nos 44 ambientes sem rede. As quedas no WebKit emulado merecem acompanhamento em aparelhos físicos. As medições são locais e não garantem 60 FPS. Não houve execução em dispositivos físicos, no aplicativo Safari, no Google Chrome de marca ou instalação pelo sistema operacional. A campanha acelerada não equivale a uma partida humana integral.

## Problemas encontrados e verificação

- Na referência 3.0.7, uma rodada de interface no Firefox registrou uma navegação interrompida. A repetição da referência e a candidata passaram.
- Avançar em pausa parava no quadro de escurecimento. Agora o avanço entra num ponto visível e o teste exige variedade de pixels na tela.
- Na formação coletiva, a fileira posterior precisava de apoio no terreno. Foi acrescentado um patamar de pedra. A gravação mostra a chegada e a mudança de postura.
- A automação de retomada offline tentava alcançar o menu antes de a nova abertura terminar. O teste agora usa Esc, depois abre o arquivo e confirma posição, áudio e renderização. O teste de passagens continua aguardando o filme inteiro.

## Reproduzir

Use um clone com histórico completo para recuperar as revisões antigas. Instale Playwright com Chromium, Firefox e WebKit. Execute os comandos na raiz, com um caminho de saída novo para o portátil.

```bash
set -e
export CHECK_FIREFOX=1
for nome in integrity validate battle expedition reforged browser offline flow garden motion weather interface303 album307 passages306 atlas305 live305 ambiente308 habitantes308 travelers308 studio305 mobile307 performance303
do
  python "tests/$nome.py"
done
python tests/audit30.py --verify
CHECK_WEBKIT=1 python tests/cinema308.py
python tests/upgrade.py
for origem in 302 304 305 306 307
do
  python tests/upgrade.py "--from$origem"
done
node tools/portable.cjs ../Lia-Adventure-3.0.8.html
python tests/portable303.py ../Lia-Adventure-3.0.8.html
CHECK_FIREFOX= python tests/cinema308.py --portable ../Lia-Adventure-3.0.8.html
python tests/visual303.py
python tests/visual304.py
```

Os dois últimos testes gravam capturas. Para atualizar a galeria desta edição, use também `python tests/cinema308.py --record` apenas no Chromium, `python tests/studio305.py --record` e `python tests/reels308.py` com FFmpeg instalado.
