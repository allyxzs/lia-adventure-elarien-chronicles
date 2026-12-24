# Arquitetura e direção de arte

## Aplicação estática

O index.html reúne o palco, os painéis acessíveis por botões e a galeria original. Os scripts clássicos em modo estrito compartilham o ambiente léxico da página. A ordem dos scripts importa. Não há empacotador na inicialização.

| Responsabilidade | Implementação |
|---|---|
| Ciclo, janela e entrada | src/core.js, main.js, input.js. requestAnimationFrame, delta máximo de 50 ms, captura de ponteiro por identificador. |
| Estado | src/state.js separa a jornada serializável de objetos transitórios como câmera, inimigos e tiros. |
| Mapa e física | data/areas.js, awakening.js e src/world.js, physics.js. Posição medida nos pés, caixa com 12 px de cada lado, 6 acima e 4 abaixo. Passos por eixo, busca de ponto livre e verificação de linha de visão. |
| Roteiro | src/story.js, interaction.js, campaign.js e data/contracts.js. Flags por área, condições de saída e entregas únicas por pedido. |
| Combate | data/enemies.js e src/combat.js, encounters.js, companions.js, trials.js. Padrões por fase, zonas de perigo, dano, patrulha, alvos e ondas. |
| Progressão | data/items.js. Índice do equipamento, efeito e preço, talentos com pré-requisito e consumíveis. |
| Desenho | src/animation.js, render.js, lighting.js e loader.js. Filas por base vertical, descarte de peças fora da tela e camadas de clima. |
| Interface e áudio | src/ui.js, hud.js, game.css e audio.js. O painel suspende a simulação. Duas faixas instrumentais e uma ambiência em MP3, com transição de volume. Os efeitos WebAudio vieram do jogo fornecido. |

### Ampliação

Para um novo território, inclua o identificador em data/awakening.js com nome, textura, espécies, guardião e planta. As plantas têm células de 160 px, cada uma com dez unidades de 16. A ordem das rotas cria os pares de portais da região ancestral. As áreas herdadas conservam as coordenadas originais. Uma nova rota precisa de posição e símbolo no mapa, pista, pontos de entrada, saída e teste de caminhada. Declare o comportamento de cada novo selo em campaign.js.

Na planta, ~ indica água, # indica muralha, + indica caminho e = indica ponte. S marca fogueira, C marca baú, X marca guardião, e indica criatura e n reserva posição de personagem. Os números de 1 a 3 identificam as pedras. Os demais símbolos são chaves do dicionário decor.

O ID de um pedido é seu índice estável em jobs. Acrescente registros ao fim. O teste de conclusão é uma função do estado. Uma entrega que consome um item precisa declarar o custo. Uma mudança de índices de baús, atos ou pedidos também exige migração de save.

### Salvamento

Cada chave elarien.v2.1 a elarien.v2.3 contém version, state, flags, options e date. Uma cópia válida anterior fica em .bak. Antes de gravar ou importar, o leitor verifica campos numéricos, mapa, inventário, limites dos índices e referências. A leitura tenta a cópia quando o registro principal falha. São aceitos documentos compatíveis com state e flags sem versão ou com versão 1. Não existe maneira de recuperar a antiga variável de sessão perdida.

Não se persistem tiros, quadros de animação, danos parciais aos inimigos comuns nem uma arena em andamento. Os chefes concluídos permanecem derrotados. Em aba privada ou armazenamento cheio, exporte o progresso enquanto a aba estiver aberta.

## Guia visual

- Preserve sprites/ sem recortar ou regravar. O manifesto data/assets.js referencia as cópias de trabalho existentes. tools/atlas.cjs usa Node e sharp para reconstruir as seis páginas WebP e data/atlas.js. O manifesto registra página, origem, largura e altura. As outras folhas em assets/v2 são recursos finais independentes.
- Use a base de 16 px, chão de 96 px e âncora central nos pés. O palco mede 960 × 540 e reduz a largura lógica em retrato. Arredonde a câmera, desative a interpolação e mantenha o aspecto. O navegador pode aplicar escala fracionária em telas pequenas.
- Mantenha o cabelo vermelho de Lia e o marrom ondulado de Lari. Ouro indica magia de Lari, azul e verde identificam a espada e a coruja. As imagens novas de ação possuem oito poses por protagonista em moves. Os seis retratos de emotion têm três expressões cada.
- Use contornos escuros, sombra de contato curta e contraste entre solo e equipamento. Em regiões de pedra, separe o chão violeta das peças claras. Em Lunamar, reserve o turquesa para água e o coral para a costa. Deixe a passagem central livre.
- As folhas beasts e lunges usam 6 × 6 células. A folha extra agrega criaturas e mobília. folk reúne moradores. As faces, os 64 ícones e os terrenos são recortados uma vez no carregamento. Para indicar perigo, combine nome do golpe, exclamação e perímetro tracejado.
- Confira cada sprite em movimento nos dois sentidos e diante de uma parede clara e outra escura. Em paisagem, confira a ordem dos pés. Em retrato, mantenha os botões fora da área central do combate.
