# Lia Adventure 3.0.6 — A aurora de Elarien

A versão parte de `21c4088` (3.0.5). O ponto de entrada atualizado é o index.html da raiz. A pasta game/ e as artes antigas permanecem preservadas.

## Abertura

[Marca](estudio.png) · [Corrida](aurora.png)

O brasão e a paisagem original são desenhados em src/opening.js com resolução lógica de 384 × 216. A cena usa as poses da 3.0.5 e o letreiro do jogo. A abertura é silenciosa e dura cerca de oito segundos, com espera adicional se as folhas demorarem a carregar. Pular durante o carregamento deixa o indicador do título visível. O modo de movimento reduzido mostra o brasão por cerca de 1,4 segundo. Assistir à abertura não abre nem altera um arquivo de progresso.

## Passagens

A contagem considera cada sentido de viagem separadamente. A classificação em src/passages.js é compartilhada com a pintura do piso. As 90 ligações preservam os destinos e os bloqueios da campanha.

| Tipo | Saídas | Uso |
|---|---:|---|
| [Portas](nara.jpg) e [tapetes internos](casa.jpg) | 20 | Caminhar para cima na fachada e para baixo na saída. Também aceitam interação. |
| [Caminhos comuns](trilha.jpg) | 54 | Placas direcionais com cadeado enquanto houver uma restrição. Interação para atravessar. |
| [Escadas](escada.jpg) | 6 | Templo, Ilha do Reflexo e subsolo de Auralis. As correntes indicam bloqueio. |
| [Portais](magia.jpg) | 10 | Caminho encantado da floresta, Cripta e atalhos, Avesso e Coração de Elarien. |

A transição de 0,52 s usa o relógio da simulação. As entradas de movimento são limpas durante a troca. O jogo grava a chegada pela rotina enterArea. O formato de save permanece na versão 2. A Casa de Nara e a Forja mudaram de posição e uma fachada em Miralume foi deslocada para abrir a vista. As fachadas decorativas continuam sem sala.

## Verificação local

Com Python 3.12, Node e Playwright instalados, execute na raiz em um checkout com histórico completo.

```sh
python3 tests/validate.py
python3 tests/integrity.py
CHECK_FIREFOX=1 python3 tests/passages306.py
python3 tests/browser.py
python3 tests/expedition.py
python3 tests/battle.py
python3 tests/reforged.py
python3 tests/audit30.py --verify
python3 tests/interface303.py
python3 tests/offline.py
python3 tests/upgrade.py --from305
node tools/portable.cjs
python3 tests/portable303.py Lia-Adventure-3.0.6.html
```

- Chromium 158 e Firefox 153 passaram pela abertura completa, repetição e salto, pelo direcional virtual, pelas dez entradas e dez saídas via movimento e interação e pela verificação de bloqueio da trilha leste. O teste posiciona a personagem perto de cada porta e usa a simulação do jogo para atravessar.
- No Chromium, as verificações incluíram os 44 ambientes, campanha acelerada, Novo Jogo+, expedição a 100% após recarregar, combate, dois epílogos, controles e retorno offline. A troca de cache preservou partidas da 2.0, 3.0 e 3.0.5. O HTML portátil abriu sem rede e retomou no templo.
- As imagens são capturas do navegador. Nas vistas dos mapas, o teste posicionou o grupo e definiu o estado da missão para mostrar cada passagem. As telas móveis e o controle foram emulados. Não houve teste em aparelho físico nem no Safari.
