# Moradores e criaturas na 3.0.8

## Moradores

Os 70 moradores têm uma rotina visual vinculada ao identificador usado nas missões. O desenho combina as folhas originais com gestos e pequenos objetos em pixel art. O horário, os trajetos, a disponibilidade das lojas e os textos de diálogo continuam sob controle da simulação.

| Rotina | Gesto |
| --- | --- |
| Vigia | Alterna a direção do olhar durante as pausas da ronda. |
| Comércio | Move um pacote de uma mão à outra. |
| Viagem | Ergue uma xícara fumegante. |
| Estudo | Vira a página de um livro aberto. |
| Cartografia | Examina um ponto marcado no mapa. |
| Correspondência | Levanta uma carta lacrada. |
| Conjuração | Sustenta uma estrela de luz ao lado da mão. |
| Mineração | Inclina um cristal até a luz atingir uma faceta. |
| Flores | Mostra um ramo e destaca as pétalas. |
| Música | Uma nota sobe junto ao músico. |
| Pesca | Inclina a vara e desloca a boia. |
| Filhote | Usa a sequência própria de asas, preservando a escala menor. |
| Forja | A barra se alarga e solta faíscas sobre a bigorna no terceiro quadro. |
| Jardim | Yume e Lari levantam a muda junto ao corpo. |
| Poções | O frasco sobe e solta vapor. |
| Costura | Desenrola o fio do carretel. |

O cumprimento dura 550 ms e acontece uma vez por aproximação. A fala tem prioridade. Durante uma conversa, a cabeça e os ombros acompanham o ritmo das falas com os pés apoiados. Yume, Lari, Tatsuya e Rosa têm pontos específicos para a boca. Os demais usam as expressões da própria folha. À noite, quem já tinha uma pausa programada se recolhe sob uma pequena lua.

## Criaturas e guardiões

As 53 espécies, incluindo os 18 guardiões, usam as poses originais de cada direção. O desenho articula cabeça, tronco e base a partir do tempo restante da ação. O peso muda o recuo dos guardiões de pedra. Nadadores oscilam lateralmente e as criaturas aladas alternam entre batida e planeio. Na derrota, o brilho alado sobe, o fragmento pesado cai e os respingos voltam ao piso.

As pontas junto ao símbolo da espécie se aproximam no preparo. Nos botes e disparos laterais, o símbolo acompanha o lado do lançamento. Nas áreas, o sinal aparece nos dois lados. O anel de selos de fase cede espaço ao sinal durante o golpe. As marcas de piso e a barra de tempo continuam indicando o perigo mesmo sem partículas. O movimento reduzido desliga as flexões adicionais e os deslocamentos ambientais.

A simulação mantém o disparo na entrada do golpe e a aterrissagem do salto aos 220 ms. Dano, atordoamento e derrota continuam a interromper a pose de preparo. Nenhum objeto desenhado altera a posição, o alcance, as áreas de colisão ou os dados salvos.

## Conferência

| Script | Cobertura |
| --- | --- |
| `tests/habitantes308.py` | As 16 rotinas, a estabilidade dos pés, a presença dos objetos e os estados de combate nas 38 fases dos guardiões, com e sem movimento e partículas. |
| `tests/studio305.py` | Variação de quadros e bordas das sequências exibidas pelo ateliê. |
| `tests/live305.py` | Seleção das poses na simulação por estado e direção. |
| `tests/flow.py` e `tests/battle.py` | Preparos dos chefes, colisões, sequências de ataque e defesa. |

Para comparar as silhuetas no navegador, abra [o ateliê](../../tools/preview.html) a partir do servidor local e escolha Moradores, Criaturas ou Guardiões. As folhas ficam nos caminhos originais para que a comparação permaneça disponível.
