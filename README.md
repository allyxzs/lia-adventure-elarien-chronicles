# Lia Adventure: Elarien Chronicles 🌸

Jogo de aventura em pixel art, em português, criado a partir dos sprites e mapas originais da criadora. Explore a Vila do Pôr do Sol, a Floresta Sussurrante e o Templo de Elarien ao lado da coruja companheira e dos aliados **Yume** e **Tatsuya**. No Mapa 2, **Lari** se junta ao grupo, acompanhada da ovelha Mel.

## ▶️ Jogar

**[Jogar no navegador](https://allyxzs.github.io/lia-adventure-elarien-chronicles/)**

Sem instalar nada: o jogo roda direto no navegador, no computador ou no celular, e o progresso salva no próprio aparelho (localStorage).

![Gameplay do Lia Adventure](docs/gameplay.gif)

## O jogo

- **Área 1 — Vila do Pôr do Sol:** conheça Yume e Tatsuya, colete as Flores de Elarien e abra o caminho da floresta.
- **Área 2 — Floresta Sussurrante:** acenda as tochas com a habilidade da coruja, enfrente slimes, o javali de musgo e o Tronco Vivo, e receba Lari no grupo.
- **Área 3 — Templo de Elarien:** atravesse os portais e enfrente o Guardião das Sombras.
- **Expansão — O Despertar dos Três Faróis:** novas criaturas, chefes e desafios depois da história principal.
- **Sistemas:** HP, energia, XP e níveis, moedas, baús, inventário e poções, diálogos com retratos e expressões, fogueira que cura e salva, minimapa, rastreador de objetivo, música chiptune procedural em WebAudio e telas de vitória e derrota.

![Lia e Lari na fogueira](docs/print-fogueira.jpg)

![HUD e menu do jogo](docs/print-hud.jpg)

## Controles

| Tecla | Ação |
|---|---|
| WASD / setas | Mover |
| Shift | Correr (gasta energia) |
| Espaço | Atacar |
| E | Interagir, falar, colher, abrir baú, descansar |
| Q | Habilidade da coruja |
| H | Usar poção de cura |
| I | Mochila |
| T | Trocar de personagem (quando Lari entra no grupo) |
| P | Pausar |
| M | Ligar e desligar o som |

No celular, joystick e botões aparecem na tela.

## Rodar localmente

```bash
git clone https://github.com/allyxzs/lia-adventure-elarien-chronicles.git
cd lia-adventure-elarien-chronicles
python3 -m http.server 8000
# abra http://localhost:8000/
```

Também dá para abrir o `index.html` direto no navegador. O arquivo `lia-adventure-jogo.html` é a versão autocontida antiga do protótipo, guardada como registro.

## Estrutura do repositório

- `index.html` — o jogo completo (HTML, CSS e JavaScript)
- `assets/` — sprites e folhas de animação usados pelo jogo
- `sprites/` — artes originais enviadas pela criadora, intactas
- `game/` — protótipo inicial separado em HTML, CSS e JS
- `tools/` — ferramentas em Python de limpeza e medição de sprites
- `correcoes/` — prints de correções visuais feitas durante o desenvolvimento
- `docs/` — GIF e prints deste README
- `tests/` — validação automática da estrutura do jogo

## Limitações honestas

- A verificação do jogo foi feita por testes automatizados, medição e simulação; ainda não houve uma travessia completa jogada do início ao fim em aparelho físico.
- Algumas criaturas novas da expansão usam silhuetas desenhadas em canvas enquanto aguardam sprites finais, e NPCs reutilizam sprites de andar.
- A música é procedural, gerada em WebAudio, não é uma trilha composta.
- O save fica no navegador: limpar os dados do navegador apaga o progresso.
- Não há multiplayer.

## Créditos

Arte, sprites, mapas e personagens: Allyson Santos Lima (allyxzs), © TOTTENHAMSTUDIOS, como na tela de título original. Desenvolvimento com a EDITH e o time Tottão. Veja [LICENSE](LICENSE).
