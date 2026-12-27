# Elarien Reforged · 3.0.2

27 de dezembro de 2026 · [PR de integração nº 1](https://github.com/allyxzs/lia-adventure-elarien-chronicles/pull/1) · [Alterações completas](https://github.com/allyxzs/lia-adventure-elarien-chronicles/pull/1/files) · [Verificações no GitHub](https://github.com/allyxzs/lia-adventure-elarien-chronicles/pull/1/checks)

## O que muda para quem joga

Lia pode antecipar um ataque, esquivar no contato e revidar. Lari protege a dupla com a barreira da técnica. O golpe recebe direção ao começar e só atinge o alvo na janela ativa. A nova leitura de fraquezas dá um motivo para trocar de heroína. A coruja pousa em movimento e se aproxima de pistas. Mel e a segunda heroína procuram desvios. Moradores patrulham, trabalham e descansam perto de seus pontos de interação.

Os 34 destinos externos e dez interiores foram preservados. A ambientação recebeu detalhes de piso, bandeirolas, iluminação e superfície aquática conforme o cenário. O mapa ilustra os caminhos e exige confirmar a viagem. O diário incorpora [oito rotas](../CATALOGO.md#rotas-de-ofício), seis encontros de fauna e dois mecanismos. A conclusão abre dois atalhos e distribui dez consumíveis. A Expedição passa a contar essas oito rotas. Um save antigo a 100% pode apresentar novas tarefas ao abrir o diário.

A versão usa 70 atores de mapa, 34 pedidos tradicionais, 87 itens, 53 definições de inimigos com afinidade e 806 entradas na lista de imagens de origem. As oito rotas têm contador próprio. Os seis encontros de fauna usam espécies do projeto e não aumentam a contagem de inimigos. Não foram adicionados novos mundos principais, protagonistas ou finais.

## Produção e revisão

O [plano](PLANO-DE-PRODUCAO.md) distribui 15 funções entre as frentes. A integração coordenou a auditoria, o cache, os controles de interface, os moradores, os companheiros e a publicação. A frente hero produziu folhas, animação e ateliê. A frente combat tratou de colisão, sincronização, IA e feedback. A frente world trabalhou em rotas, recompensas e ambientação. A revisão audit_release investigou a migração de saves e a troca de cache. A integração resolveu a espera da ativação e repetiu as suítes.

[Auditoria inicial](AUDITORIA.md) · [Direção de arte e cobertura por personagem](DIRECAO-ARTISTICA.md) · [Histórico de commits](https://github.com/allyxzs/lia-adventure-elarien-chronicles/pull/1/commits)

| Commit na branch | Entrega |
|---|---|
| d2cbdde | Base 3.0.1, auditoria e plano |
| 13a6a84 | Seguimento e rotinas |
| 9d846f3 | Conteúdo de campo, itens e atalhos |
| a3a1570 | Combate e testes de campanha |
| b5a55be | Ambiente e interiores |
| 1d7122a | Folhas de Lia e Lari |
| 6f9650b | Mapa, interface, cache e saves históricos |
| b1ac128 | Imagens reais, teste visual e gerador portátil |
| 6127ad1 | CI com Chromium |

A PR reúne a branch release/3.0.2 e a main. A aprovação do proprietário está condicionada ao CI verde. O status atualizado e os commits de documentação constam nos links acima.

## Evidência visual

As folhas heroes e gestures têm 36 células cada. São 72 quadros em 12 sequências desenhadas, com 14 trilhas ao contar duas direções espelhadas. As corridas das duas protagonistas usam seis quadros. Lia tem ataques verticais novos e golpes laterais das folhas existentes. Lari mantém as quatro direções de conjuração. Há novas sequências frontais de coleta e queda para ambas. A caminhada usa arte existente. Os NPCs e oponentes ganharam mudanças de comportamento, postura, movimento e resposta visual com os sprites já disponíveis. Os chefes têm aviso, entrada pulável e feedback de fase. A atualização não substitui todas as folhas de criaturas.

A coluna esquerda vem da 3.0.1 e a direita da 3.0.2. Os quadros saíram de renderizações do jogo no Chromium em posições controladas. Os testes de captura chamam o motor diretamente para escolher área e instante, inclusive para observar a queda de uma criatura. O mapa foi revelado para inspeção. Os GIFs do README mostram recortes das sequências. O tempo de reprodução facilita ler os golpes e não mede desempenho.

- [Caminhada com a coruja, corrida, magia de Lari e ataques de Lia](poses.jpg), em ordem norte, sul, oeste e leste nas quatro últimas linhas. Os efeitos e o instante do disparo mudam com a janela ativa.
- [Yume e voo da coruja, ataque e derrota de criatura, Bordador, Mel e Lago](mundo.jpg). As capturas não demonstram sozinhas uma rotina inteira.
- [Vila e mapa](telas.jpg), primeira linha na versão anterior e segunda na nova.
- [Interface em retrato](retrato.jpg) e [ateliê de poses](../../tools/preview.html).

## Falhas e regressões

| Falha identificada | Correção e verificação |
|---|---|
| O dano precedia o contato e alguns ataques usavam a última lateral | Golpe com direção fixa, evento único de contato e cancelamento. battle.py e reforged.py exercitam as janelas e os quatro sentidos |
| Alvos podiam ser atingidos através de parede | Visibilidade e verificações no percurso. battle.py testa parede e projétil |
| Troca de área preservava estados de luta | Limpeza na entrada. battle.py verifica a transição |
| Companheiras cortavam quinas e a coruja saltava ao voltar | Segmentos livres, busca local e interpolação. Capturas em movimento e teste de pouso em reforged.py. Não há cobertura exaustiva de todas as quinas |
| Descoberta de rota e entrega repetida podiam confundir a seleção | Interação contextual e estágios persistentes. field.js reabre pistas e repete entregas |
| A prova de atualização lia a revisão antiga durante a instalação | A suíte verifica a conclusão do download, fecha a aba antiga e espera a ativação e a remoção do cache anterior antes de cortar a rede |
| Identificação divergente de versão | Título, menu e créditos atualizados. HTML portátil e abertura por servidor local revisados |

## Execução reproduzível

Sirva a raiz com Python 3.12 e abra http://localhost:8000/. Para os testes use Node.js, um clone com histórico completo e Playwright. O teste de atualização usa git archive para extrair as três versões. Os testes de navegador criam servidores locais e perfis descartáveis.

```bash
python3 -m http.server 8000
```

Em outro terminal, a partir da raiz do clone, execute os comandos abaixo.

```bash
python3 -m pip install 'playwright>=1.49,<2'
python3 -m playwright install chromium
python3 tests/validate.py
python3 tests/audit30.py --verify
python3 tests/reforged.py
python3 tests/battle.py
python3 tests/expedition.py
python3 tests/browser.py
python3 tests/offline.py
python3 tests/upgrade.py
```

### Resultados locais

Linux, Python 3.12, Chromium 158.0.8127.0 sem janela. As oito suítes passaram. Nenhuma exceção de página não tratada nos percursos monitorados. Nenhum P0 ou P1 conhecido reproduzido na árvore integrada.

- validate e audit30 verificaram sintaxe, referências, navegação, importação inconsistente, objetivos e a lista de 221 recursos offline.
- reforged e battle verificaram as 72 células não vazias, 14 trilhas, quadro de contato, combo, defesa, cancelamento, interação com o mapa, alto contraste e pouso.
- expedition verificou controle emulado, desconexão, pesca, dez casas, dificuldades, Convergência, morte das duas heroínas, dois epílogos e salto de cena.
- browser percorreu a campanha acelerada pelo motor até Vaelthar, atingiu nível 16 e repetiu em Novo Jogo+ até o nível 28. Exercitou teclado, toque simultâneo, cancelamento, foco, sete resoluções e reabertura do navegador. A exploração isolada usa entrada direta em áreas e deslocamento até objetivos. Após recarregar, registrou 44 locais, 32 ecos, 10 selos, 34 pedidos, 18 guardiões, 4 circuitos, 3 peixes, 4 registros de botica e acervo, 4 trilhas de maré, 5 encontros, 51 baús e 8 rotas. O diário mostrou 100%.
- offline verificou áudio parcial, retorno à partida e 44 ambientes sem rede. upgrade terminou campanhas em 2.0, 3.0 e 3.0.1, atualizou a instalação da 3.0.1 e comparou o HTML offline com o arquivo atual. Retomou e regravou os três arquivos, com verificação de inventário, equipamento, chefes e demais dados.
- O gerador portátil incorporou 182 recursos de mídia. Um ensaio adicional abriu a cópia via file sem rede, iniciou, gravou, recarregou e renderizou as 44 áreas sem erros observados.

### Desempenho observado

| Medição local | 3.0.1 | 3.0.2 |
|---|---:|---:|
| Vila, 1200 × 785 | 60 FPS | 59 FPS |
| Retrato, 390 × 844 | 60 FPS | 60 FPS |
| Percentil 95 de tempo entre quadros nos dois tamanhos | 16,7 ms | 16,7 ms |
| Abertura no teste offline, servidor local | 169 ms | 183 ms |
| Entradas de imagem materializadas na abertura | 9 | 5 |
| Bytes de recursos na sonda de partida iniciada | 13.588.448 | 13.891.284 |
| Bytes RGBA teóricos das entradas materializadas pela sonda | 120.513.352 | 125.231.944 |

São amostras curtas de 180 intervalos de quadro por resolução. A sonda de partida força a leitura de todas as entradas carregadas. O acréscimo de memória teórica acompanha as duas folhas. Faltam medidas de memória residente e testes de longa duração com chuva, batalhas e hardware físico.

## Limites de aceitação

A medição não garante 60 FPS nem duração de campanha. O roteiro acelerado não mede diversão ou tempo de jogo humano. Não houve validação em Android, iOS ou controle físico, Safari ou Firefox. Carga, vitória, repouso e variações de combo ainda compartilham poses. A esquiva aproveita a corrida. Não há ciclos exclusivos de oito direções para cada espécie, revisão manual integral de todas as combinações de animação, nem novos mapas principais. As origens de sprites e as versões históricas foram preservadas. A publicação desta revisão não certifica todos os objetivos artísticos e de balanceamento da proposta ampla.
