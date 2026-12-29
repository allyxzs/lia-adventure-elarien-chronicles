# Elarien Evolution · Plano de integração local

Base somente para leitura em 96a10dcc36c85a9c65b0c83634e308273e5fcc41, conferida contra os 1.173 arquivos do ZIP da 3.0.2. A entrada é index.html na raiz. Nenhuma edição de game, sprites ou atlas de origem. A entrega é local, sem envio ao GitHub.

## Papéis e limites

A direção coordena a arquitetura, a renderização, os moradores, o roteiro, o vínculo, a câmera, a interface, o controle, o save e a revisão dos 28 papéis. Três agentes do Codex trabalham em paralelo. Mundo cuida de atmosfera e som em weather, lighting e audio. Gestos cuida das protagonistas, de Mel e da coruja em heroes, animation e companions. Batalha cuida de IA, chefes e efeitos em combat, encounters e flow. A direção faz as ligações no ciclo e integra os lotes em ordem. Os testes usam perfis temporários. O ambiente não possui Claude Code.

| Etapa | Mudança | Critério de integração |
|---|---|---|
| A | Backup, auditoria, capturas e guarda | Oito suítes da base, doze capturas e referência de integridade |
| B | Luz, cenário, profundidade e som | Guarda, cache, clima e renderização |
| C | Estados, reações e companheiros | Ciclos e contato já existentes preservados |
| D | Combate e inimigos | Colisão, impactos e habilidades |
| E | Mundo vivo, vínculo e momentos | Jornada opcional concluível com retorno ao save |
| F | Menus, HUD, mochila e controles | Navegação, alto contraste, toque e teclado |
| G | Integração e perfis | Campanha, equipamento, offline e migração |
| H | Entrega | Comparativos, relatório, instruções, ZIP e SHA-256 |

## Barreiras

A inicialização usa scripts clássicos em ordem explícita. main continua no fim. Novos módulos declaram funções antes do primeiro quadro. O jogo mantém um único requestAnimationFrame e usa o tempo da simulação. O estado persistente continua em elarien.v2.1 a elarien.v2.3. Toda mudança jogável exige regenerar o inventário offline. A guarda compara hashes de 1.033 arquivos protegidos, presença de 229 funções, tamanhos e ordem dos scripts. Redução acima de 15% exige revisão. A guarda complementa o teste em navegador e não determina equivalência funcional sozinha.
