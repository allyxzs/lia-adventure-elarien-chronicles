# Lia Adventure 3.0.1 — Edição Completa

**[Jogar no navegador](https://allyxzs.github.io/lia-adventure-elarien-chronicles/)** · [Controles](#controles) · [Atlas de Elarien](docs/CATALOGO.md) · [Testes e pendências](docs/VALIDACAO-3.0.md)

Todo ano, Yume deixa uma flor vermelha na janela de Lia. Hoje só sobrou o talo. Uma coruja inquieta aponta para a casa a noroeste da praça. Do outro lado da vila, uma pastora chamada Lari tenta proteger seu rebanho.

![Lia e Lari encontram Iara na Várzea dos Sinos](docs/varzea.webp)

## A costura da manhã

Nas Ilhas do Avesso, o Bordador de Sal costura o chão de uma ponta a outra. A linha tracejada mostra onde a agulha vai passar. Na segunda fase, os pontos se cruzam. Saia pela lateral e ataque enquanto ele recolhe o fio.

![Combate com o Bordador de Sal nas Ilhas do Avesso](docs/bordador.gif)

**Como chegar** · Restaure o Farol das Águas e procure a saída a sudoeste do Lago Espelhado. Fale com Iara. Mel alcança o sino da vazante e a coruja, o da cheia. Inverta a maré na comporta. Os dois sinos abrem um atalho para o Vale. Depois de decidir o destino dos barcos com Nerion, procure a saída para as Ilhas no Porto de Lunamar.

**Outras descobertas** · Pesque no píer oeste do Lago. Recolha a linha na faixa listrada e leve uma escama e um Orvalho à botica de Lysera. Use a técnica do companheiro perto do brilho dentro das dez casas. A Curadora de Auralis recompensa coleções de três, seis e dez selos.

| Arquivos de Sylwen | A linha de ataque no cais |
|---|---|
| ![Sylwen na Biblioteca Astral](docs/biblioteca.webp) | ![Primeira fase do Bordador](docs/avesso.webp) |

O diário registra o progresso em **Expedição**. A campanha em português brasileiro tem seis atos, duas conclusões e exploração livre. A decisão no cais muda a recompensa, as luzes de Lunamar e o epílogo.

## Uma estrada em duas direções

Lia usa a espada azul. Com a coruja pousada, ataques também lançam folhas. Lari dispara magia dourada a distância e Mel investe contra criaturas próximas. Uma flor brilhante no chão pode esconder uma memória. Tente a técnica do outro companheiro se um deles não reconhecer o rastro.

Ao acumular quatro acertos, troque perto de um inimigo para ativar **Convergência**. O golpe interrompe ataques e pode chamar um eco dos aliados que você conheceu. Cada eco dura até cinco segundos e absorve dois disparos.

Comece na casa de Yume. Depois de colher três flores, fale com Tatsuya, use o portal leste e procure Lari nos Campos. Volte à vila e siga para o sul. O marcador dourado aponta na direção do objetivo, inclusive quando um rio ou uma parede exige um desvio.

Em Miralume, o Cartógrafo quer uma descrição da vista do Vale das Brumas. Leia a placa no nordeste do vale e volte para receber a viagem rápida. O Grande Portão exige os três faróis e uma visita aos arquivos de Sylwen.

Escolha História, Normal ou Desafio ao começar. Você pode mudar a dificuldade em Ajustes sem perder sua jornada.

## Controles

| Ação | Teclas padrão |
|---|---|
| Caminhar e correr | Setas ou WASD, Shift |
| Conversar, avançar, usar e atravessar | E |
| Golpear ou carregar | Soltar Espaço, segurar por meio segundo para carregar |
| Esquivar e usar poção | X e H |
| Técnica de exploração ou combate | Q |
| Pousar ou soltar a coruja | C |
| Alternar entre Lia e Lari | T |
| Mochila, diário, talentos, mapa | I, J, K, N |
| Menu, fechar painel, som | P, Esc, M |

No celular, use o direcional e os oito botões. O balão conversa, a seta esquiva e a cruz consome uma poção. Toque na pausa para abrir os demais menus. Os ajustes oferecem remapeamento, escala dos painéis, velocidade das falas, partículas, tremor e três volumes.

No controle padrão, use o analógico esquerdo ou o direcional. A interage, B esquiva ou volta, X ataca, Y troca, LB pousa a coruja, RB usa a técnica, LT cura, RT corre, Select abre o mapa e Start pausa. Nos painéis, mova o foco com o direcional e confirme com A. Para pular uma cena, use Esc, B ou o botão na caixa de diálogo.

<details><summary>Ver o jogo em retrato</summary>

<img src="docs/retrato-3.jpg" width="260" alt="Toque emulado em 390 por 844 no Chromium" />

</details>

## Jogar sem internet

No título, abra **Como jogar e instalar** e escolha **Preparar jogo offline**. Aguarde a confirmação antes de desconectar. O download inclui a galeria e usa cerca de 62 MB. Em navegadores compatíveis, use a opção de instalar ou adicionar à tela inicial. Para receber uma revisão depois de conectar, feche todas as abas do jogo e abra de novo. Limpar dados do site pode apagar a cópia offline e os arquivos de progresso.

## Progresso e pós-jogo

Escolha um dos três arquivos no início. A gravação automática ocorre nas transições, em eventos importantes e aproximadamente a cada 20 segundos ativos. Em **Jornada**, salve manualmente ou exporte seu JSON. Em **Arquivos e continuar**, importe no slot escolhido. O armazenamento é local ao navegador, ao perfil e ao endereço. Exporte antes de limpar os dados ou mudar de aparelho. A edição 3.0 lê os arquivos da 2.0. Sessões antigas que nunca chegaram a ser gravadas em disco não podem ser recuperadas.

Depois dos créditos, procure Nina Luz, Azim e Nuno. A Guilda oferece quatro circuitos de três ondas. Em Novo Jogo+, escolha outro arquivo para levar nível, talentos e equipamentos ao ciclo seguinte.

## Execução local

A raiz do repositório já é a distribuição estática. Não há servidor de aplicação nem compilação obrigatória.

```bash
python3 -m http.server 8000
```

Abra [o jogo local](http://localhost:8000/). Para verificar o projeto, siga o [roteiro de testes](docs/VALIDACAO-3.0.md). O arquivo lia-adventure-jogo.html e a pasta game/ preservam versões anteriores.

## Créditos

Criação, arte, sprites, mapas, personagens e história originais de **Allyson Santos Lima (allyxzs) · © TOTTENHAMSTUDIOS**. Os originais em [sprites/](sprites/) permanecem intactos. As novas ilustrações e trilhas instrumentais foram produzidas com assistência de IA para Elarien. As imagens e o GIF acima foram capturados na execução do jogo.

[Licença](LICENSE) · [Mudanças](CHANGELOG.md) · [Auditoria](docs/AUDITORIA-3.0.md) · [Arquitetura e arte](docs/TECNICA.md) · [Catálogo](docs/CATALOGO.md)
