# Lia Adventure 3.0.7 · Retratos de Elarien

Registro de 29/12/2026. Base pública da comparação [c30d408](https://github.com/allyxzs/lia-adventure-elarien-chronicles/commit/c30d4082bd2e5ffb5c0a9916080d76b6d8bf6e52). A publicação e a validação por pessoas são etapas distintas. A homologação humana continua pendente.

## O grupo e as referências

Foram incluídos somente os quatro nomes confirmados. O desbloqueio aproveita o encontro com Lari e o sinal `lariMet` dos saves antigos. G ou Jornada → Grupo permite escolher a liderança. A troca rápida traz Lia de volta para a exploração. Não há novos mapas, missões ou aliados na história.

O atlas `assets/v307/grupo.webp` contém 16 células transparentes de 96 × 112. Cada linha traz frente, perfil, costas e passada lateral. O jogo espelha o perfil, anima apoio dos pés e deslocamento segundo a distância e sobrepõe golpes sincronizados ao impacto. As novas figuras têm menos poses desenhadas que Lia e Lari. Há poses compartilhadas entre ações. A identidade, o ataque e o retrato são próprios de cada integrante. As referências foram fornecidas pelo autor do pedido. A folha foi criada com auxílio de geração de imagem e compactada em WebP sem perda.

Na correção do tom de pele de Luccas e Julia, uma prévia também alterou Dani indevidamente. A montagem final recuperou a linha inteira de Dani e a de Alice da primeira folha. A comparação das quatro células por linha encontrou zero mudanças de alfa ou de cor visível em Dani e Alice. Nenhum dos 16 quadros apresentou pixel opaco isolado entre oito vizinhos. Os 1.033 arquivos históricos protegidos mantêm seus hashes. A única inclusão permitida em `game/` é o aviso histórico no README.

[Grupo](grupo.webp) · [Modo foto](foto.webp) · [Entrada na casa de Nara](passagem.gif)

## Implementação e regressões

- Em `src/group.js`, dano e afinidade acompanham a técnica. A estocada respeita colisão, o pulso só cura ao acertar, as flechas usam a trajetória dos projéteis e raízes não paralisam chefes. Atributos e recursos são compartilhados.
- O modo foto captura um quadro sem HUD, mantendo a posição, o relógio e o combate em pausa. PNG no aparelho pelo mecanismo de download do navegador. A conquista registra a solicitação de exportação. O navegador não informa ao jogo se a pessoa cancelou a gravação no disco.
- Em `src/album.js`, os 17 marcos cobrem seis atos, dois finais, 25 e 51 baús, selos, rotas, expedição completa, circuitos, Novo Jogo+, jardim e primeira foto. A lista acompanha o ciclo seguinte. O save v2 sem lista recupera apenas fatos que ainda podem ser deduzidos do progresso existente. Dados inválidos são rejeitados.
- Um teste revelou que a nova carga de imagens também era chamada pelo ateliê, que não tem contador do título. O carregador agora aceita essa ausência e a página carrega o grupo. O teste reforged voltou a abrir as 14 sequências originais.
- Na primeira captura, o estilo antigo de ícones limitava os personagens a 54 px e deslocava a foto. A seleção ganhou escala própria, o enquadramento ficou centralizado e o filtro ativo ganhou contraste. O minimapa marca o objetivo em verde com centro escuro. Os rótulos das placas, portas e fogueiras explicam o uso.
- O tema original de abertura em MP3 toca a pedido, respeita a última preferência local de volume, mudo e movimento reduzido e interrompe na saída da abertura. Não houve rebalanceamento da campanha original.

## Medidas

| Medida | 3.0.6 | 3.0.7 |
|---|---:|---:|
| Cache offline, soma dos recursos | 79.418.575 B | 30.748.657 B |
| Arquivos do cache | 246 | 109 |
| Botão Começar habilitado, três aberturas locais | 255, 200, 237 ms | 230, 191, 245 ms |
| Mediana local até poder pular e jogar | 237 ms | 230 ms |
| Árvore de trabalho sem .git | 300,77 MB | 301,43 MB |
| Pasta docs | 76,97 MB | 77,32 MB |

O cache caiu 61,3%. A galeria completa está online ou no portátil de 106.836.910 bytes. Cinco PNGs históricos foram recompactados e comparados em RGBA. As capturas novas ocupam 768.074 bytes. A redução do tempo de abertura é pequena diante da variação das amostras. Medição com MutationObserver no botão, servidor local, Chromium 158 e contexto novo a cada execução, sem contar a animação opcional. Não representa rede móvel. O progresso indica recursos carregados, não bytes. Os fundos adicionais continuam adiados até a escolha do arquivo.

## Toque e navegadores

Playwright em Linux, em perfis descartáveis, com rotação, inclusive 320 × 568 e 568 × 320. Amostragem curta de sete intervalos por ambiente com a origem indisponível e todos os 44 ambientes visitados por automação. Valores de quadros por segundo descrevem a máquina de testes. Não são garantias de fluidez em aparelhos reais.

| Perfil emulado | Motor | Mínimo | Mediana | Máximo |
|---|---|---:|---:|---:|
| Pixel 5 | Chromium 158 | 35 | 60 | 60 |
| iPhone 13 | WebKit 26.5 | 22 | 50 | 67 |
| iPad 7ª geração | WebKit 26.5 | 25 | 47,5 | 61 |

Abertura, avanço do relógio do áudio após toque, oito ações sem sobreposição com o direcional, pausa, exportação e importação de JSON, cache, retomada e mudo passaram nos três perfis. O toque simultâneo e o cancelamento foram testados no Chromium. O driver WebKit interrompeu a navegação ao forçar o perfil offline. Para testar o cache, o servidor passou a fechar as conexões e uma URL com consulta inédita foi aberta. O Chromium recebeu também o bloqueio de rede do Playwright. Os testes não reproduzem recorte físico, barra dinâmica do Safari, instalação pelo sistema ou saída de áudio em alto-falante.

## Textos

`data/ptBR.js` separa 857 chaves fixas de interface, diálogos, dicas e mensagens. Preserve as chaves ao editar o texto. `tr307` substitui parâmetros numerados. O HTML usa `data-msg` com texto inicial de reserva. A validação cruza todas as referências e confere os arquivos da galeria.

O inventário de conteúdo inclui `data/scenes.js` (roteiro), `areas.js` e `awakening.js` (áreas, inscrições e ecos), `contracts.js` e `field.js` (pedidos e ofícios), `items.js` (itens), `enemies.js` e `folk305.js` (elenco). Nomes próprios, identificadores históricos de itens, algumas expressões curtas e legendas do acervo continuam nas fontes de origem. A preparação ainda não separa todas as mensagens de todos os identificadores. É preciso revisar essas dependências antes de traduzir. A interface só oferece português.

## Verificação reproduzível

Use Python 3.12, Playwright com Chromium e WebKit, Pillow e Node.js. A migração precisa do histórico Git. Roteiro executado em perfis locais descartáveis.

```bash
python3 tests/validate.py
python3 tests/integrity.py
python3 tests/audit30.py --verify
for suite in album307 browser expedition battle reforged interface303 passages306 offline upgrade live305 studio305 motion flow garden weather atlas305 mobile307
do
  python3 "tests/$suite.py" || exit 1
done
python3 tests/upgrade.py --from306
node tools/portable.cjs Lia-Adventure-3.0.7.html
python3 tests/portable303.py Lia-Adventure-3.0.7.html
```

As verificações acima passaram. O teste de atualização substituiu a versão anterior na mesma origem e regravou três saves sem rede. O portátil abriu os 44 ambientes sem rede. O teste de campanha usa simulação acelerada e posicionamento programático, com dois finais, pós-jogo e expedição a 100%. O teste album307 exercitou 12 ataques, mudança de rumo, aterrissagem com golpe, esquiva, exportação PNG, recuperação e validação de conquistas.

## Verificação pública e pendências

Antes da implantação, a página pública da 3.0.6 respondeu HTTP 200. Foi exportado um JSON dessa versão em um perfil novo. O registro da integração, da execução do CI, da abertura pública e da reimportação após a publicação acompanha a entrega. Consulte [execuções do repositório](https://github.com/allyxzs/lia-adventure-elarien-chronicles/actions).

Continuam pendentes uma partida humana em ritmo normal até um final, o primeiro ato por toque, registro real de tempo, mortes e dúvidas, revisão artística humana das combinações raras e testes de instalação em iOS, iPadOS e Android físicos. WebKit em Linux não é Safari em aparelho. As capturas e a automação não substituem essas verificações.
