# Arte e ambiente em Seis caminhos

Na praça, os piscos bicam o chão ao lado do poço. Uma lebre mexe as orelhas no gramado vizinho. A aproximação do grupo desloca esses animais e dobra a folhagem próxima, mantendo as raízes no lugar. O vento também move folhas soltas e as sombras das nuvens. A rajada da ponte acelera a deriva das folhas.

## Onde observar

| Trilha do ateliê | Quadros | Ritmo | Onde aparece |
| --- | ---: | ---: | --- |
| Pisco da praça | 16 | 6 fps | 30 pontos, incluindo a vila, a ponte e o porto |
| Lebre de Elarien | 12 | 5 fps | 13 pontos, incluindo os campos, a floresta e as montanhas |
| Carpa de âmbar | 8 | 7 fps | Cardumes em trechos de água, inclusive no lago e no vale |
| Velas votivas | 10 | 7 fps | 30 pontos, incluindo o templo, a biblioteca e o palácio |
| Cogumelos de opala | 12 | 5 fps | 26 pontos, incluindo minas, galerias e áreas mágicas |
| Campânulas | 12 | 5 fps | 28 pontos, incluindo os jardins e as margens do lago |

Os 127 pontos estão em `habitats` em [landscape305.js](../../src/landscape305.js). A fila de profundidade usa os pés como referência. Os cardumes usam os retângulos da água e seu próprio plano sob os objetos. Na Rota do Rio Prateado aparecem depois da recuperação do farol. Toda a fauna é decorativa. Os desenhos não criam entidades de combate, recompensas ou dados persistentes.

Nas dez salas, as cortinas usam o tecido e o bordado do tapete local. Os quarenta vitrais projetam a luz da oficina, da corte ou da casa conforme o período do dia. Os feixes, a projeção e a sombra das nuvens entram antes dos atores, preservando rostos e textos.

## Desempenho e acessibilidade

As seis folhas são compostas na primeira utilização. O jogo e o [ateliê](../../tools/preview.html) compartilham os mesmos 70 quadros. A sombra de nuvem reutiliza uma máscara de 160 × 70. O modo equilibrado comporta duas carpas por cardume e o máximo, três. O modo econômico dispensa os peixes, as novas projeções de luz e a animação das novas miniaturas. Com movimento reduzido, as miniaturas ficam em pose fixa, os peixes e as folhas soltas saem de cena e a sombra da nuvem fica parada. Desativar partículas também oculta as folhas soltas.

## Verificação

A revisão no Chromium 158 em modo sem interface comparou capturas das 44 áreas da 3.0.7 e da candidata em uma janela de 1366 × 768. O relógio foi fixado em 94 segundos de partida e 15 segundos de animação. Os pontos de captura especiais da vila e do lago estão em [capture305.py](../../tests/capture305.py).

| Verificação | Resultado |
| --- | --- |
| [ambiente308.py](../../tests/ambiente308.py) | 34 áreas com camada nova visível na entrada de teste, 10 salas, 70 quadros novos, perfis de qualidade e integridade da geometria durante o desenho |
| [studio305.py](../../tests/studio305.py) | Todas as trilhas testadas variaram, sem quadros vazios nem pixels na borda do quadro de inspeção |
| [weather.py](../../tests/weather.py) | Ciclo de luz, vento, chuva, interiores, recuperação do farol e perfis aprovados |

Para reproduzir, execute estes comandos na raiz com Playwright e Chromium instalados. Defina a variável de ambiente `CHROMIUM` caso use um executável local. O diretório de capturas deve estar vazio.

```sh
python tests/ambiente308.py
python tests/studio305.py
python tests/weather.py
python tests/capture305.py ../capturas-308
```

A comparação visual cobre uma vista por área. O teste de geometria compara obstáculos, águas, saídas e posições iniciais antes e depois do desenho, ignorando apenas o cache visual das margens. A verificação não mede a taxa de quadros em dispositivos físicos nem percorre cada combinação de câmera, clima e horário.
