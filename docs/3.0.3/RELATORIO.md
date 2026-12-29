# Elarien Evolution 3.0.3 · relatório local de 28/12/2026

**Versão candidata a revisão.** Trabalho na cópia isolada autorizada, na branch local `evolution/3.0.3`. A pasta do computador do criador não foi montada. O ponto de entrada é o index.html da raiz. Não houve envio ao GitHub, alteração de branches remotas ou implantação em Pages. A execução usou a coordenação principal e três agentes paralelos do Codex. Claude Code não estava disponível.

[Plano](MASTER-PLAN.md) · [Arquivos e commits por etapa](CHECKPOINTS.md) · [Direção de arte](DIRECAO-ARTISTICA.md) · [Comparação](comparacao.jpg)

## Base e arquitetura

A referência local é 96a10dcc36c85a9c65b0c83634e308273e5fcc41. O ZIP original de 1.173 arquivos foi conferido antes da edição e mantido fora da distribuição. Passaram as oito suítes anteriores antes e depois das mudanças. A guarda lê tests/reference302.json, compara 1.033 arquivos protegidos por SHA-256, exige a presença de 229 funções da base, verifica a ordem dos scripts e sinaliza reduções superiores a 15%. Não houve diferença em game/, sprites/, lia-adventure-jogo.html, data/assets.js ou data/atlas.js. O arquivo render.js teve 99 linhas adicionadas e 52 removidas. O CSS ganhou 55 linhas.

A distribuição continua estática, com uma única atualização por requestAnimationFrame. O carregador recorta os atlas sob demanda. Há 225 recursos no inventário offline, com 66.193.664 bytes. O HTML portátil incorpora os recursos locais por meio de tools/portable.cjs. Ele dispensa o servidor e o service worker. O pacote não contém perfis pessoais, diretórios Git, caches do navegador nem dependências de desenvolvimento.

| Sistema | Implementação e limite |
|---|---|
| Mundo vivo | weather.js, lighting.js e audio.js combinam tempo de partida, vento, névoa, chuva, passos e ganhos de áudio. A progressão de 15 ambientes responde à Semente e aos três faróis. O clima não bloqueia caminhos. |
| Combate | flow.js, combat.js e encounters.js calculam saltos, linhas de investida, áreas de impacto e recuperação. Espinheiro, Ressaca, Fratura e Tesoura voltam no duelo contra Vaelthar. Corte dissipa projéteis e Prisma procura outro alvo. |
| Vínculo | moments.js grava os três plantios e a entrega no estado lateral da partida. Longe de inimigos, o carinho recupera até 15 de energia, ou 25 após o pedido, com intervalo de 35 segundos ativos quando há ganho. |
| Momentos | A câmera antecipa a corrida, aproxima o enquadramento de quem fala e reduz a antecipação em perigo. Faixas de até 2,6 s anunciam primeira visita, eco, plantio, entrega e nível. Podem ser dispensadas. Não há zoom contínuo ou nova cena para todo evento. |
| Interface | Vida atualizada de imediato, rastro de dano, retrato, busca sem distinção de acentos, comparação de equipamentos, informação sobre destinos, preferências e vibração opcional. |
| Persistência | Os três arquivos conservam as chaves existentes. Preferências novas têm valores padrão, o prazo de carinho é validado e os canteiros são independentes do total anterior. Para mudar de endereço, exporte o JSON primeiro. |

## Regressões e evidências

| Caso | Resultado e verificação |
|---|---|
| Título, scripts, assets e mapa | validate, integrity e audit30 passaram. 44 ambientes, 70 atores, 87 itens e 806 entradas de imagem da base. O atlas adicional é testado separadamente. |
| Aventura e pós-jogo | browser, expedition e reforged passaram. A rota acelerada chegou aos créditos, aos 34 pedidos, às oito rotas, a 18 guardiões, aos circuitos, a 100% após recarga e ao Novo Jogo+. Os dois epílogos foram exercitados. |
| Guardião e colunas | flow verifica as nove células, transparência e cinco tempos de derrota. Revisão visual detectou as colunas cobrindo o chefe. O GIF final mostra o altar após a correção. |
| Combate | battle e flow passaram em impacto, combo, esquiva, paredes, barreira, salto, Corte, Prisma e preparações dos 18 encontros. A apresentação da Fênix deixou de consumir a conversa com Sira. |
| Movimento e companheiros | motion e reforged passaram. A inspeção revelou a coruja separada do cabelo na corrida e sombra duplicada. As duas foram corrigidas. |
| Jardim | garden passou com tentativa incorreta, três plantios, recarga, carinho, espera, câmera e entrega repetida sem recompensa duplicada. O pedido é adicional aos 34 do contador original. |
| Interface e entrada | interface303 passou em Chromium e Firefox. browser e expedition verificaram foco, cancelamento, toque simultâneo, sete dimensões, controle emulado, desconexão e retorno após derrota em Chromium. |
| Arquivos | browser verificou segundo processo, validação e recuperação. offline reabriu a partida, carregou áudio parcial e percorreu os 44 ambientes sem rede. upgrade passou nas duas combinações de três slots, com origens 2.0, 3.0, 3.0.1 e 3.0.2. |
| Portátil | portable303 abriu o HTML gerado em Chromium sem rede, renderizou os ambientes, gravou no templo e retomou após recarregar. |
| Clima e áudio | weather passou em Chromium, incluindo pausa, retomada e silêncio. A verificação adicional em Firefox chegou à parte do som e falhou. AudioContext permaneceu suspenso com relógio em zero. Não foi possível aferir os canais nessa execução, mesmo com a tentativa de saída virtual. |

O teste acelerado usa comandos internos, posicionamento e progressão controlada. Ele exercita o código do jogo, mas não mede uma campanha humana em tempo real nem exclui todos os possíveis bloqueios.

## Desempenho observado

Linux x86-64 virtualizado, CPU identificada como AMD EPYC 9V45, Playwright 1.62.0 sem interface gráfica, servidor de loopback, Chromium 158.0.8127.0 e Firefox 153.0. Uma amostra de 180 intervalos de requestAnimationFrame por cenário após 300 ms de estabilização. Cada célula mostra FPS médios e intervalo de quadro no percentil 95. As dimensões são de áreas de visualização emuladas.

| Cenário e perfil | Chromium | Firefox |
|---|---|---|
| Vila 1920 × 1080, Equilibrado | 59,7 · 16,7 ms | 59,7 · 17,14 ms |
| Floresta 1366 × 768, Máximo | 58,7 · 16,7 ms | 60,0 · 17,14 ms |
| Lago 768 × 1024, Equilibrado | 59,3 · 16,8 ms | 60,0 · 17,14 ms |
| Vila 390 × 844, Economia | 59,7 · 16,8 ms | 60,0 · 17,16 ms |
| Porto 844 × 390, Máximo | 59,0 · 16,8 ms | 60,0 · 17,14 ms |

Com o botão de início habilitado, a leitura do relógio da página marcou 190 ms no Chromium e 656 ms no Firefox. A última resposta de imagem registrada até esse momento chegou aos 99 ms e 507 ms, respectivamente. Isso exclui os terrenos tardios e o download offline. O Chromium percorreu três voltas pelos 44 ambientes com 660 segundos simulados, sem falhas de assets. O heap JavaScript medido passou de 5.979.684 a 8.222.144 bytes, sem forçar coleta de lixo. Não é uma medida da RAM total nem uma prova de ausência de vazamentos.

## Reproduzir

Use Python 3.12+, Node.js (testado em 24.24.0) e Playwright com seus navegadores. A variável CHROMIUM pode apontar para o executável local. Testes usam perfis descartáveis.

```bash
python3 -m pip install playwright==1.62.0
python3 -m playwright install chromium firefox
set -e
python3 tests/audit30.py --verify
for t in integrity validate battle expedition reforged browser offline flow garden motion weather interface303 performance303
do
  CHECK_FIREFOX=1 python3 tests/"$t".py
done
python3 tests/portable303.py Lia-Adventure-3.0.3.html
```

Em uma cópia com histórico Git completo, execute também `python3 tests/upgrade.py` e `python3 tests/upgrade.py --from302`. O ZIP não inclui o histórico necessário a esses dois comandos. Para renovar as imagens da candidata em uma cópia de trabalho, use `python3 tests/visual303.py`. As doze referências em baseline/ ficam protegidas. Após mudar código ou assets, execute `node tools/offline.cjs` e gere outro arquivo portátil com nome livre.

## Limites para a decisão de publicação

A revisão mantém os 44 ambientes e o elenco da 3.0.2. Há poses comuns a várias ações e arte simples em espécies menores. A folha nova concentra-se no Guardião Ancestral. Não se mediu duração de campanha, estabilidade por várias horas reais, latência de conexão externa ou comportamento em Safari, aparelhos móveis, controles e vibração físicos. A cobertura Firefox é parcial. O teste de áudio desse navegador continua pendente. A publicação requer outra decisão do criador.
