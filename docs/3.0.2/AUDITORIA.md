# Auditoria de Elarien Reforged · 27/12/2026

Base [e0c8e87](https://github.com/allyxzs/lia-adventure-elarien-chronicles/commit/e0c8e87e83728e8320a8a6923c952c12506cf8b3). O anexo e o index.html têm SHA-256 idêntico, 5fa9a3710db5c1f75b9522e085098aed300c073fc6c507c494e8a0d347419685. São entradas da aplicação estática. Exigem os scripts, folhas e arquivos de áudio do repositório. A 3.0.1 conservou o motor 3.0 e atualizou recursos visuais. A integração parte da versão com os recortes corrigidos.

## Reprodução na base

Rodamos validate.py, audit30.py, browser.py, expedition.py e offline.py em uma cópia separada da 3.0.1. Os cinco passaram com Python e Chromium sem janela no Linux. A rota acelerada chegou aos dois epílogos e o ensaio isolado de exploração recuperou 100%. A tela inicial ficou utilizável aos 169 ms no teste offline local. Foram 13.588.448 bytes registrados pela sonda de abertura. A vila registrou 60 FPS em 1200 × 785 e 390 × 844, com percentil 95 de 16,7 ms. Os testes usam toque e controle emulados.

## Inventário e prioridades

903 arquivos em assets, sem blobs idênticos nessa pasta, e 73 em sprites. O carregador registrou 1.250 entradas, incluindo as 806 imagens de origem e recortes. A soma de dimensões de todas as entradas daria 120.513.352 bytes RGBA. Isso não mede memória residente. Os seis atlas e grades complementares são requisitados juntos. O manifesto offline 3.0.1 contém 216 recursos.

| Gravidade | Como reproduzir ou localizar | Encaminhamento |
|---|---|---|
| P0 | Nenhum bloqueio global reproduzido nas duas campanhas. | Exigir repetição das rotas após a integração. |
| P1 | Soltar ataque e inspecionar o alvo ou os projéteis antes do primeiro update. O teste antigo de magia exigia um tiro instantâneo. | Reservar o acerto para o evento da animação e cancelar o golpe ao mudar de área. |
| P1 | Atrair Mel por uma quina ou correr para longe dela. updatePet interpola a investida sem a caixa dos pés e troca a posição a 460 px. A outra heroína salta a 420 px. | Navegação com teste de segmento e retorno seguro. |
| P2 | Atacar ao norte e ao sul após andar para a direita. attackSprite usa o último lado para os dois ataques. | Sequências verticais próprias e testes de direção. |
| P2 | frameFor reaproveita caminhada na corrida ao norte. actionPose alterna poses únicas. Lari tem quatro quadros por direção de ataque. | Compor movimentos direcionais e publicar as limitações do catálogo. |
| P2 | battlePose tem 36 pares de golpe e queda e seis pares extras de preparação e golpe. stepped recorta a parte inferior do corpo. Nem toda família tem ciclo desenhado de dano e recuperação. | Separar movimento por família e reação visual por estado. |
| P2 | Em walkNPCs, moradores seguem uma senoide horizontal e lojistas permanecem parados. | Rotinas locais que param ao aproximar a jogadora e preservam a interação. |
| P2 | Alterar a distância da coruja após um mergulho. A posição salta instantaneamente ao ombro. | Retorno contínuo, pouso e busca local. |
| P3 | A tela inicial e os créditos mostram 3.0, o título da aba mostra 3.0.1. O mapa ordena ícones em uma serpentina. | Unificar a identificação e localizar as áreas no mapa regional. |
| P3 | O CI só chama a validação estrutural. A depuração da instalação offline exige testar uma atualização real. | Incluir Chromium e testar a troca de revisão. |

A galeria usa imagens com carregamento tardio. O histórico de extração automática é um workflow manual da 3.0.1. Não há necessidade de executá-lo para esta distribuição. Os testes antigos de importação, foco, duas entradas simultâneas, transições, travessia e colisão foram mantidos como referência.
