# Auditoria de partida

Referência oficial eac6c71798425ace70cb79a3ebb34de9a3a4389b. A cópia de controle foi executada separadamente da branch de desenvolvimento. O ponto de entrada é index.html. A distribuição histórica em game/ e os originais em sprites/ ficam fora da edição. Consulte os relatórios [3.0.3](../3.0.3/RELATORIO.md) e [3.0.4](../3.0.4/RELATORIO.md).

## Levantamento

A enumeração no navegador encontrou 32 mapas da campanha, Várzea e Avesso, dez salas, 70 personagens presentes nas definições, 53 tipos de inimigos, 18 sequências de guardiões, 34 pedidos e 87 itens. Ecos, arenas e espaços secretos associados a esses mapas não contam duas vezes. Veja [cenas, atores, objetos e rotas](baseline/cenas.json) e [dimensões, famílias, recortes e uso no cache](baseline/inventario.csv). A presença no inventário indica forma de distribuição. A execução de cada quadro exige uma verificação separada.

- Os cinco primeiros mapas usam imagens amplas com recortes animados. Muitas regiões seguintes usam ladrilhos de borda ortogonal, faixas retangulares e poucas referências verticais. A pedra de Auralis, o carpete da Biblioteca e o patamar do Coração evidenciam a repetição. Os interiores repetem a posição da mobília. Na Ponte, o desenho do convés ocupa y de 428 a 652, dentro de uma faixa transitável de 300 a 780.
- Em drawNPC, os índices 6 a 35 andam por deformação de um quadro frontal. Rosa e Íris usam o mesmo índice 7, Ciro e Otto o 19. Há falas da expansão que apontam para o retrato de outro morador. A coruja pode acompanhar a cabeça durante trocas de pose e precisa de ancoragem por quadro. A esquiva usa inclinação global.
- As folhas de ataque e derrota dos guardiões convivem com corpos deslocados durante o golpe, sprites de poucos blocos no templo e quadros frontais sem ciclo nas fichas do bestiário. Os avisos ocorrem antes da fila de profundidade e podem ficar sob objetos altos.
- O desenho já utiliza nearest-neighbor, sombras e recorte sob demanda. A função local inFrame é chamada antes da inicialização quando propsOnly é falso e há obstáculos. A referência não ativou esse caminho. Os dois eixos da câmera podem começar entre pixels em telas ímpares. A CPU e a memória devem ser medidas com os novos atlas.

## Protocolo

O roteiro de 3.0.4 passou em Chromium 158 antes da edição, inclusive as duas variantes de upgrade, campanha acelerada, retorno offline, toque simultâneo e HTML independente. A primeira tentativa de inicializar o navegador falhou por falta do executável no caminho do sistema. A repetição usou o executável de Chromium 158. O inventário original tem 227 recursos e 64.874.013 bytes. A medição de 180 intervalos por cenário deu 59,3 a 60 FPS e p95 de 16,7 a 16,8 ms. Três voltas aceleradas não registraram falhas de imagem.

As 44 imagens WebP em baseline foram exportadas do canvas em Chromium com posição, tempo e entrada de área controlados, sem recortar elementos da cena. Não incluem o HUD em HTML. Para reproduzir, use o script tests/capture305.py a partir da raiz da versão desejada, com diretório de saída vazio. A avaliação humana deve considerar que uma vista não mostra todos os cantos do mapa.
