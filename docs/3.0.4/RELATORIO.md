# Lia Adventure 3.0.4 · O herbário de Yume

A entrega parte da 3.0.2 de GitHub em `96a10dc` e incorpora o desenvolvimento local da [3.0.3](../3.0.3/RELATORIO.md). Os registros da edição local descrevem aquela etapa. O código do jogo fica na raiz, em index.html e nos módulos carregados por ele. A pasta game/ é histórica.

## Direção de arte

A primeira flor que falta na janela de Lia orienta a identidade desta edição. O vermelho do cabelo de Lia se repete nas papoulas. A luz de Lari aparece no letreiro e nos detalhes dourados do mapa. A capa da aventura usa uma ilustração própria baseada nas referências de Lia, Lari, da coruja e de Mel. A composição lateral e a tipografia em pixels retomam a ideia de uma abertura com elenco usada em JOYCE. Não há imagens ou código de JOYCE nesta edição.

| Na 3.0.3 | Na 3.0.4 |
|---|---|
| ![Título anterior](../3.0.3/evolution/inicio.jpg) | ![Título atual](inicio.jpg) |
| ![Praça anterior](../3.0.3/evolution/vila.jpg) | ![Praça atual](vila.jpg) |
| ![Diálogo anterior](../3.0.3/evolution/yume.jpg) | ![Diálogo atual](yume.jpg) |

O arquivo assets/v3/solstice.webp é a arte da abertura. A folha transparente assets/v3/flora.webp tem quatro linhas de quatro células de 80 pixels. A ilustração e a folha tiveram assistência de geração de imagens. O módulo src/solstice.js desenha o letreiro, os ícones de toque e os canteiros. Os enfeites usam a posição dos objetos do cenário e a ordem por profundidade, sem criar colisões. O medalhão demarca o centro da praça e decora tapetes. As flores de missão continuam identificadas pelo brilho. Os quadros de personagens são os da base integrada.

A câmera lê as dimensões efetivas do canvas com ResizeObserver. A resolução lógica varia de acordo com a tela até os limites de cada ambiente. A largura pode ir de 420 a 1.216 unidades, com 540 a 680 de altura. Em proporções extremas e salas pequenas, podem permanecer bordas para evitar distorção. A câmera não redimensiona a física. A opção de movimento reduzido desativa as animações de interface.

## Verificação local

| Conjunto | Cobertura observada |
|---|---|
| integrity, validate, audit30 | Conferência de 1.033 arquivos protegidos e 229 funções da 3.0.2. Sem mudanças nos originais de sprites/, game/ e nos dados dos atlas originais. 227 recursos no inventário offline, 64.874.013 bytes. |
| visual304 | 15 capturas em Chromium. Título em seis dimensões, entrada com setas e Enter, três arquivos, 16 células, 12 botões com ícones e limites de câmera em 44 ambientes em três dimensões. O GIF da praça é um recorte de 42 quadros do canvas com tempo e comandos controlados. |
| battle, expedition, reforged, browser | Campanha acelerada, epílogos, pós-jogo, controles simultâneos, recuperação, Novo Jogo+ e recarga com expedição em 100%. |
| flow, garden, motion, weather e interface303 | Preparações de 18 chefes, companheiros, jornada de plantio, clima, som no Chromium e painéis nos dois navegadores. |
| offline, upgrade e portable303 | Inicialização sem rede, leitura e regravação de partidas das versões 2.0, 3.0, 3.0.1 e 3.0.2, HTML portátil aberto sem rede e retomada no templo. |

As capturas revelaram um botão de pausa sem símbolo e resíduos de células vizinhas nos ícones. A correção usa pictogramas próprios de 14 unidades. A segunda passagem verificou também a câmera em retrato e paisagem. As partidas foram criadas em perfis descartáveis. A expedição acelerada usa comandos internos, sem cronometrar uma campanha humana.

## Desempenho

Linux x86-64 virtualizado, AMD EPYC 9V45, Playwright 1.62, servidor local e navegadores sem janela. Cada amostra abrange 180 intervalos de requestAnimationFrame. A primeira medida da página pronta foi de 248 ms no Chromium e 831 ms no Firefox. Em três voltas aceleradas pelos 44 ambientes, o Chromium não registrou falhas de imagem.

| Dimensão, região e perfil | Chromium 158 · FPS / p95 em ms | Firefox 153 · FPS / p95 em ms |
|---|---|---|
| 1920 × 1080 · Vila · Equilibrado | 58,1 / 16,8 | 60,0 / 17,14 |
| 1366 × 768 · Floresta · Máximo | 59,7 / 16,8 | 60,0 / 17,14 |
| 768 × 1024 · Lago · Equilibrado | 59,3 / 16,7 | 60,0 / 17,16 |
| 390 × 844 · Vila · Economia | 59,0 / 16,8 | 60,0 / 17,14 |
| 844 × 390 · Porto · Máximo | 59,7 / 16,7 | 59,7 / 17,16 |

As medidas são amostras do ambiente virtual. Não houve validação em telefone, controle físico ou Safari. A cobertura Firefox se limita à interface e às medidas. A validação do som no Firefox continua pendente devido ao AudioContext suspenso na avaliação anterior.

## Reproduzir

Em um clone com histórico completo, use Python 3.12, Playwright com Chromium e Firefox e Node.js. A variável CHROMIUM pode indicar o caminho do navegador. Rode as capturas em uma cópia de trabalho, pois visual304 atualiza as imagens da pasta desta versão.

```bash
set -e
python3 tests/audit30.py --verify
for teste in integrity validate battle expedition reforged browser offline upgrade flow garden motion weather interface303 visual304 performance303
do
  CHECK_FIREFOX=1 python3 tests/"$teste".py
done
python3 tests/upgrade.py --from302
node tools/portable.cjs
python3 tests/portable303.py Lia-Adventure-3.0.4.html
```

Após editar o conteúdo do jogo, execute `node tools/offline.cjs`. Para gerar o HTML mais de uma vez, passe um nome de saída ainda livre ao empacotador.
