# Entre Sóis e Luas · 3.1.0

[Iniciar o jogo](https://allyxzs.github.io/lia-adventure-elarien-chronicles/) · [Galeria](../../README.md#entre-sóis-e-luas) · [Histórico](../../CHANGELOG.md)

## Da 3.0.9 à 3.1.0

A revisão partiu da [Maré de Brasas](https://github.com/allyxzs/lia-adventure-elarien-chronicles/commit/ef898cdffc7eb915198eedcb7fe6374a5289b444). A 3.0.9 já contava o tempo de jogo e oferecia uma troca de roupa para Julia. Lia e Lari tinham parceiros ligados aos enigmas. O teste de referência verificou as duas aparências de Julia, os poderes de fogo e os dez marcos de viagem.

Mantivemos os oito minutos do ciclo para preservar o tempo das partidas. A tarde ganhou um período próprio. O novo relógio desenha o céu em miniatura, com nuvens, sol, lua e estrelas. As sombras acompanham a passagem do dia e a luz dos lampiões e de doze janelas da vila cresce com a chegada da noite. A hora avança com a simulação e para na pausa.

| [Amanhecer](luz-9.jpg) | [Manhã](luz-87.jpg) | [Tarde](luz-186.jpg) | [Anoitecer](luz-264.jpg) | [Noite](luz-378.jpg) |
|---|---|---|---|---|
| ![Primeira luz](luz-9.jpg) | ![Céu claro](luz-87.jpg) | ![Sol da tarde](luz-186.jpg) | ![Luz dourada](luz-264.jpg) | ![Janelas iluminadas](luz-378.jpg) |
| 05h–06h59 | 07h–11h59 | 12h–16h59 | 17h–20h29 | 20h30–04h59 |

## Da abertura à exploração

[![Capa com o elenco jogável](menu.jpg)](../../assets/v310/capa.webp)

A nova ilustração reúne o grupo. A abertura tem 14 planos em cerca de 53 segundos. A [vigília](vigilia.gif), a [janela de Lia](home.jpg) e o [porto](sails.jpg) antecedem o [encontro na ponte](encontro.gif). A opção **Rever abertura** recupera a sequência no menu.

| [Menu vertical](interface/inicio-retrato.jpg) | [Menu horizontal](interface/inicio-paisagem.jpg) | [Em campo](interface/retrato.jpg) |
|---|---|---|
| ![Capa vertical](interface/inicio-retrato.jpg) | ![Capa horizontal](interface/inicio-paisagem.jpg) | ![Interface de toque](interface/retrato.jpg) |

Cada personagem tem uma nova variação de roupa. O desenho usa a silhueta e a posição dos pés dos movimentos originais, com paletas e detalhes próprios. A escolha fica no arquivo de partida. Julia conserva os dois trajes anteriores.

![Seis duplas no ateliê](trajes.png)

Após falar com Lari nos Campos, abra o [grupo](equipe.jpg) para trocar de líder. Os novos parceiros se movem e reagem ao ataque. Em **Pausa → Pedir pista**, Bruma indica baús, Amora procura flores, Flecha mostra uma saída livre e Fagulha aponta uma fogueira. A pista dura nove segundos. Os parceiros não causam dano extra nem recolhem itens pelo jogador.

## Sprites e transparência

O [carregador](../../src/loader.js) remove, ao preparar cada recorte afetado, a película com opacidade de 1 a 23 em 255. A folha de ícones antiga tem espaçamento desigual. O corte agora segue as divisões reais e deixa uma margem transparente. As texturas de chão, os brilhos e as sombras intencionais ficam fora desse filtro.

| Verificação | Resultado |
|---|---|
| Transparência no navegador | 248 recortes de oito famílias sem a película, incluindo 64 ícones com borda transparente |
| Bordas das folhas de animação | 2.408 células sem tinta na borda |
| Ateliê | 3.273 sequências e 14.189 quadros renderizados, sem sequência estática ou recorte na borda nos testes |
| Campanha automatizada | 100% da expedição após recarregar, incluindo 44 locais e 51 baús |
| Atualização a partir da 3.0.9 | Partida recuperada e salva novamente sem conexão |
| Chromium, Firefox e WebKit | Cinco períodos, pausa, retorno ao amanhecer, abertura, trajes, carinho, pistas e troca de líder |
| HTML independente | 44 ambientes sem rede e verificações do prólogo, dos trajes e dos parceiros |

A inspeção automática mede opacidade, bordas e movimento. Ela não identifica todo possível defeito artístico dentro de uma silhueta. As verificações móveis usaram perfis emulados de Pixel 5, iPhone 13 e iPad de 7ª geração. O desempenho em aparelhos físicos pode variar.

## Como reproduzir

Use Node.js, Python 3.12 ou posterior e um clone com o histórico completo para o teste de migração. Para executar o jogo localmente, rode `python3 -m http.server 8000` na raiz e abra [localhost](http://127.0.0.1:8000/).

```sh
python3 -m pip install playwright Pillow
python3 -m playwright install chromium firefox webkit
node tools/offline.cjs --check
python3 tests/validate.py
python3 tests/browser.py
python3 tests/atlas305.py
python3 tests/studio305.py
CHECK_FIREFOX=1 CHECK_WEBKIT=1 python3 tests/sol310.py
CHECK_FIREFOX=1 CHECK_WEBKIT=1 python3 tests/cinema308.py
python3 tests/upgrade.py --from309
python3 tests/mobile307.py
node tools/portable.cjs
python3 tests/portable303.py Lia-Adventure-3.1.0.html
python3 tests/sol310.py --portable Lia-Adventure-3.1.0.html
```

Os [GIFs](../../tests/reels308.py) vêm do jogo em execução. O [ciclo acelerado](ciclo.gif) reúne 80 quadros em cinco segundos, com o relógio da interface sobreposto à cena. Para atualizar as capturas, execute os testes de abertura e de luz com `--record` apenas no Chromium.
