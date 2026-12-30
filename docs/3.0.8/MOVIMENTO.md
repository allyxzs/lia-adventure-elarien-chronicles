# Movimento do grupo em 3.0.8

## Desenho e direção

A folha original `grupo.webp` conserva 16 células de 96 × 112. As quatro vistas de cada viajante fornecem rosto, cabelo, roupa e calçado. O corpo em perfil combina as camadas do desenho com articulações em coordenadas inteiras para ombro, cotovelo, quadril, joelho e sola. A frente e as costas aproveitam mais do recorte original, com movimento de tronco, barra da roupa e apoio alternado. A esquerda espelha o perfil. Os efeitos das armas podem ultrapassar a célula.

| Viajante | Deslocamento por ciclo de dois passos | Respiração | Leitura em movimento |
| --- | ---: | ---: | --- |
| Luccas | 112 px | 2,4 s | Passada longa, peso à frente e ponta da lança azul na estocada |
| Dani | 100 px | 3,1 s | Menor oscilação do tronco, cauda do vestido e flores em pulso radial |
| Alice | 98 px | 2,1 s | Impulso alto, cabelo solto e recuo da corda antes de soltar as flechas |
| Julia | 104 px | 2,7 s | Capa que acompanha a passada, leque de folhas e brotos na técnica |

Lia e Lari mantêm suas folhas direcionais. Em perfil, as mechas atrás dos ombros acompanham a passada com pequeno atraso. A cabeça de Lia continua usando o apoio da coruja registrado por quadro. A espada de Lia recebe uma transferência de peso maior e a mão de Lari recolhe mais cedo. A companheira percorre os desenhos de caminhada pelo próprio deslocamento e reinicia o ciclo ao ser reposicionada.

## Relógios e integração

`travelers308.draw(g, id, action, dir, phase, x, y, options)` usa um contexto 2D de canvas, a fase normalizada entre 0 e 1 e o centro dos pés. Após o carregamento de `IMG`, aceita uma cena sem partida iniciada. O retorno é falso para personagem ou célula frontal ausente. A falta de uma vista alternativa usa a frente ou o perfil disponível. A chamada restaura a transformação e a transparência do contexto.

As entradas de `timings` são pesos em centésimos. Cada ação soma 100. São momentos de uma composição em execução e podem compartilhar uma pose de apoio entre fases. Não há folhas novas de centenas de imagens.

| Ação | Momentos |
| --- | ---: |
| idle, talk, dodge | 7 |
| walk | 8 |
| run, attack | 10 |
| skill | 12 |
| charge, hurt, interact, victory, defend | 6 |
| fall | 9 |
| rest | 4 |

Em partida, `tickHeroMotion` usa a distância real para manter o apoio durante aceleração, mudança de rumo e passagem de caminhada para corrida. Uma parede interrompe os passos. A direção do golpe fica registrada no início da ação. A preparação termina em 40% da sequência visual, quando a idade do golpe alcança `impact`. Os 60% restantes cobrem a extensão e o retorno. Somente o combate decide dano, cura, projéteis, gasto de energia e interrupções.

A opção `motion: false` mantém o repouso estático, reduz deslocamentos secundários e mostra a pose final da queda. `particles: false` reduz os ornamentos e conserva a leitura da técnica. O modo econômico também dispensa a oscilação adicional das mechas de Lia e Lari. As coordenadas de desenho não alteram colisões nem o arquivo salvo.

## Verificação reproduzível

A partir da raiz, com Playwright para Python e Chromium disponíveis, execute os três comandos abaixo. A variável de ambiente `CHROMIUM` aceita o caminho de um navegador instalado.

```sh
python tests/travelers308.py
python tests/motion.py
python tests/album307.py
```

O primeiro ensaio desenha as ações nas quatro direções antes de iniciar a partida, verifica limites, variação, durações e restauração do canvas. Em seguida verifica os apoios e 144 golpes em passos de simulação de 30, 60 e 144 Hz. Esses valores são frequências de simulação e não constituem medição de desempenho gráfico. Os outros ensaios cobrem os eventos das heroínas, a coruja, o grupo, efeitos de combate, foto, migração e retomada.
