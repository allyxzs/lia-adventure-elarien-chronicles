# Changelog

## 3.0.2 — Elarien Reforged · 27/12/2026

- Duas folhas com 72 poses em 12 sequências, ateliê com 14 trilhas de movimento, corridas direcionais e novos golpes verticais de Lia.
- Golpes com preparação, impacto e recuperação. A esquiva precisa abre o contra-ataque de Lia. A técnica de Lari cria uma barreira. A apresentação de chefes pode ser pulada com a interação.
- Rotinas de moradores, retorno gradual da coruja, navegação das companheiras, detalhes de água, luz e interiores.
- Oito rotas de ofício, seis encontros com animais, dois mecanismos, dois atalhos e dez consumíveis. O diário conserva os 34 pedidos anteriores e contabiliza as rotas separadamente.
- Mapa com seleção e confirmação de viagem, alertas de combate e opção de alto contraste. Pré-carregamento de quatro terrenos ao selecionar a partida.
- Testes de navegador no CI e verificação de retomada de partidas históricas sem rede. [Resultados e limites](docs/3.0.2/RELATORIO-FINAL.md)

## 3.0.1 — Limpeza completa de sprites · 26/12/2026

- Limpeza completa dos sprites de personagens, inimigos, árvores, casas, cercas, poço, moinho, loja e demais objetos: 979 arquivos auditados (assets/, sprites/, game/ e atlas em assets/v2/), 414 arquivos tratados.
- 88 folhas e sprites que tinham fundo branco (ou preto, em dois retratos) agora têm fundo transparente, com o fundo removido por flood fill a partir das bordas e os brancos internos da arte preservados.
- Pontinhos brancos isolados removidos: a auditoria final encontrou zero pontinhos isolados nos sprites tratados. Franja branca de borda removida em duas passadas conservadoras, sem deformar a arte; o resíduo medido é branco legítimo da arte (brilho dos portais, presas e pelagem, penas).
- Mapas de chão, cenários completos, tiles e artes de tela foram preservados com fundo, porque chão não é sprite.
- Cache offline regenerado e validação estrutural verde (44 ambientes, 70 atores, 34 pedidos, 77 itens, 806 imagens de origem).

## 3.0 — Edição Completa · 25/12/2026

- **A costura da manhã** liga o fio vermelho de Yume, o sino de Mel e as escolhas de Nerion a duas conclusões. As cenas podem ser puladas.
- A Várzea dos Sinos, Iara, Dário e as Ilhas do Avesso trazem atalhos, reflexos e o Bordador de Sal. O diário acompanha 44 locais, 51 baús, 34 pedidos e os demais objetivos de Expedição.
- O Lago oferece três capturas. A botica usa escamas. O Museu de Auralis recebe dez selos de interiores e entrega três prêmios.
- Convergência, ecos dos aliados, três dificuldades, investidas terrestres, teias e afinidades revistas mudam o combate. Os avisos de ataques incluem linhas e nomes.
- Novos quadros de cumprimentos, passadas, golpes, impactos e quedas. Trilha por região, tema de combate com guardiões e novos efeitos.
- Suporte a gamepad padrão, redução de flashes, telas de início, derrota e créditos revistas. Instalação e cópia offline opcionais.
- Correções de consistência dos saves 2.0, destinos de Jardins e Porto, posições de encontro e interrupção da costura do Bordador. Recortes dos atlas sob demanda.
- [Validação, medições e limites conhecidos](docs/VALIDACAO-3.0.md).

## 2.0 — The Awakening of Elarien • candidata de 24/12/2026

- O Grande Portão passa a ligar Auralis ao subsolo. A campanha chega ao Coração de Elarien, com escolha em Lunamar, epílogo e créditos.
- Os 19 territórios anteriores recebem 13 novas áreas principais e dez interiores. O mapa acompanha as descobertas e o Cartógrafo libera a viagem rápida.
- Lia e Lari ganham ações de combate, técnicas e talentos. Mel acompanha Lari além dos Campos. O diário registra 34 novos pedidos.
- O pós-jogo oferece reencontros, dois guardiões opcionais, quatro circuitos e Novo Jogo+.
- Três arquivos locais com cópias, importação e exportação substituem a sessão em memória.
- Código extraído do HTML, imagens agrupadas em atlas e controles por ponteiro. Testes em Chromium e catálogo em docs/.
- Cura por poção corrigida, localização de 13 ecos revista e testes ampliados para as entregas, chefes opcionais e circuitos.
- A validação de duração e as animações direcionais completas seguem abertas. Consulte docs/VALIDACAO.md.

## 1.0.0 — 2026-12-21
- Publicação completa do Lia Adventure: Elarien Chronicles no GitHub.
- Jogo jogável no navegador via GitHub Pages (`index.html` + `assets/`).
- Sprites e mapas originais da criadora em `sprites/`, protótipo inicial em `game/`, ferramentas em `tools/` e prints de correções em `correcoes/`.
- README detalhado com GIF e prints reais, validação automática em `tests/` e CI.

## Antes da publicação
- Protótipo jogável local criado a partir dos sprites originais (dezembro de 2026).
- Áreas da Vila do Pôr do Sol, Floresta Sussurrante e Templo de Elarien, com Yume, Tatsuya e a coruja companheira.
- Lari e a ovelha Mel entram no Mapa 2, com troca de personagem.
- Expansão "O Despertar dos Três Faróis" verificada por simulação.
