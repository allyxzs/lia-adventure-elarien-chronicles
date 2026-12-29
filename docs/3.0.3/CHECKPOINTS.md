# Registro da integração local

[Resultados, falhas e limites](RELATORIO.md) · [Referências](baseline/) · [Capturas da candidata](evolution/)

A cada etapa foram mantidos os mapas, as artes originais, os slots e o jogo legado. O quadro de alterações usa linhas adicionadas e removidas por arquivo. Um traço identifica conteúdo binário. O último registro administrativo acrescenta este documento e as medições brutas, sem modificar o jogo.

## A · fixa referência visual e barreiras de integridade da 3.0.2

Base verificada com as oito suítes históricas, doze capturas e registro independente de Git.

`06f2a6601075f71d74b11cf32e481d6bdd7a1abd`

| Arquivo | Adições | Remoções |
|---|---:|---:|
| `docs/3.0.3/MASTER-PLAN.md` | 22 | 0 |
| `docs/3.0.3/baseline/ajustes.jpg` | - | - |
| `docs/3.0.3/baseline/combate.jpg` | - | - |
| `docs/3.0.3/baseline/diario.jpg` | - | - |
| `docs/3.0.3/baseline/inicio.jpg` | - | - |
| `docs/3.0.3/baseline/jornada.jpg` | - | - |
| `docs/3.0.3/baseline/lago.jpg` | - | - |
| `docs/3.0.3/baseline/mapa.jpg` | - | - |
| `docs/3.0.3/baseline/mochila.jpg` | - | - |
| `docs/3.0.3/baseline/retrato.jpg` | - | - |
| `docs/3.0.3/baseline/talentos.jpg` | - | - |
| `docs/3.0.3/baseline/vila.jpg` | - | - |
| `docs/3.0.3/baseline/yume.jpg` | - | - |
| `tests/integrity.py` | 46 | 0 |
| `tests/reference302.json` | 1497 | 0 |
| `tests/visual303.py` | 46 | 0 |

## B · traz clima progressivo, sombras projetadas e áudio local aos biomas

Iluminação, clima e sombra. Passaram integrity, validate, weather e reforged em Chromium. Som adicional no Firefox inconclusivo.

`459036a00c266e0f8deb4e70569bd6a39f5df356`

| Arquivo | Adições | Remoções |
|---|---:|---:|
| `index.html` | 1 | 0 |
| `offline-list.js` | 2 | 1 |
| `src/audio.js` | 111 | 1 |
| `src/lighting.js` | 84 | 34 |
| `src/main.js` | 3 | 1 |
| `src/render.js` | 58 | 29 |
| `src/save.js` | 8 | 0 |
| `src/update.js` | 6 | 2 |
| `src/weather.js` | 291 | 0 |
| `tests/weather.py` | 82 | 0 |

## C · sincroniza passos, poses e companhia e orienta moradores durante falas

Passos e contato. Passaram motion, reforged e battle. A revisão visual posterior exigiu o ajuste de pouso registrado abaixo.

`b8f9e11cc44fdc55bbf02dc19f46cc02730df9dd`

| Arquivo | Adições | Remoções |
|---|---:|---:|
| `offline-list.js` | 1 | 1 |
| `src/animation.js` | 68 | 15 |
| `src/companions.js` | 93 | 19 |
| `src/heroes.js` | 139 | 3 |
| `src/render.js` | 17 | 11 |
| `src/update.js` | 1 | 0 |
| `tests/motion.py` | 123 | 0 |
| `tools/preview.html` | 2 | 2 |

## D · diversifica ataques e avisos e aprimora Corte, Prisma e investidas

Ações e chefes. Passaram flow, battle e expedition. A conversa com Sira ganhou proteção contra a apresentação da Fênix.

`834126ad2cfc4de18ab8e902e1390009a3bae310`

| Arquivo | Adições | Remoções |
|---|---:|---:|
| `data/items.js` | 2 | 2 |
| `index.html` | 1 | 0 |
| `offline-list.js` | 2 | 1 |
| `src/combat.js` | 36 | 7 |
| `src/encounters.js` | 74 | 17 |
| `src/flow.js` | 278 | 0 |
| `src/render.js` | 3 | 1 |
| `src/update.js` | 1 | 0 |
| `tests/flow.py` | 130 | 0 |

## E · cultiva Um jardim de bolso, momentos e carinho com Mel e a coruja

Jardim e vínculo. Passaram garden, motion, integrity e validate. A missão mantém o contador histórico separado.

`9b25a60ff51ad77bd492a558d419887ae076126a`

| Arquivo | Adições | Remoções |
|---|---:|---:|
| `index.html` | 3 | 1 |
| `offline-list.js` | 2 | 1 |
| `src/campaign.js` | 1 | 0 |
| `src/gamepad.js` | 3 | 1 |
| `src/input.js` | 3 | 0 |
| `src/interaction.js` | 3 | 1 |
| `src/main.js` | 2 | 0 |
| `src/moments.js` | 241 | 0 |
| `src/render.js` | 2 | 0 |
| `src/save.js` | 1 | 0 |
| `src/story.js` | 3 | 1 |
| `src/ui.js` | 6 | 1 |
| `src/update.js` | 3 | 7 |
| `src/world.js` | 5 | 0 |
| `tests/garden.py` | 61 | 0 |

## C/E · ancora a coruja na corrida e retira a sombra dupla das poses

Ajuste de ancoragem e sombra duplicada. Passaram motion e reforged. Conferência em captura.

`70d30698eb14f8ecb2448462d1e049b6ae1cb303`

| Arquivo | Adições | Remoções |
|---|---:|---:|
| `offline-list.js` | 1 | 1 |
| `src/animation.js` | 6 | 5 |
| `src/heroes.js` | 47 | 6 |

## F · exibe vida imediata, busca na mochila e perfis de efeitos acessíveis

Interface e preferências. Passaram interface303 em dois navegadores, garden e reforged. O controle físico ainda não foi avaliado.

`4ee9917f077b24a8408605459aea6ccfed95c6e2`

| Arquivo | Adições | Remoções |
|---|---:|---:|
| `data/items.js` | 1 | 0 |
| `index.html` | 7 | 4 |
| `manifest.webmanifest` | 1 | 1 |
| `offline-list.js` | 1 | 1 |
| `src/audio.js` | 1 | 0 |
| `src/game.css` | 55 | 0 |
| `src/hud.js` | 26 | 0 |
| `src/input.js` | 6 | 0 |
| `src/main.js` | 1 | 1 |
| `src/story.js` | 3 | 0 |
| `src/ui.js` | 44 | 4 |
| `tests/interface303.py` | 60 | 0 |
| `tools/portable.cjs` | 1 | 1 |

## G · restaura a leitura do Guardião com nove poses e transparência das colunas

Polimento do Guardião. Passaram flow e as suítes da base. Conferência das nove células, do portal e das colunas em gameplay.

`d2961c0befadf5111f8cde2ac77b9ebdb4654c98`

| Arquivo | Adições | Remoções |
|---|---:|---:|
| `assets/v3/ancient.webp` | - | - |
| `offline-list.js` | 2 | 1 |
| `src/lighting.js` | 1 | 1 |
| `src/loader.js` | 1 | 0 |
| `src/render.js` | 19 | 11 |
| `tests/flow.py` | 15 | 1 |

## G · confere atualização da 3.0.2, edição portátil e tempos de quadro

Integração. Passaram as duas matrizes de atualização, edição portátil e medições de quadros. Os limites de áudio e hardware constam do relatório.

`48990fb27fffecd976c9a7bb95ee92bee53f6605`

| Arquivo | Adições | Remoções |
|---|---:|---:|
| `tests/performance303.py` | 54 | 0 |
| `tests/portable303.py` | 31 | 0 |
| `tests/upgrade.py` | 8 | 3 |

## H · apresenta a edição local com comparativos, GIFs e medições

Capturas pareadas, GIFs, revisão da distribuição e guia. As verificações de conteúdo do ZIP e o SHA-256 são feitas após o fechamento do pacote.

`78baef61e851f76ab28284c1ec75d8f0afa42479`

| Arquivo | Adições | Remoções |
|---|---:|---:|
| `CHANGELOG.md` | 10 | 0 |
| `README.md` | 32 | 6 |
| `docs/3.0.3/DIRECAO-ARTISTICA.md` | 46 | 0 |
| `docs/3.0.3/RELATORIO.md` | 73 | 0 |
| `docs/3.0.3/boss.gif` | - | - |
| `docs/3.0.3/comparacao.jpg` | - | - |
| `docs/3.0.3/evolution/ajustes.jpg` | - | - |
| `docs/3.0.3/evolution/combate.jpg` | - | - |
| `docs/3.0.3/evolution/diario.jpg` | - | - |
| `docs/3.0.3/evolution/inicio.jpg` | - | - |
| `docs/3.0.3/evolution/jornada.jpg` | - | - |
| `docs/3.0.3/evolution/lago.jpg` | - | - |
| `docs/3.0.3/evolution/mapa.jpg` | - | - |
| `docs/3.0.3/evolution/mochila.jpg` | - | - |
| `docs/3.0.3/evolution/retrato.jpg` | - | - |
| `docs/3.0.3/evolution/talentos.jpg` | - | - |
| `docs/3.0.3/evolution/vila.jpg` | - | - |
| `docs/3.0.3/evolution/yume.jpg` | - | - |
| `docs/3.0.3/lago.gif` | - | - |
| `docs/3.0.3/lari.gif` | - | - |
| `docs/3.0.3/lia.gif` | - | - |
| `docs/3.0.3/semente.jpg` | - | - |
