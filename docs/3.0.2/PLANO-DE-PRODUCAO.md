# Operação Elarien Reforged

Integração em release/3.0.2. Quatro frentes de execução com funções agrupadas. O diretor é responsável pelos pontos de integração de index.html, pela resolução de trechos de arquivos compartilhados e pelo inventário offline.

| Função | Frente e dependência | Escopo | Critério verificável |
|---|---|---|---|
| 00 Direção | Integração | Git, plano, contratos | Preservar originais e reunir os resultados em uma PR |
| 01 Auditoria | Integração | docs/3.0.2, baseline302 | Comparar HTML e rodar cinco suítes |
| 02 Motor | combat, após 01 | physics, update, world | Movimento seguro e transições sem resíduo |
| 03 Gameplay | combat, 02 + 05 | combat, encounters | Um evento de impacto por ação |
| 04 Arte | hero, após 01 | Guia e prévia | Conferir recorte e transparência |
| 05 Heroínas | hero, 02 + 04 | animation, heroes, desenho das heroínas | Quatro direções e sincronia de impacto |
| 06 Moradores | Integração, 02 | walkNPCs, drawNPC | Rotina sem afastar interlocutor da missão |
| 07 Criaturas | combat, 02 | IA e desenho de inimigos | Avisos e janelas de reação |
| 08 Mundo | world, 04 | lighting, ambientação e mapas | Conferir passagem e leitura nos 44 ambientes |
| 09 Companhia | Integração, 02 | companions, seguimento em update | Desviar de quinas e conservar troca |
| 10 RPG | world, 08 | field, items, expedition | Objetivos acessíveis e recompensas únicas |
| 11 Interface | Integração, 03 + 08 | UI, HUD, CSS, mapa | Leitura em seis dimensões |
| 12 Distribuição | Integração, 02 | loader, cache e saves | Atualizar cache e reabrir progresso |
| 13 QA | Revisão da integração | tests | Repetir jornadas e registrar as condições de cada ensaio |
| 14 Publicação | Integração, 13 | README, histórico, relatório e PR | Evidências do build testado |

A simulação controla o instante do impacto de runtime.swing. A animação lê sua direção, idade e instante ativo. Os objetivos novos têm IDs próprios e preservam os índices antigos. Os controles, a IA e a animação compartilham o relógio do jogo. Dados permanentes permanecem no formato de gravação 2. As etapas de produção usam os worktrees hero, combat e world. A revisão executa os testes na árvore integrada, separada dessas três cópias.
