# Validação da Edição 3.0 · 25/12/2026

A campanha chegou aos dois epílogos e permitiu continuar depois dos créditos. O registro Expedição voltou a mostrar **100% depois de recarregar o arquivo**. O teste percorre a campanha com o motor real no Chromium, em tempo acelerado. Na conferência de conteúdo opcional ele abre mapas diretamente e caminha até os objetivos. Ainda falta uma partida humana integral.

## Registro por fase

| Fase | Mudança e como conferir | Resultado observado | Risco e passo seguinte |
|---|---|---|---|
| 0 · Análise | Rodar as sondas na [base da auditoria](AUDITORIA-3.0.md). | Reproduzidos um arquivo inconsistente e duas indicações erradas. | O plano seguiu para a correção depois da aprovação. |
| 1 · Estabilidade | Importar uma contagem de flores incompatível. Ver o destino após resolver Jardins e Porto. | Importação recusada. Marcadores levam à Biblioteca e à Costa. Cópia de segurança restaurada com êxito. | Dados que nunca foram gravados são irrecuperáveis. Próximo teste em combate. |
| 2 · Combate | Trocar de heroína com quatro acertos e um alvo próximo. Alterar dificuldade em Ajustes. | Convergência causou dano e reiniciou o vínculo. Os três modos persistiram. O javali usa carga. O catálogo final sugere 27 afinidades de aço e 26 de ouro. | A travessia integral usou Normal. Falta medir a curva dos outros modos com pessoas. Próxima etapa de roteiro. |
| 3 · História | Acompanhar as cenas a partir da terceira flor e mudar a escolha no Porto no ciclo seguinte. | Roteiro aprovado. As duas travessias registraram as cenas, os créditos e o retorno ao Palácio. Também foram testados os saltos de cena. | O primeiro diálogo novo é disparado ao colher a terceira flor. O reencontro com Nerion depende de voltar ao cais. Próxima etapa de exploração. |
| 4 · Mundo | Usar Q nos interiores, pescar, visitar Lysera e a Curadora, ativar os sinos e reflexos. | As recompensas foram registradas. A travessia entrou pela margem do Lago, saiu no Vale e depois voltou das Ilhas ao Porto. Duas posições foram ajustadas para afastar Bento da pesca e manter um reflexo em terra. | A prova local de geometria abre as barreiras. O caminho narrativo é verificado separadamente. Próxima etapa de arte e entrada. |
| 5 · Movimento, áudio e interface | Abrir as [capturas](../README.md), testar controle, toque e perder com as duas protagonistas. | Saudações, golpes e quedas foram carregados. As duas heroínas retomaram a partida. O controle emulado abriu e fechou o menu e cancelou o ataque ao desconectar. | Faltam uma avaliação sonora em alto-falantes reais e controle físico. Próxima etapa de instalação. |
| 6 · Distribuição | Preparar a cópia offline, cortar a conexão e recarregar no mesmo navegador. | Voltou ao ponto salvo sem rede, desenhou 44 ambientes e devolveu os bytes 101 a 154 da música do chefe com HTTP 206. | Instalação pelo menu de cada sistema operacional e atualização entre versões instaladas ainda exigem testes. |

## Caminhos e cobertura

- A partir da tela de título, o teste cria e reabre arquivos, exporta, importa em outro slot e simula corrupção. Para os percursos longos, inicia uma partida no terceiro slot, usa busca de caminhos, envia ações ao motor, avança a simulação em passos de 40 ms e pula a leitura das falas. O primeiro ciclo chegou a **A mesa comprida** no nível 16. O Novo Jogo+ chegou a **Sete janelas** no nível 28. A segunda jornada manteve nível inicial, talentos e equipamento do arquivo anterior.
- Na conferência das atividades após os créditos, o teste usou enterArea para isolar cada região. A partir da entrada, percorreu os alvos pelas colisões do jogo. Na primeira passagem, atendeu as condições antes de aceitar os pedidos. No Novo Jogo+, aceitou os 34 pedidos antes da rodada de exploração, recarregou e entregou na ordem inversa. As conversas repetidas não pagaram de novo. Os circuitos não alteraram a contagem de criaturas.
- As duas escolhas, nove chefes principais, seis intermediários, a Fênix, o Cervo e o Bordador foram exercitados. Em uma repetição o Bordador caiu ainda em preparação. O desenho tentou ler a primeira zona de perigo depois que a vitória a removeu. A correção exige um chefe vivo e uma zona válida. A regressão em tests/expedition.py também reproduz a interrupção da renda.
- A verificação adicional de compatibilidade abriu duas cópias do site sob a mesma origem local. A versão 2.0 do commit 6e6514c gravou o início no primeiro arquivo e uma vitória no nível 16 no segundo. A 3.0 carregou ambos e salvou a partida concluída na Várzea. Isso cobre dois exemplos legítimos, sem generalizar para toda edição externa de JSON.

| Registro após recarga | Realizado | Registro após recarga | Realizado |
|---|---:|---|---:|
| Locais | 44/44 | Ecos | 32/32 |
| Selos das casas | 10/10 | Pedidos | 34/34 |
| Guardiões | 18/18 | Circuitos | 4/4 |
| Pesca | 3/3 | Botica e acervo | 4/4 |
| Trilhas de maré | 4/4 | Encontros | 5/5 |
| Baús | 51/51 | Campanha | 1/1 |

O percentual mede os objetivos da tabela. Não exige possuir todo equipamento simultaneamente, encontrar cada combinação de diálogos ou ver os dois finais no mesmo arquivo.

## Medições

Chromium 158.0.8127.0 em Linux sem janela. Cada amostra mede 180 intervalos de requestAnimationFrame, aproximadamente três segundos. O ensaio de batalha posicionou a personagem ao alcance do Bordador com proteção temporária para medir a renderização. A luta até a vitória é um teste separado.

| Cenário | FPS médio | Percentil 95 |
|---|---:|---:|
| Vila em 1200 × 785 | 60,0 | 16,7 ms |
| Vila em 390 × 844 com toque emulado | 59,7 | 16,8 ms |
| Bordador em 1100 × 740 | 60,0 | 16,7 ms |

O teste de toque também verificou 360 × 640, 844 × 390, 667 × 375 e 768 × 1024. O gesto simultâneo combinou direcional e ataque e terminou com cancelamento. Não houve teste em aparelho físico.

A sonda local contabilizou 13.591.870 bytes de recursos de abertura. A instalação opcional inclui 216 recursos e cerca de 62,1 MB com a galeria. Na amostra local, a tela inicial estava utilizável após 176 ms, com nove das 1.250 entradas de imagem materializadas. As demais são recortadas conforme o uso. Contar pixels não mede a memória efetiva do processo. Redes móveis, sessões longas, navegadores diferentes e pressão de memória permanecem sem medição.

## Como repetir

Com Node.js, Python e Playwright instalados, execute na raiz. Se já tiver o navegador, defina CHROMIUM com o caminho do executável em vez de baixá-lo.

```bash
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/validate.py
python3 tests/audit30.py --verify
python3 tests/browser.py
python3 tests/expedition.py
python3 tests/offline.py
```

O CI executa a validação estrutural. As demais suítes foram realizadas localmente. Os arquivos [originais](../sprites/), game/ e lia-adventure-jogo.html têm diferença vazia contra a versão 2.0. As imagens da Várzea, da Biblioteca e das Ilhas e os 27 quadros do GIF vieram da rota executada no canvas. A imagem de retrato inclui a interface do navegador emulado.

## Limites de aceitação

A rota direta da primeira campanha consumiu cerca de 771 segundos de simulação, sem leitura nem procura de soluções. As metas de 6 a 10 horas de campanha e 12 a 18 horas de exploração não foram demonstradas. O equilíbrio de preços e a duração exigem partidas humanas cronometradas.

Há ciclos de animação que ainda usam espelhamento, cadência ou movimento de partes do sprite. Nem toda direção de toda criatura tem uma sequência exclusiva desenhada quadro a quadro. As projeções dos aliados sofrem dano e caem em combate. Os moradores civis não morrem. Algumas casas compartilham mobiliário, as rotinas são simples e o mapa continua esquemático. Nenhum teste cobre todas as ordens de missão, situações de combate, combinações de talentos ou falhas de armazenamento possíveis.
