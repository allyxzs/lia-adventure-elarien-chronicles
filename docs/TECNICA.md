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
| Interface e áudio | src/ui.js, hud.js, game.css e audio.js. O painel suspende a simulação. Sete faixas instrumentais e uma ambiência em MP3, com transição de volume. Os efeitos WebAudio vieram do jogo fornecido. |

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
- As folhas beasts e lunges usam 6 × 6 células. A folha extra agrega criaturas e mobília. folk reúne moradores. As faces, os 64 ícones e os terrenos são recortados uma vez no primeiro uso. Para indicar perigo, combine nome do golpe, exclamação e perímetro tracejado.
- Confira cada sprite em movimento nos dois sentidos e diante de uma parede clara e outra escura. Em paisagem, confira a ordem dos pés. Em retrato, mantenha os botões fora da área central do combate.

## Edição 3.0

As novas falas estão em [data/scenes.js](../data/scenes.js). A lista de capítulos mantém a sequência do enredo separada das expedições. As duas saídas opcionais têm requisitos próprios em src/interaction.js. O marcador no mapa procura a saída de campanha pelo requisito da passagem. A rota indicada é uma direção em linha reta e pode exigir contornar obstáculos.

O registro em src/expedition.js calcula a porcentagem pela soma dos objetivos, com arredondamento para baixo. A pesca concede as três espécies antes de sortear repetições. O preparo de Mel solar consome uma escama e um Orvalho. Os prêmios da Curadora e dos sinos usam marcadores individuais. O save mantém o formato 2. As opções de dificuldade e flashes recebem valores padrão na ausência de configuração. Projeções, tempo de Convergência e dano parcial de monstros são transitórios.

### Arte e som

Os 73 arquivos fornecidos em sprites/ continuam intactos. Os ícones de instalação usam a imagem original da coruja em assets/owl-transparent.png. As cinco folhas adicionadas em assets/v3 foram produzidas para o projeto com geração de imagens assistida por IA, recortadas e organizadas em grades com transparência. A orientação dos índices é da esquerda para a direita e de cima para baixo.

| Folha | Organização e uso |
|---|---|
| mare.webp | 4 × 4. Duas linhas para Iara e Dário. Nas duas últimas, repouso, preparação, golpe, dano, movimento e queda do Bordador. |
| greet.webp | 6 × 6. Saudações na ordem de folk, alternadas com a expressão neutra. |
| cast.webp | 6 × 4. Sylwen, Kael, Lysera, Nerion, Aelora e Vaelthar. Fileiras de passada, conjuração, impacto e queda do eco. |
| down.webp | 6 × 6. Queda na ordem das 36 criaturas de beasts. |
| strike.webp | 4 × 5. Seis pares de preparação e ataque, seguidos das oito quedas das criaturas de extra. |

As cinco novas faixas score0 a score4 em MP3 são trechos de uma composição instrumental original gerada para a atualização com o Sound da OpenAI e preparada com FFmpeg. As quatro primeiras atendem às regiões das águas, cristais, Auralis e terras esquecidas. A última assume a música assim que o guardião detecta o grupo. O tema da vila e o da noite continuam nas terras iniciais e ancestrais. Aviso, água e esquiva usam síntese Web Audio.

### Instalação e manutenção

O navegador só registra sw.js ao solicitar a cópia offline. O escopo relativo mantém os arquivos deste jogo separados de outros projetos no mesmo domínio. A instalação baixa até seis recursos de cada vez, prepara um cache por revisão e conserva a versão ativa se o download falhar. As requisições de intervalo das faixas usam respostas parciais. O service worker não armazena progresso.

Após editar um arquivo usado no jogo, execute `node tools/offline.cjs`. Inclua offline-list.js no commit. O teste estático compara a lista e a revisão com o conteúdo dos arquivos. O diretório raiz continua pronto para servir por HTTP sem instalar pacotes.

## Elarien Reforged · 3.0.2

- O carregador registra os recortes por demanda. A abertura carrega o chão da vila. A seleção do arquivo e o início direto aquecem os outros quatro fundos com deduplicação. Se faltarem, a área permanece desenhada em ladrilhos. Rode `node tools/offline.cjs` após alterar arquivos do jogo.
- A simulação mantém um golpe ativo em `runtime.swing`. A idade cruza o tempo de contato uma vez, renderização e colisão usam o mesmo instante. Trocar de área ou de protagonista cancela o golpe pendente. O manifesto em `src/heroes.js` dirige a [prévia](../tools/preview.html).
- O seguimento testa o segmento dos pés antes de recorrer à busca de caminho com orçamento de nós. A coruja usa interpolação no tempo. A trama das rotas fica em `data/field.js` e o motor em `src/field.js`. No save de versão 2, as chaves `side.oficio_*` indicam pista lida, encontro resolvido e entrega concluída. Chave ausente indica rota nova.
- Para a cópia autônoma, execute `node tools/portable.cjs destino.html` com um nome livre. O gerador incorpora áudio, scripts, atlas, fundos e galeria a partir da lista offline. O HTML é grande e não instala um service worker. A origem file pode ter armazenamento distinto por navegador e caminho. Exporte o save antes de mover a cópia.
