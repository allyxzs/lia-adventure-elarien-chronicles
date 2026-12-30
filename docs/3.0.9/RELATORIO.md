# Maré de Brasas · 3.0.9

Base local da edição 3.0.8 em `d36e4d0`. Verificação realizada em 30 de dezembro de 2026. A distribuição inclui o código para hospedagem estática e o gerador do HTML portátil. Esta verificação cobre a cópia local.

## Julia

![Leque e coroa de fogo na Floresta Sussurrante](julia.gif)

A imagem enviada guiou a adaptação para a grade de 96 × 112. A nova folha em `assets/v309/julia.webp` reúne três vistas e 16 poses. O perfil esquerdo usa espelhamento. A reprodução combina poses com respiração, piscadas, recuo, inclinação e efeitos no instante de contato. A folha original de 3.0.7 mantém a trança e a capa e continua sendo usada por **Guardiã da Floresta**. A arte de Dani permanece na mesma folha, sem alterações.

[Ver os trajes](trajes.jpg) · [Ver a abertura](julia.jpg) · [Ver o descanso](luar.jpg)

O menu fica em **Grupo → Skins de Julia** após a conversa com Lari. A escolha acompanha o arquivo em `state.skins.julia`. Uma partida sem o campo ou com um valor desconhecido usa o padrão. A tela de arquivos consulta o traje de cada partida. A arena mantém sua regra de gravar somente ao sair.

| Ação | Queimadura | Efeito |
|---|---|---|
| Leque | 2 pulsos | Alvos à frente |
| Leque carregado | 4 pulsos | Maior alcance e potência |
| Coroa | 5 pulsos | Área, atordoamento de inimigos comuns e uma proteção por até 1,8 s |

Cada pulso ocorre após 0,48 s de simulação e recebe 11,5% da potência do golpe antes dos modificadores de dano. Reacender usa a maior potência e a maior contagem restante, sem reiniciar o pulso pendente. A queimadura conserva a autoria de Julia e sua afinidade Ouro mesmo após troca. Os pulsos não acumulam vínculo extra. O estado transitório pertence ao inimigo, termina ao trocar de área e não é gravado.

## Passagens e luz

Os 90 sentidos de viagem incluem 54 caminhos, 20 travessias de portas, 6 escadas existentes e 10 marcos novos. A navegação conserva os identificadores internos dos mapas e as condições de história. As antigas folhas dos portais estão no arquivo de arte da galeria. Os mapas não as desenham.

| Marco | Ligações |
|---|---|
| [Árvore florida](forest.webp) | Floresta e Caminho do Templo nos dois sentidos |
| [Entrada de pedra](temple.webp) | Templo e Cripta nos dois sentidos, Cripta para Floresta e Galerias para Cripta |
| [Veleiro](porto.webp) | Porto de Lunamar e Ilhas do Avesso nos dois sentidos |
| [Lírio de fogo](palacio.webp) | Palácio e Coração nos dois sentidos |

A baía do título usa reflexos, andorinhas e pétalas. O descanso usa outra paisagem sob a lua. A trilha de corrida depende dos apoios no chão, e as clareiras e borboletas usam o relógio do clima. Economia reduz os efeitos adicionais. O trabalho gráfico concentra-se em Julia, nos marcos e na ambientação. Os demais personagens conservam seus desenhos de base.

## Verificações locais

Chromium 158.0.8127.0 com Playwright. Execute na raiz do projeto com Python, Playwright e Chromium instalados. A variável opcional CHROMIUM aponta para o executável. Os testes de atualização entre versões requerem a cópia Git com histórico completo.

| Testes em tests/ | Resultado |
|---|---|
| validate.py, integrity.py, audit30.py --verify, reforged.py | Aprovados. Referências de 44 ambientes, 891 textos e 118 recursos offline. |
| brasas309.py, album307.py | Aprovados. Troca por toque, HUD, dois arquivos, recarga, preferência inválida, golpes, parede, pausa, troca de líder, abate único e acesso aos dez marcos. |
| travelers308.py, studio305.py, motion.py | Aprovados. 1.672 desenhos e 144 ataques em simulação a 30, 60 e 144 Hz. O ateliê amostrou 14.189 quadros. |
| cinema308.py, visual304.py, interface303.py, passages306.py | Aprovados. Abertura, controles, enquadramentos e ida e volta nas dez portas. |
| ambiente308.py, habitantes308.py, weather.py, battle.py, flow.py | Aprovados. Cenários, elenco, clima, impacto, visibilidade e preparações de 18 chefes. |
| browser.py, expedition.py | Aprovados em simulação acelerada, incluindo Novo Jogo+, os dois epílogos e retomada. |
| offline.py, upgrade.py --from308 | Aprovados. Atualização de cache e retomada offline de partidas 2.0, 3.0 e 3.0.8. |
| mobile307.py Pixel | Aprovado no perfil emulado. Rotação, áudio, oito botões, cache, exportação e importação. |
| portable303.py e brasas309.py com o HTML portátil | Aprovados sem rede. Os 44 ambientes renderizaram, e os testes de trajes e fogo passaram. |

Os recortes e GIFs são do jogo em execução. Os testes de cenas posicionam personagens e câmera para registrar os momentos escolhidos. Após a inspeção, a camada do céu foi retirada do fluxo dos botões, o veleiro foi aproximado da água e as duas colunas que cobriam a entrada da cripta foram retiradas com suas colisões. O teste de profundidade agora confere a entrada livre e o comportamento atrás das colunas restantes.

Na execução local de browser.py, a vila em 1200 × 785 registrou 58,1 FPS e o retrato em 390 × 844 registrou 60 FPS. No perfil Pixel 5, a amostragem curta dos 44 ambientes offline registrou mínimo de 42 FPS, mediana de 60 e máximo de 60. O resultado varia com a máquina e a carga. Não houve teste em aparelho físico nem uma campanha completa em tempo real. Os perfis iPhone e iPad não puderam ser executados porque o binário WebKit não estava instalado.

## Reproduzir o portátil

```sh
node tools/offline.cjs --check
node tools/portable.cjs Lia-Adventure-3.0.9.html
python3 tests/portable303.py Lia-Adventure-3.0.9.html
python3 tests/brasas309.py Lia-Adventure-3.0.9.html
```
