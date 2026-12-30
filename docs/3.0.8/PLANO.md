# Antes da partida · diagnóstico e plano da edição 3.0.8

A base é o HTML da raiz em f60ef69, última edição publicada, com os módulos e o atlas aprovados da 3.0.7. O HTML avulso disponível da 3.0.5 é anterior ao grupo de seis. A comparação parte de outra árvore de trabalho com a mesma revisão da 3.0.7.

## Diagnóstico

- O prólogo de 384 × 216 possui paisagem e corrida da dupla. Faltam tempo individual e voz para os quatro viajantes, pausa, avanço por fala e formação do grupo. É preciso manter a saída por Escape, a recuperação do foco e o gesto explícito de áudio.
- O encontro com Lari nos Campos libera o grupo por lariMet. Os seis líderes usam os mesmos atributos e inventário. Os cartões de grupo não se movem. Lia e Lari têm 378 células de corpo e os companheiros, 165. Luccas, Dani, Alice e Julia têm quatro recortes por pessoa e compartilham o desenho de algumas ações. O ataque dos viajantes usa um arco temporal que pode divergir do instante real do impacto.
- As 16 células de grupo.webp são a referência cromática e anatômica. Preservar dimensões de 96 × 112, rostos, roupas, tons de pele e transparência. As poses de Dani e Alice foram restauradas na edição anterior e não serão substituídas. Usar animação articulada com âncoras da própria folha.
- O mundo tem 34 áreas e dez salas, 90 passagens, 70 moradores, 53 espécies das quais 18 são guardiões, 34 pedidos e 17 conquistas. Os moradores já têm rotinas, mas compartilham o ritmo de leitura e conversa. As criaturas têm sinais por fase, com oportunidades de enfatizar preparação e recuperação. A profundidade é determinada pelos pés. Não mudar mapas físicos, dados de dano, missões ou formato v2 de save.
- O carregamento progressivo entrega os fundos após a seleção do arquivo. A introdução não pode depender deles. Usar as peças que já estão no primeiro carregamento e paisagens em camadas. Separar som de interface, ambiente e música. O portátil deve manter galeria e áudio disponíveis sem rede.

## Direção e execução

O fio da manhã une as cenas. Uma linha de cor sai das pedras antigas, surge no caminho de cada integrante e chega ao grupo no amanhecer. Índigo, pinho e jade dão profundidade ao bosque. Cobre e linho distinguem as casas. Violeta e azul frio marcam ruínas e alturas. Dourado quente fica reservado para o sol, a costura de luz e as habilidades apropriadas. Acentos seguem as cores existentes das seis técnicas. Usar contornos firmes, luz no alto à esquerda, coordenadas de tela inteiras e movimento reduzido.

1. Registrar inventário e controles da versão pública. Distribuir atores, ambientes, criaturas e moradores em módulos independentes.
2. Integrar linha do tempo, retratos, diálogos, galeria de grupo, controles e áudio. Sincronizar as novas poses com o relógio do jogo. Preservar atalhos e toque.
3. Rodar testes da base e da candidata, seis líderes, prólogo completo e interrompido, cenários, partidas antigas e portátil. Conferir capturas e medir desempenho.
4. Entregar HTML, pacote, documentação e evidências. Publicar por pull request a partir de release/3.0.8 e verificar a implantação.
