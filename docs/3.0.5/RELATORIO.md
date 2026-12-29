# Lia Adventure 3.0.5 · The Living Canvas

Candidata local de 29 de dezembro de 2026. A branch `release/3.0.5` parte da [3.0.4](https://github.com/allyxzs/lia-adventure-elarien-chronicles/commit/eac6c71798425ace70cb79a3ebb34de9a3a4389b). O ponto de entrada é o index.html da raiz. A cópia portátil funciona sem servidor.

[Auditoria](AUDITORIA.md) · [Direção de arte](ART-DIRECTION.md) · [Materiais](tiles/README.md) · [44 ambientes](AMBIENTES.md) · [Comparador offline](catalogo.html) · [Elenco](ELENCO.md) · [Inventário](INVENTARIO.csv) · [Matriz](MATRIZ.csv) · [Saída dos testes](TESTES.txt)

## O que foi verificado

A base de controle foi exercitada em outra cópia do repositório antes da integração. O inventário físico foi reconferido nessa cópia para excluir três folhas de ensaio encontradas no primeiro levantamento. São 908 arquivos originais em assets e 918 na candidata, incluindo dez WebP adicionais. Nenhum arquivo original de assets, game, sprites, data/assets.js, data/atlas.js ou lia-adventure-jogo.html precisou ser substituído. A campanha e os dados de colisão permanecem na mesma base.

| Verificação | Resultado observado |
|---|---|
| Navegação e mapa | 44 pares de vistas diferentes. Mesmos identificadores, dimensões, entradas, ligações, objetos cadastrados e elenco. Os 44 cenários foram renderizados também em 390 × 844, 844 × 390 e 1366 × 768 com limites de câmera verificados. |
| Campanha acelerada | O painel de expedição após recarregar marcou 44 locais, 32 ecos, dez selos de casas, 34 pedidos, 18 guardiões, quatro circuitos, 51 baús e os demais objetivos completos. Novo Jogo+, duas conclusões, derrota, retomada e pedidos fora de ordem passaram. Nenhum bloqueio apareceu nessas rotas. |
| Combate | Ataque nas quatro direções, contato, recuperação, carga, salto, contra-ataque, barreira, Corte, Prisma, 18 preparações, troca e companheiros. A simulação decide dano e disparo. A arte lê o estado sem repetir esses eventos. |
| Interface e controles | Mochila, mapa, ajustes, busca, foco, atalhos, toque simultâneo, cancelamento e desconexão de controle emulado. Luz, clima, pausa, volume, sombra e três perfis passaram. |
| Progresso | Campanhas em cópias de 2.0, 3.0, 3.0.1, 3.0.2 e 3.0.4, seguidas de atualização, leitura e nova gravação sem rede. O teste usa perfis descartáveis. Nenhuma partida pessoal foi acessada. |
| Instalação e portátil | Cache atualizado, áudio parcial e retorno offline nos 44 ambientes. O HTML autônomo de 106.458.194 bytes abriu em perfil Chromium sem rede, renderizou todos os ambientes, salvou no templo e retomou após recarregar. |
| Folhas novas | 2.408 células endereçadas. Todas com conteúdo, margem transparente e arquivo no inventário offline. Os espaços de alinhamento no fim das grades das protagonistas e dos companheiros não são quadros. |
| Ateliê | 3.043 sequências por ação e direção, 12.455 quadros exibidos com reutilização de poses. Nenhuma trilha estática, vazia ou tocando a borda da área de teste. A variação de pixels pode incluir um efeito, movimento de tecido ou mudança de posição. |
| Integração | Teste do seletor do jogo com estados dirigidos de 2.124 combinações de espécie, ação e direção, 543 quadros das protagonistas e dos companheiros, 197 referências de pouso de Lia e desenho dos 70 moradores. O comparador abriu os 44 pares sem rede nas duas distribuições. |

As 21 execuções do roteiro de regressão e empacotamento terminaram com código zero. Os três testes adicionais de atlas, ateliê e integração passaram separadamente. A captura, a gravação de GIFs e o catálogo também foram executados. A primeira inspeção do ateliê encontrou 66 ciclos de repouso de costas sem variação. O movimento da barra bordada foi corrigido. A revisão do javali removeu restos de fundo e um fotograma duplo da fonte, e a dos interiores reposicionou os vitrais. Um teste novo esperava 205 âncoras por engano. A folha e os metadados de Lia contêm 197 e agora são conferidos entre si.

## Desempenho

Perfis limpos em navegador sem janela e servidor HTTP local. Cada cenário usa 180 intervalos de requestAnimationFrame. A coluna p95 mostra o tempo em que 95 de cada 100 intervalos de quadro terminaram. As colunas de FPS indicam médias de uma execução. As [medidas anteriores](baseline/medicoes.txt) fornecem uma referência, sem controle estatístico de variações de carga.

| Cena e perfil | Janela | Chromium 158 · FPS | p95 ms | Firefox 153 · FPS | p95 ms |
|---|---|---:|---:|---:|---:|
| Vila · Equilibrado | 1920 × 1080 | 58,4 | 16,8 | 60,0 | 17,16 |
| Floresta · Máximo | 1366 × 768 | 59,7 | 16,7 | 60,0 | 17,18 |
| Lago · Equilibrado | 768 × 1024 | 60,0 | 16,7 | 60,0 | 17,20 |
| Vila · Economia | 390 × 844 | 58,7 | 16,8 | 59,7 | 17,16 |
| Porto · Máximo | 844 × 390 | 60,0 | 16,7 | 60,0 | 17,16 |

- No título, o botão de início estava disponível em 342 ms no Chromium e 863 ms no Firefox. A última imagem observada nesse ponto terminou em 206 e 678 ms, respectivamente, com 36 e 38 requisições de imagens. Os fundos carregados depois ficam fora dessa contagem. O resultado local não prevê a latência do Pages.
- O cache cresceu de 227 recursos e 64.874.013 bytes para 244 e 79.402.643 bytes. Os dez WebP ocupam 14.432.412 bytes. A pasta assets completa ocupa 115.688.640 bytes. O [teste de atlas](TESTES.txt) informa dimensões e bytes por arquivo. Folhas carregadas e recortes materializados sob demanda consomem memória adicional.
- No Chromium, o heap JavaScript medido passou de 7.971.764 a 11.290.372 bytes em 132 trocas aceleradas, com 100 atualizações de 50 ms por troca. O jogo terminou ativo, sem imagens ausentes nem partículas acumuladas. A diferença inclui caches e objetos ainda não coletados. O teste não mede toda a memória gráfica nem exclui vazamento em sessões de horas.
- A meta de 60 FPS foi alcançada em algumas cenas. Ficou abaixo dela, por exemplo, a vila em Full HD no Chromium. Tablet, celular e controle são emulados. Safari, aparelhos físicos, temperatura e consumo de bateria não foram medidos. O Firefox passou pelos testes de interface e desempenho. A campanha, o cache e o portátil foram exercitados no Chromium.

## Evidência e limites artísticos

| Praça | Batalha |
|---|---|
| ![Praça](interface/vila.jpg) | ![Batalha](interface/combate.jpg) |
| **Mapa regional** | **Conversa** |
| ![Mapa](interface/mapa.jpg) | ![Yume](interface/yume.jpg) |

[Retrato](interface/retrato.jpg) · [Paisagem](interface/inicio-paisagem.jpg) · [Diário](interface/diario.jpg) · [Mochila](interface/mochila.jpg) · [Ajustes](interface/ajustes.jpg) · [Lia](lia.gif) · [Lari](lari.gif) · [Lago](lago.gif) · [Guardião](guardiao.gif)

O catálogo usa uma vista controlada por ambiente. Os GIFs são recortes do canvas a 16 quadros por segundo, com dois passos de simulação por quadro. O roteiro posiciona o grupo, inicia os combos e ajusta a vida do Guardião para mostrar a segunda fase. A interface HTML está nas capturas de tela. A revisão visual usou as vistas, pranchas, ateliê e amostras em movimento. A inspeção dos 12.455 quadros foi automatizada. Ainda cabe aprovação artística humana das transições, inclusive das combinações raras de pouso com golpe, esquiva e mudança de rumo.

A produção conserva o trabalho original e combina novas poses com derivações e desenho por código. Não houve redesenho manual integral de cada fotograma. Aceleração, frenagem e contra-ataque de Lia usam o ciclo de deslocamento ou a trilha de ataque com temporização própria. A saudação da protagonista usa o gesto de interação. Barreira e Prisma de Lari usam conjuração e efeitos sobrepostos. Não existe estado autônomo de atordoamento das protagonistas na lógica de combate desta base. O desenho de reação usa dano. A coruja expressa surpresa e interesse por sinais sobre o voo. Os moradores compartilham perfis espelhados e alguns retratos do núcleo foram mantidos. Ataques verticais das 45 espécies das páginas poses0–2 podem compartilhar a pose lateral com efeito direcionado. Os ciclos de repouso dos dois slimes e do Guardião Ancestral mantêm o corpo-base com deslocamento vertical. Esses são os pontos a avaliar se a aprovação exigir poses inteiramente independentes.

## Como reproduzir

Na raiz, com Node, Python 3.12+, Playwright, Pillow e Chromium. Para o segundo navegador, instale o Firefox do Playwright e defina CHECK_FIREFOX=1. A variável CHROMIUM aceita o caminho de outro executável. Use um clone com histórico completo para os testes de migração.

```bash
node tools/offline.cjs --check
for nome in integrity validate battle expedition reforged browser offline flow garden motion weather interface303 visual304 visual303 atlas305 studio305 live305
do
  python3 "tests/$nome.py" || exit 1
done
python3 tests/audit30.py --verify
python3 tests/upgrade.py
python3 tests/upgrade.py --from302
python3 tests/upgrade.py --from304
python3 tests/performance303.py
node tools/portable.cjs ../teste-305.html
python3 tests/portable303.py ../teste-305.html
```

O portátil exige destino novo. Os testes visual303 e visual304 atualizam as capturas de interface da 3.0.5. Para gravar outras vistas use `python3 tests/capture305.py ../vistas-novas` em pasta vazia. Para refazer as evidências da edição, use `python3 tests/studio305.py --record`, `python3 tests/reels305.py` com FFmpeg e `python3 tools/catalog305.py`. Um caminho adicional no último comando gera o comparador autônomo. Para reconstruir as folhas, os geradores actors305.cjs e creatures305.cjs usam sharp 0.35.6. folk305.cjs usa @napi-rs/canvas 1.2.1 e ImageMagick. Atualize o inventário e o cache após mudanças. A execução normal usa as folhas prontas.

## Histórico e publicação

Os doze commits locais organizam a auditoria, as decisões de arte, os pisos, os mapas, os interiores, as protagonistas e companheiros, os moradores, as criaturas, o ateliê, a integração, a distribuição e a verificação final. A implementação e os testes se sobrepuseram. Os commits intermediários agrupam o trabalho por assunto e não representam doze builds aprovadas separadamente. O módulo de pisos inclui os desenhos das salas e das regiões. As capturas e o catálogo registram a revisão posterior.

O pacote inclui um bundle incremental da branch, aplicável a um clone que contenha a base eac6c71, além da árvore de trabalho e do HTML portátil. Nenhum push, merge ou deploy foi realizado na preparação. Antes de publicar, verificar a ponta remota de main, conferir os testes da candidata e obter aprovação do responsável pelo repositório.
