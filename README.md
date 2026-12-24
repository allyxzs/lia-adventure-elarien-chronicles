# Lia Adventure 2.0 — The Awakening of Elarien

**[Jogar no navegador](https://allyxzs.github.io/lia-adventure-elarien-chronicles/)** · [Controles](#controles) · [Atlas de Elarien](docs/CATALOGO.md) · [Testes e pendências](docs/VALIDACAO.md)

Todo ano, Yume deixa uma flor vermelha na janela de Lia. Hoje só sobrou o talo. Uma coruja inquieta aponta para a casa a noroeste da praça. Do outro lado da vila, uma pastora chamada Lari tenta proteger seu rebanho.

![A Vila do Pôr do Sol no navegador](docs/vila.png)

Esta é a **candidata 2.0** de Elarien Chronicles, em português brasileiro. A história tem seis atos, um final e exploração livre depois dos créditos. A duração e o acabamento de animações ainda estão em avaliação.

## Uma estrada em duas direções

Lia usa a espada azul. Com a coruja pousada, ataques também lançam folhas. Lari dispara magia dourada a distância e Mel investe contra criaturas próximas. Uma flor brilhante no chão pode esconder uma memória. Tente a técnica do outro companheiro se um deles não reconhecer o rastro.

| Campos de Elarien | Floresta Sussurrante |
|---|---|
| ![Lia a caminho de Lari](docs/campos.png) | ![Travessia da floresta durante o teste no Chromium](docs/floresta.gif) |

Comece na casa de Yume. Depois de colher três flores, fale com Tatsuya, use o portal leste e procure Lari nos Campos. Volte à vila e siga para o sul. O marcador dourado aponta na direção do objetivo, inclusive quando um rio ou uma parede exige um desvio.

Em Miralume, o Cartógrafo quer uma descrição da vista do Vale das Brumas. Leia a placa no nordeste do vale e volte para receber a viagem rápida. O Grande Portão exige os três faróis e uma visita aos arquivos de Sylwen.

![Aviso de onda do Leviatã na Costa das Marés](docs/leviata.png)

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

<details><summary>Ver a interface em retrato e a batalha no templo</summary>

<img src="docs/retrato.png" width="260" alt="Interface em retrato no Chromium" />
<img src="docs/templo.png" width="540" alt="Combate diante do altar" />

</details>

## Progresso e pós-jogo

Escolha um dos três arquivos no início. A gravação automática ocorre nas transições, em eventos importantes e aproximadamente a cada 20 segundos ativos. Em **Jornada**, salve manualmente ou exporte seu JSON. Em **Arquivos e continuar**, importe no slot escolhido. O armazenamento é local ao navegador, ao perfil e ao endereço. Exporte antes de limpar os dados ou mudar de aparelho. O jogo antigo não gravava a sessão em disco.

Depois dos créditos, procure Nina Luz, Azim e Nuno. A Guilda oferece quatro circuitos de três ondas. Em Novo Jogo+, escolha outro arquivo para levar nível, talentos e equipamentos ao ciclo seguinte.

## Execução local

A raiz do repositório já é a distribuição estática. Não há servidor de aplicação nem compilação obrigatória.

```bash
python3 -m http.server 8000
```

Abra [o jogo local](http://localhost:8000/). Para verificar o projeto, siga o [roteiro de testes](docs/VALIDACAO.md). O arquivo lia-adventure-jogo.html e a pasta game/ preservam versões anteriores.

## Créditos

Criação, arte, sprites, mapas, personagens e história originais de **Allyson Santos Lima (allyxzs) · © TOTTENHAMSTUDIOS**. Os originais em [sprites/](sprites/) permanecem intactos. As novas ilustrações e trilhas instrumentais foram produzidas com assistência de IA para Elarien. As imagens e o GIF acima foram capturados na execução do jogo.

[Licença](LICENSE) · [Mudanças](CHANGELOG.md) · [Auditoria](docs/AUDITORIA.md) · [Arquitetura e arte](docs/TECNICA.md) · [Catálogo](docs/CATALOGO.md)
