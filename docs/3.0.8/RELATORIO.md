# Seis caminhos · relatório técnico da 3.0.8

[Iniciar o jogo](https://allyxzs.github.io/lia-adventure-elarien-chronicles/) · [Plano e diagnóstico](PLANO.md) · [Inventário](INVENTARIO.md) · [Animação](ANIMACAO.md) · [Testes](TESTES.md) · [Histórico](../../CHANGELOG.md)

![A formação na ponte](circle.jpg)

## Base e continuidade

A implementação usa o HTML da raiz e os módulos da 3.0.7 em f60ef69. O HTML avulso anterior era da 3.0.5 e não continha o grupo atual. O jogo continua em JavaScript e Canvas 2D. Preservamos os atlas, a estrutura do save, o inventário, os mapas físicos, a ordem das missões e a resolução de dano. A tela de grupo continua disponível após a conversa nos Campos. Os quatro viajantes agora participam dessa conversa.

## O prólogo

O brasão abre uma sequência de onze planos, incluindo seis cenas individuais. A duração nominal é 39,38 s. A câmera percorre o vale em profundidade, o arco de pedra interrompe a luz e a cor volta na chegada dos aventureiros. O amanhecer usa cobre e rosa, as ruínas usam violeta, as colunas e o penhasco recebem luz fria e a mata usa verde e âmbar. A sequência termina com o nome do jogo.

| Integrante | Abertura | Partida |
|---|---|---|
| Lia | [A espada e a coruja](lia.jpg) | [Na praça](jogo-lia.jpg) |
| Lari | [Mel e a luz do moinho](lari.jpg) | [Na praça](jogo-lari.jpg) |
| Luccas | [A passagem entre colunas](luccas.jpg) | [Estocada](luccas.gif) |
| Dani | [O pulso na penumbra](dani.jpg) | [Técnica de área](dani.gif) |
| Alice | [O atalho do penhasco](alice.jpg) | [Flechas](alice.gif) |
| Julia | [O chamado das raízes](julia.jpg) | [Proteção](julia.gif) |

[Encontro animado](encontro.gif) · [Último plano](title.jpg) · [Menu](menu.jpg) · [Tela vertical](abertura-mobile.jpg) · [Diálogo nos Campos](campos.jpg) · [Grupo](grupo.jpg)

## Integração

- A linha do tempo do prólogo é independente da partida. O tema original da 3.0.7 se repete somente após gesto. A troca de aba, a pausa e a saída suspendem a reprodução. Os efeitos de água, aviso e movimento acompanham os planos. O áudio de exploração continua sob o controle do misturador do jogo.
- A pose de ataque segue o instante em que o motor resolve o golpe. Os passos continuam ligados ao deslocamento. Os viajantes usam recortes e articulações em coordenadas inteiras. A interface reutiliza os retratos com cache por expressão. Cartões de grupo apresentam uma ação ao receber foco ou passar o mouse. Há um atalho para repetir a abertura no título.
- [Moradores e ameaças](HABITANTES.md) usam gestos contextuais. [O ambiente](AMBIENTE.md) inclui 127 pontos fixos, cardumes, folhagem sensível à proximidade e luz colorida em 40 janelas. O modo econômico reduz detalhes opcionais.
- O pacote de instalação inclui 112 recursos, com 30.813.214 bytes. O HTML independente inclui imagens da galeria e áudio embutidos. O ZIP traz esse mesmo HTML, o código do jogo, os originais, os relatórios e os testes. Abra o arquivo Lia-Adventure-3.0.8.html diretamente ou sirva a raiz via HTTP para testar a instalação.

## Limites de preservação

As folhas aprovadas são a fonte comum da edição. Algumas vistas são espelhadas e algumas expressões das protagonistas reutilizam o retrato mais próximo do acervo. As imagens fixas do cenário, objetos e ciclos que já funcionavam foram mantidos quando a mudança era no comportamento. Os efeitos decorativos não representam novos objetivos ou colisões.

Ao trocar de navegador, dispositivo, endereço ou arquivo local, exporte o save no menu e importe-o no destino. O armazenamento do navegador é vinculado à origem. A compatibilidade do formato não transfere dados automaticamente entre essas origens.
