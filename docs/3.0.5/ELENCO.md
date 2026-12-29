# Elenco e objetos em movimento

Abra o [ateliê](../../tools/preview.html) no servidor local do jogo. As ligações de cada linha selecionam a primeira sequência do modelo. A [matriz CSV](MATRIZ.csv) aponta para cada combinação de ação e direção, identifica o código de desenho, os quadros de contato e os tempos nominais em milissegundos. Um contato numerado a partir de 1 no CSV corresponde ao índice anterior nos eventos JavaScript, que começam em 0. O jogo pode encurtar ou alongar os tempos conforme a simulação.

![Controles de revisão do ateliê](atelie.jpg)

## Como ler as folhas

- Lia ocupa 197 células e Lari, 181. A grade de 16 colunas usa células de 144 px, com âncora em (72, 132). A primeira tem pontos próprios de contato para a coruja. O apoio do passo depende da distância. O relógio do dano determina em que momento a mão solta a magia ou a espada alcança o alvo. Aceleração e frenagem preservam a fase do passo entre caminhada e corrida.
- A coruja e Mel usam 165 células de 112 px. As transições de voo e os brilhos de atenção acompanham os estados do animal. O carinho aparece na pose conjunta da protagonista e o salto de Mel integra a corrida e a alegria. As ovelhas do cercado também usam a folha de Mel.
- O índice dos moradores indica página e linha por ordem de cadastro. Cada linha tem quatro poses frontais, quatro de perfil, quatro de costas e quatro de saudação. O perfil esquerdo vem do direito. A lógica de cada rotina escolhe entre as poses disponíveis. Em especial, lojistas no balcão e o filhote não percorrem patrulhas regulares.
- As 45 linhas de criaturas em poses0–2 têm 16 colunas de 128 px. O javali possui folha 5 × 5. Os tipos clássicos restantes combinam desenhos de templo, poses antigas e efeitos em código. Os 18 guardiões já estão incluídos nas 53 espécies. As colunas de golpe são reaproveitadas entre ataques de uma mesma espécie. Selos, efeitos e tempo do ataque mudam conforme a fase e a técnica.
- A coluna de inspeção registra a leitura automática dos pixels pelo navegador. O ateliê percorre também estados pouco frequentes e direções que a IA de certos encontros pode nunca escolher. Para o contexto em partida, veja os GIFs e as telas do [relatório](RELATORIO.md).

## Protagonistas

![Protagonistas](protagonistas.webp)

| Modelo | Identificação | Trilhas | Quadros exibidos |
|---|---|---:|---:|
| [Lia](../../tools/preview.html#Protagonistas%2Flia%2Fidle%2Fdown) | lia | 34 | 197 |
| [Lari](../../tools/preview.html#Protagonistas%2Flari%2Fidle%2Fdown) | lari | 34 | 181 |

## Companheiros

![Companheiros](companheiros.webp)

| Modelo | Identificação | Trilhas | Quadros exibidos |
|---|---|---:|---:|
| [Coruja](../../tools/preview.html#Companheiros%2Fowl%2Ffly%2Fdown) | owl | 22 | 90 |
| [Mel](../../tools/preview.html#Companheiros%2Fmel%2Frun%2Fdown) | mel | 19 | 75 |

## Moradores

![Moradores](moradores.png)

| Modelo | Identificação | Trilhas | Quadros exibidos |
|---|---|---:|---:|
| [Yume](../../tools/preview.html#Moradores%2Fyume%2Fidle%2Fdown) | 🌇 Vila do Pôr do Sol · flor | 12 | 48 |
| [Tatsuya](../../tools/preview.html#Moradores%2Ftatsuya%2Fidle%2Fdown) | 🌇 Vila do Pôr do Sol · pena | 10 | 40 |
| [Rosa](../../tools/preview.html#Moradores%2Fjob0%2Fidle%2Fdown) | 🌇 Vila do Pôr do Sol · flor | 11 | 44 |
| [Nina Luz](../../tools/preview.html#Moradores%2Fjob31%2Fidle%2Fdown) | 🌇 Vila do Pôr do Sol · sino | 11 | 44 |
| [Lari](../../tools/preview.html#Moradores%2Flari%2Fidle%2Fdown) | 🌻 Campos de Elarien · trigo | 12 | 48 |
| [Davi](../../tools/preview.html#Moradores%2Fjob1%2Fidle%2Fdown) | 🌻 Campos de Elarien · sino | 11 | 44 |
| [Ivo](../../tools/preview.html#Moradores%2Fjob2%2Fidle%2Fdown) | 🌲 Floresta Sussurrante · pena | 11 | 44 |
| [Dara](../../tools/preview.html#Moradores%2Fjob3%2Fidle%2Fdown) | 🏛️ Caminho do Templo · lua | 11 | 44 |
| [Luz](../../tools/preview.html#Moradores%2Fjob4%2Fidle%2Fdown) | ⛩️ Interior do Templo de Elarien · sol | 11 | 44 |
| [Téo](../../tools/preview.html#Moradores%2Fjob5%2Fidle%2Fdown) | 🕯️ Cripta das Raízes · fita | 11 | 44 |
| [Viajante](../../tools/preview.html#Moradores%2Fviajante%2Fidle%2Fdown) | 🌫️ Vale das Brumas · fita | 11 | 44 |
| [Dália](../../tools/preview.html#Moradores%2Fjob6%2Fidle%2Fdown) | 🌫️ Vale das Brumas · trigo | 11 | 44 |
| [Anciã de Miralume](../../tools/preview.html#Moradores%2Fancia%2Fidle%2Fdown) | 🏘️ Vila de Miralume · lua | 11 | 44 |
| [Cartógrafo](../../tools/preview.html#Moradores%2Fcartografo%2Fidle%2Fdown) | 🏘️ Vila de Miralume · estrela | 11 | 44 |
| [Ferreiro Bram](../../tools/preview.html#Moradores%2FferreiroM%2Fidle%2Fdown) | 🏘️ Vila de Miralume · lente | 12 | 48 |
| [Comerciante Íris](../../tools/preview.html#Moradores%2FcomercianteM%2Fidle%2Fdown) | 🏘️ Vila de Miralume · pena | 12 | 48 |
| [Pim, a Curiosa](../../tools/preview.html#Moradores%2Fcrianca%2Fidle%2Fdown) | 🏘️ Vila de Miralume · fita | 11 | 44 |
| [Guardião da Vila](../../tools/preview.html#Moradores%2FguardiaoVila%2Fidle%2Fdown) | 🏘️ Vila de Miralume · crista | 11 | 44 |
| [Filó](../../tools/preview.html#Moradores%2Fjob7%2Fidle%2Fdown) | 🏘️ Vila de Miralume · crista | 11 | 44 |
| [Pescadora Nina](../../tools/preview.html#Moradores%2Fpescadora%2Fidle%2Fdown) | 🏞️ Rota do Rio Prateado · flor | 11 | 44 |
| [Rui](../../tools/preview.html#Moradores%2Fjob8%2Fidle%2Fdown) | 🏞️ Rota do Rio Prateado · lua | 11 | 44 |
| [Bento](../../tools/preview.html#Moradores%2Fjob9%2Fidle%2Fdown) | 💧 Lago Espelhado · pena | 11 | 44 |
| [Sira](../../tools/preview.html#Moradores%2Fjob10%2Fidle%2Fdown) | 🌙 Ilha do Reflexo · estrela | 11 | 44 |
| [Sábio das Lanternas](../../tools/preview.html#Moradores%2FsabioBosque%2Fidle%2Fdown) | 🏮 Bosque das Lanternas · lua | 11 | 44 |
| [Íria](../../tools/preview.html#Moradores%2Fjob11%2Fidle%2Fdown) | 🏮 Bosque das Lanternas · flor | 11 | 44 |
| [Gil](../../tools/preview.html#Moradores%2Fjob13%2Fidle%2Fdown) | 💎 Mina de Cristal · trigo | 11 | 44 |
| [Bram, o Mineiro](../../tools/preview.html#Moradores%2Fmineiro%2Fidle%2Fdown) | 🕳️ Galerias Profundas · lente | 11 | 44 |
| [Otto](../../tools/preview.html#Moradores%2Fjob14%2Fidle%2Fdown) | 🕳️ Galerias Profundas · crista | 11 | 44 |
| [Enzo](../../tools/preview.html#Moradores%2Fjob15%2Fidle%2Fdown) | 🏔️ Montanhas do Eco · lente | 11 | 44 |
| [Mara](../../tools/preview.html#Moradores%2Fjob16%2Fidle%2Fdown) | 🌉 Ponte dos Ventos · fita | 11 | 44 |
| [Explorador Tomé](../../tools/preview.html#Moradores%2Fexplorador%2Fidle%2Fdown) | 🔭 Observatório Antigo · trigo | 11 | 44 |
| [Lino](../../tools/preview.html#Moradores%2Fjob17%2Fidle%2Fdown) | 🔭 Observatório Antigo · pena | 11 | 44 |
| [Bibliotecária Sábia](../../tools/preview.html#Moradores%2Fbibliotecaria%2Fidle%2Fdown) | 🏛️ Cidade de Auralis · estrela | 11 | 44 |
| [Conselheiro Aurélio](../../tools/preview.html#Moradores%2Fconselheiro%2Fidle%2Fdown) | 🏛️ Cidade de Auralis · crista | 11 | 44 |
| [Curadora do Museu](../../tools/preview.html#Moradores%2Fcuradora%2Fidle%2Fdown) | 🏛️ Cidade de Auralis · pena | 11 | 44 |
| [Viajante de Auralis](../../tools/preview.html#Moradores%2FviajanteA%2Fidle%2Fdown) | 🏛️ Cidade de Auralis · sol | 11 | 44 |
| [Flora](../../tools/preview.html#Moradores%2Fjob18%2Fidle%2Fdown) | 🏛️ Cidade de Auralis · sol | 11 | 44 |
| [Azim](../../tools/preview.html#Moradores%2Fjob32%2Fidle%2Fdown) | 🏛️ Cidade de Auralis · fita | 11 | 44 |
| [Filhote perdido](../../tools/preview.html#Moradores%2Ffilhote%2Fidle%2Fdown) | 🔮 Caverna dos Sussurros · pluma | 11 | 44 |
| [Eva](../../tools/preview.html#Moradores%2Fjob12%2Fidle%2Fdown) | 🔮 Caverna dos Sussurros · estrela | 11 | 44 |
| [Nilo](../../tools/preview.html#Moradores%2Fjob19%2Fidle%2Fdown) | Jardins de Auralis · crista | 11 | 44 |
| [Sylwen](../../tools/preview.html#Moradores%2Fsylwen%2Fidle%2Fdown) | Biblioteca Astral · estrela | 12 | 48 |
| [Luna](../../tools/preview.html#Moradores%2Fjob20%2Fidle%2Fdown) | Biblioteca Astral · fita | 11 | 44 |
| [Bóris](../../tools/preview.html#Moradores%2Fjob21%2Fidle%2Fdown) | Subsolo do Grande Portão · estrela | 11 | 44 |
| [Kael](../../tools/preview.html#Moradores%2Fkael%2Fidle%2Fdown) | Ruínas de Noctel · crista | 10 | 40 |
| [Helena](../../tools/preview.html#Moradores%2Fjob22%2Fidle%2Fdown) | Ruínas de Noctel · lua | 11 | 44 |
| [Elo](../../tools/preview.html#Moradores%2Fjob23%2Fidle%2Fdown) | Rota das Cinzas · sol | 11 | 44 |
| [Mila](../../tools/preview.html#Moradores%2Fjob24%2Fidle%2Fdown) | Pântano dos Véus · pena | 11 | 44 |
| [Nerion](../../tools/preview.html#Moradores%2Fnerion%2Fidle%2Fdown) | Porto de Lunamar · pena | 11 | 44 |
| [Luca](../../tools/preview.html#Moradores%2Fjob25%2Fidle%2Fdown) | Porto de Lunamar · fita | 11 | 44 |
| [Nuno](../../tools/preview.html#Moradores%2Fjob33%2Fidle%2Fdown) | Porto de Lunamar · estrela | 11 | 44 |
| [Ari](../../tools/preview.html#Moradores%2Fjob26%2Fidle%2Fdown) | Costa das Marés · trigo | 11 | 44 |
| [Heitor](../../tools/preview.html#Moradores%2Fjob27%2Fidle%2Fdown) | Fortaleza da Penumbra · lua | 11 | 44 |
| [Aelora](../../tools/preview.html#Moradores%2Faelora%2Fidle%2Fdown) | Santuário das Memórias · sol | 11 | 44 |
| [Ayla](../../tools/preview.html#Moradores%2Fjob28%2Fidle%2Fdown) | Santuário das Memórias · flor | 11 | 44 |
| [Elmo](../../tools/preview.html#Moradores%2Fjob29%2Fidle%2Fdown) | Planalto do Eclipse · sol | 11 | 44 |
| [Aurélia](../../tools/preview.html#Moradores%2Fjob30%2Fidle%2Fdown) | Palácio da Aurora Partida · pena | 11 | 44 |
| [Vaelthar](../../tools/preview.html#Moradores%2Fvaelthar%2Fidle%2Fdown) | Coração de Elarien · lua | 11 | 44 |
| [Iara](../../tools/preview.html#Moradores%2Fiara%2Fidle%2Fdown) | Várzea dos Sinos · flor | 11 | 44 |
| [Dário](../../tools/preview.html#Moradores%2Fdario%2Fidle%2Fdown) | Ilhas do Avesso · trigo | 11 | 44 |
| [Nara](../../tools/preview.html#Moradores%2Froom0%2Fidle%2Fdown) | Casa de Nara · sol | 12 | 48 |
| [Lysera](../../tools/preview.html#Moradores%2Froom1%2Fidle%2Fdown) | Botica de Lysera · flor | 12 | 48 |
| [Ciro](../../tools/preview.html#Moradores%2Froom2%2Fidle%2Fdown) | Forja do Cobre · crista | 12 | 48 |
| [Elis](../../tools/preview.html#Moradores%2Froom3%2Fidle%2Fdown) | Guilda das Rotas · pena | 12 | 48 |
| [Irmã Liv](../../tools/preview.html#Moradores%2Froom4%2Fidle%2Fdown) | Capela de Vidro · estrela | 12 | 48 |
| [Benta](../../tools/preview.html#Moradores%2Froom5%2Fidle%2Fdown) | Estalagem da Vela · fita | 12 | 48 |
| [Damião](../../tools/preview.html#Moradores%2Froom6%2Fidle%2Fdown) | Oficina Naval · lente | 12 | 48 |
| [Zahir](../../tools/preview.html#Moradores%2Froom7%2Fidle%2Fdown) | Empório das Ilhas · sol | 12 | 48 |
| [Célia](../../tools/preview.html#Moradores%2Froom8%2Fidle%2Fdown) | Solar da Rainha · flor | 12 | 48 |
| [Juno](../../tools/preview.html#Moradores%2Froom9%2Fidle%2Fdown) | Refúgio dos Ventos · pena | 12 | 48 |

## Criaturas

![Criaturas](criaturas.webp)

| Modelo | Identificação | Trilhas | Quadros exibidos |
|---|---|---:|---:|
| [Slime Verde](../../tools/preview.html#Criaturas%2Fslime%2Fidle%2Fdown) | slime | 36 | 144 |
| [Slime Roxo](../../tools/preview.html#Criaturas%2FslimeRoxo%2Fidle%2Fdown) | slimeRoxo | 36 | 144 |
| [Javali de Musgo](../../tools/preview.html#Criaturas%2Fboar%2Fidle%2Fdown) | boar | 36 | 144 |
| [Tronco Vivo](../../tools/preview.html#Criaturas%2Ftrunk%2Fidle%2Fdown) | trunk | 72 | 288 |
| [Guardião de Pedra](../../tools/preview.html#Criaturas%2Fguardian%2Fidle%2Fdown) | guardian | 72 | 288 |
| [Espírito Rúnico](../../tools/preview.html#Criaturas%2Fspirit%2Fidle%2Fdown) | spirit | 72 | 288 |
| [Aranha das Ruínas](../../tools/preview.html#Criaturas%2Fspider%2Fidle%2Fdown) | spider | 72 | 288 |
| [Lobo de Raiz](../../tools/preview.html#Criaturas%2Fraizlobo%2Fidle%2Fdown) | raizlobo | 36 | 144 |
| [Lobo Nebuloso](../../tools/preview.html#Criaturas%2Fmistwolf%2Fidle%2Fdown) | mistwolf | 36 | 144 |
| [Mariposa-Lanterna](../../tools/preview.html#Criaturas%2Fmoth%2Fidle%2Fdown) | moth | 36 | 144 |
| [Cogumelo Saltador](../../tools/preview.html#Criaturas%2Fmushjump%2Fidle%2Fdown) | mushjump | 36 | 144 |
| [Sapo de Vidro](../../tools/preview.html#Criaturas%2Fglassfrog%2Fidle%2Fdown) | glassfrog | 36 | 144 |
| [Peixe-Lume](../../tools/preview.html#Criaturas%2Flumefish%2Fidle%2Fdown) | lumefish | 36 | 144 |
| [Enguia da Névoa](../../tools/preview.html#Criaturas%2Fmisteel%2Fidle%2Fdown) | misteel | 36 | 144 |
| [Espírito Luminoso](../../tools/preview.html#Criaturas%2Flumespirit%2Fidle%2Fdown) | lumespirit | 36 | 144 |
| [Aranha das Raízes](../../tools/preview.html#Criaturas%2Frootspider%2Fidle%2Fdown) | rootspider | 36 | 144 |
| [Pequeno Guardião Floral](../../tools/preview.html#Criaturas%2Ffloralguardian%2Fidle%2Fdown) | floralguardian | 36 | 144 |
| [Besouro de Cristal](../../tools/preview.html#Criaturas%2Fcrystalbeetle%2Fidle%2Fdown) | crystalbeetle | 36 | 144 |
| [Morcego de Pedra](../../tools/preview.html#Criaturas%2Fstonebat%2Fidle%2Fdown) | stonebat | 36 | 144 |
| [Golem Fragmentado](../../tools/preview.html#Criaturas%2Ffraggolem%2Fidle%2Fdown) | fraggolem | 36 | 144 |
| [Cabra das Nuvens](../../tools/preview.html#Criaturas%2Fcloudgoat%2Fidle%2Fdown) | cloudgoat | 36 | 144 |
| [Corvo do Vendaval](../../tools/preview.html#Criaturas%2Fstormcrow%2Fidle%2Fdown) | stormcrow | 36 | 144 |
| [Serpente das Alturas](../../tools/preview.html#Criaturas%2Fheightserpent%2Fidle%2Fdown) | heightserpent | 36 | 144 |
| [Caranguejo de Brasa](../../tools/preview.html#Criaturas%2Fcrab%2Fidle%2Fdown) | crab | 36 | 144 |
| [Caracol de Corda](../../tools/preview.html#Criaturas%2Fsnail%2Fidle%2Fdown) | snail | 36 | 144 |
| [Raposa de Lava](../../tools/preview.html#Criaturas%2Ffox%2Fidle%2Fdown) | fox | 36 | 144 |
| [Abóbora Errante](../../tools/preview.html#Criaturas%2Fpumpkin%2Fidle%2Fdown) | pumpkin | 36 | 144 |
| [Corsário Esquecido](../../tools/preview.html#Criaturas%2Fpirate%2Fidle%2Fdown) | pirate | 36 | 144 |
| [Bruxa do Brejo](../../tools/preview.html#Criaturas%2Fwitch%2Fidle%2Fdown) | witch | 36 | 144 |
| [Ouriço de Espinhos](../../tools/preview.html#Criaturas%2Fhedgehog%2Fidle%2Fdown) | hedgehog | 36 | 144 |
| [Grimório Faminto](../../tools/preview.html#Criaturas%2Fbook%2Fidle%2Fdown) | book | 36 | 144 |
| [Ermitão da Bilha](../../tools/preview.html#Criaturas%2Fhermit%2Fidle%2Fdown) | hermit | 36 | 144 |
| [Máscara do Luto](../../tools/preview.html#Criaturas%2Fmask%2Fidle%2Fdown) | mask | 36 | 144 |
| [Escorpião Carmim](../../tools/preview.html#Criaturas%2Fscorpion%2Fidle%2Fdown) | scorpion | 36 | 144 |
| [Arraia do Relâmpago](../../tools/preview.html#Criaturas%2Fray%2Fidle%2Fdown) | ray | 36 | 144 |

## Guardiões

![Guardiões](guardioes.webp)

| Modelo | Identificação | Trilhas | Quadros exibidos |
|---|---|---:|---:|
| [Guardião Ancestral de Elarien](../../tools/preview.html#Guardi%C3%B5es%2Fbossanc%2Fidle%2Fdown) | bossanc · rama | 40 | 164 |
| [Guardião das Marés](../../tools/preview.html#Guardi%C3%B5es%2Ftideboss%2Fidle%2Fdown) | tideboss · espuma | 40 | 164 |
| [Colosso de Quartzo](../../tools/preview.html#Guardi%C3%B5es%2Fquartzboss%2Fidle%2Fdown) | quartzboss · quartzo | 40 | 164 |
| [Grifo do Vendaval](../../tools/preview.html#Guardi%C3%B5es%2Fgriffinboss%2Fidle%2Fdown) | griffinboss · pena | 40 | 164 |
| [Bordador de Sal](../../tools/preview.html#Guardi%C3%B5es%2Fbordador%2Fidle%2Fdown) | bordador · agulha | 40 | 164 |
| [Espectro Real de Noctel](../../tools/preview.html#Guardi%C3%B5es%2Fspectre%2Fidle%2Fdown) | spectre · coroa | 40 | 164 |
| [Leviatã de Lunamar](../../tools/preview.html#Guardi%C3%B5es%2Fleviathan%2Fidle%2Fdown) | leviathan · espiral | 40 | 164 |
| [Sentinela da Penumbra](../../tools/preview.html#Guardi%C3%B5es%2Fsentinel%2Fidle%2Fdown) | sentinel · escudo | 40 | 164 |
| [Imperatriz do Eclipse](../../tools/preview.html#Guardi%C3%B5es%2Fempress%2Fidle%2Fdown) | empress · eclipse | 40 | 164 |
| [Vaelthar, Senhor da Aurora Partida](../../tools/preview.html#Guardi%C3%B5es%2Fvael%2Fidle%2Fdown) | vael · aurora | 40 | 164 |
| [Fênix de Vidro](../../tools/preview.html#Guardi%C3%B5es%2Fphoenix%2Fidle%2Fdown) | phoenix · brasa | 40 | 164 |
| [Cérbero das Cinzas](../../tools/preview.html#Guardi%C3%B5es%2Fhound%2Fidle%2Fdown) | hound · pata | 40 | 164 |
| [Oráculo de Latão](../../tools/preview.html#Guardi%C3%B5es%2Fclock%2Fidle%2Fdown) | clock · relógio | 40 | 164 |
| [Cervo do Último Outono](../../tools/preview.html#Guardi%C3%B5es%2Felk%2Fidle%2Fdown) | elk · galhada | 40 | 164 |
| [Madrepérola Cega](../../tools/preview.html#Guardi%C3%B5es%2Fclam%2Fidle%2Fdown) | clam · pérola | 40 | 164 |
| [Sino da Vigília](../../tools/preview.html#Guardi%C3%B5es%2Fbell%2Fidle%2Fdown) | bell · sino | 40 | 164 |
| [Cisne do Inverno](../../tools/preview.html#Guardi%C3%B5es%2Fswan%2Fidle%2Fdown) | swan · neve | 40 | 164 |
| [Orquídea Voraz](../../tools/preview.html#Guardi%C3%B5es%2Fpitcher%2Fidle%2Fdown) | pitcher · orquídea | 40 | 164 |

## Objetos

![Objetos](animados.webp)

| Modelo | Identificação | Trilhas | Quadros exibidos |
|---|---|---:|---:|
| [anim-chimney-0](../../tools/preview.html#Objetos%2Fanim-chimney-0%2Fcycle%2Ffixed) | anim-chimney-0 | 1 | 4 |
| [windmill-0](../../tools/preview.html#Objetos%2Fwindmill-0%2Fcycle%2Ffixed) | windmill-0 | 1 | 4 |
| [anim-falls-0](../../tools/preview.html#Objetos%2Fanim-falls-0%2Fcycle%2Ffixed) | anim-falls-0 | 1 | 4 |
| [anim-lantern-0](../../tools/preview.html#Objetos%2Fanim-lantern-0%2Fcycle%2Ffixed) | anim-lantern-0 | 1 | 4 |
| [anim-treeg-0](../../tools/preview.html#Objetos%2Fanim-treeg-0%2Fcycle%2Ffixed) | anim-treeg-0 | 1 | 4 |
| [anim-treep-0](../../tools/preview.html#Objetos%2Fanim-treep-0%2Fcycle%2Ffixed) | anim-treep-0 | 1 | 4 |
| [ftree-0](../../tools/preview.html#Objetos%2Fftree-0%2Fcycle%2Ffixed) | ftree-0 | 1 | 10 |
| [flantern-0](../../tools/preview.html#Objetos%2Fflantern-0%2Fcycle%2Ffixed) | flantern-0 | 1 | 6 |
| [portal-blue](../../tools/preview.html#Objetos%2Fportal-blue%2Fcycle%2Ffixed) | portal-blue | 1 | 8 |
| [portal-purple](../../tools/preview.html#Objetos%2Fportal-purple%2Fcycle%2Ffixed) | portal-purple | 1 | 8 |
| [portal-orange](../../tools/preview.html#Objetos%2Fportal-orange%2Fcycle%2Ffixed) | portal-orange | 1 | 8 |
| [portal-green](../../tools/preview.html#Objetos%2Fportal-green%2Fcycle%2Ffixed) | portal-green | 1 | 8 |
| [fogueira](../../tools/preview.html#Objetos%2Ffogueira%2Fcycle%2Ffixed) | fogueira | 1 | 6 |

## Cenário

![Cenário](objetos.webp)

| Modelo | Identificação | Trilhas | Quadros exibidos |
|---|---|---:|---:|
| [Quartzo do eco](../../tools/preview.html#Cen%C3%A1rio%2FQuartzo%20do%20eco%2Fcycle%2Ffixed) | Desenho no mapa | 1 | 8 |
| [Vela da enseada](../../tools/preview.html#Cen%C3%A1rio%2FVela%20da%20enseada%2Fcycle%2Ffixed) | Desenho no mapa | 1 | 12 |
| [Taboa](../../tools/preview.html#Cen%C3%A1rio%2FTaboa%2Fcycle%2Ffixed) | Desenho no mapa | 1 | 8 |
| [Espigas](../../tools/preview.html#Cen%C3%A1rio%2FEspigas%2Fcycle%2Ffixed) | Desenho no mapa | 1 | 8 |
| [Heráldica de Auralis](../../tools/preview.html#Cen%C3%A1rio%2FHer%C3%A1ldica%20de%20Auralis%2Fcycle%2Ffixed) | Desenho no mapa | 1 | 12 |
| [Flâmula coral](../../tools/preview.html#Cen%C3%A1rio%2FFl%C3%A2mula%20coral%2Fcycle%2Ffixed) | Desenho no mapa | 1 | 12 |
| [Estandarte da guarda](../../tools/preview.html#Cen%C3%A1rio%2FEstandarte%20da%20guarda%2Fcycle%2Ffixed) | Desenho no mapa | 1 | 12 |
| [Candeia do bosque](../../tools/preview.html#Cen%C3%A1rio%2FCandeia%20do%20bosque%2Fcycle%2Ffixed) | Desenho no mapa | 1 | 8 |
| [Astrolábio](../../tools/preview.html#Cen%C3%A1rio%2FAstrol%C3%A1bio%2Fcycle%2Ffixed) | Desenho no mapa | 1 | 16 |
| [Cascata](../../tools/preview.html#Cen%C3%A1rio%2FCascata%2Fcycle%2Ffixed) | Desenho no mapa | 1 | 8 |
| [Chafariz da rainha](../../tools/preview.html#Cen%C3%A1rio%2FChafariz%20da%20rainha%2Fcycle%2Ffixed) | Desenho no mapa | 1 | 8 |
| [Raízes antigas](../../tools/preview.html#Cen%C3%A1rio%2FRa%C3%ADzes%20antigas%2Fcycle%2Ffixed) | Desenho no mapa | 1 | 8 |
| [Brasa da fenda](../../tools/preview.html#Cen%C3%A1rio%2FBrasa%20da%20fenda%2Fcycle%2Ffixed) | Desenho no mapa | 1 | 8 |
| [Mariposa de vidro](../../tools/preview.html#Cen%C3%A1rio%2FMariposa%20de%20vidro%2Fcycle%2Ffixed) | Desenho no mapa | 1 | 6 |
