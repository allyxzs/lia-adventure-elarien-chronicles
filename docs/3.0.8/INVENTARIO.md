# Inventário visual da 3.0.8

O [catálogo físico](ORIGENS.csv) identifica 920 imagens pelo arquivo, dimensões, série e recorte. Há 801 entradas associadas a atlas, 52 recursos diretos do pacote offline e 67 origens fora desse pacote. O ZIP preserva as origens. A [matriz de reprodução](MATRIZ.csv) descreve cada combinação de sujeito, ação e direção, com tempos, quadro de contato quando aplicável e link para o ateliê.

| Conjunto | Sujeitos | Sequências | Posições amostradas | Trabalho da edição |
|---|---:|---:|---:|---|
| [Lia e Lari](protagonistas.webp) | 2 | 68 | 378 | Apoio da passada, mechas e retorno dos braços |
| [Viajantes](viajantes.webp) | 4 | 224 | 1.664 | Articulações, técnicas, roupa e quatro vistas por ação |
| [Coruja e Mel](companheiros.webp) | 2 | 41 | 165 | Uso na abertura, pouso e seguimento verificados |
| [Moradores](HABITANTES.md) | 70 | 783 | 3.132 | Ofícios, gestos, saudações e objetos de trabalho |
| [Criaturas comuns](criaturas.webp) | 35 | 1.404 | 5.616 | Locomoção, ameaça, golpe e reação |
| [Guardiões](guardioes.webp) | 18 | 720 | 2.952 | Sinais e recuperação nas fases de combate |
| [Cenário](objetos.webp) | 20 | 20 | 204 | Seis sequências novas e revisão das anteriores |
| [Objetos](animados.webp) | 13 | 13 | 78 | Ciclos preservados e testados |
| Total | 164 | 3.273 | 14.189 | |

As posições da matriz são amostras da reprodução. Um quadro pode combinar recortes, articulações, sombras e traços gerados durante o jogo. A coluna de variação conta quantas imagens distintas o teste encontrou em cada sequência. Os totais incluem sequências preservadas e quadros compartilhados.

## Folhas incluídas na distribuição

- [Grupo](../../assets/v307/grupo.webp) contém quatro linhas de quatro células de 96 × 112. As linhas seguem a ordem Luccas, Dani, Alice e Julia. Os tons de pele de Luccas e Julia e o desenho de Dani partem dos mesmos pixels aprovados.
- [Lia e Lari](../../assets/v3.0.5/characters/actors.webp) usam 378 células. [Coruja e Mel](../../assets/v3.0.5/companions/friends.webp) usam 165.
- [Moradores](../../assets/v3.0.5/npcs/) usam quatro folhas e 1.120 células. [Criaturas e guardiões](../../assets/v3.0.5/enemies/) usam 745 células em quatro folhas.
- Os atlas anteriores continuam em [v2](../../assets/v2/) e [v3](../../assets/v3/). O mapeamento está em [data/atlas.js](../../data/atlas.js).

A comparação Git com f60ef69 não aponta mudanças em assets. A atualização ocorre na composição e no movimento dentro do jogo. Os testes de borda e variação localizam defeitos objetivos, mas não avaliam sozinhos anatomia, intenção ou naturalidade.
