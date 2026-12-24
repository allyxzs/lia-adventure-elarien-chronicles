# Diagnóstico inicial • 993c40c

Os anexos coincidem byte a byte com os dois HTMLs publicados. Usuário de referência para arte e direitos conforme LICENSE. 73 arquivos em sprites/, 855 PNGs soltos em assets/. game/ e lia-adventure-jogo.html são edições históricas com motores independentes. O alvo é a raiz. O README mistura a história antiga com a atual.

| Área | Achado inicial |
|---|---|
| Estrutura | 4.771 linhas em index.html, galeria e folhas decodificadas no início, 18 carregadores concorrentes com retentativas e aviso só no console. tests/validate.py passa mesmo sem executar JS. |
| Persistência | sessionSave volátil, zerado na derrota. Object.assign sobrescreve os próprios padrões aninhados. Derrota do Guardião e entrega da Semente em quadros separados. |
| Progressão | As flores podem ser retiradas antes de Yume, o terceiro cristal estelar está atrás de obsGate, o Grande Portão só mostra texto. Falta retorno direto da floresta à vila. Um ganho de nível troca o diálogo em curso. |
| Mundo | 19 áreas. _scatter protege alguns pontos mas ignora inimigos e a última peça colocada. enterArea aceita coordenadas cegamente e conserva folhas e efeitos. Projéteis ignoram paredes. Gate e terreno podem discordar. |
| Personagens | frameFor reaproveita caminhada e congela corrida à direita quando falta imagem. drawNPC faz caminhada parada, muitos moradores compartilham a mesma folha. drawEnemy usa primitivas para a expansão. Mel depende de sheepPen. A fila por base dos pés merece ser mantida. |
| Entrada | Teclas repetidas, mochila e mapa sem bloqueio exclusivo, toque final de qualquer dedo interrompe joystick. Sem cancelamento ao perder foco. |
| Desempenho | HUD reescrito por quadro, muitas texturas individuais, ordenação de objetos fora da tela. Sem medição prévia de FPS. |
