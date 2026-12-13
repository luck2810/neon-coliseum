# Requisitos — Neon Coliseum

## Experiência existente a preservar

- O jogo continua sendo um duelo FPS 3D 1v1 em Three.js, com modo solo e X1 online, mantendo os controles, HUD, áudio e fluxo de vitória/reinício existentes.
- Preservar os modelos GLB originais enviados e as variantes atualmente usadas; a arena não altera geometria, rig, animações nem hitboxes de personagens.
- `index.html` e `duelo-neon.html` devem permanecer sincronizados.
- A arena precisa funcionar em desktop e telas móveis, sem depender de um servidor próprio.

## Nova arena 1v1 baseada na referência fornecida

- Criar uma arena fechada, octogonal e simétrica, com proporção visual próxima à referência vertical. A orientação jogável terá aproximadamente 34 unidades no eixo X e 44 no eixo Z, com cantos chanfrados; o eixo X conecta as bases esquerda e direita.
- Usar identidade dividida por cor: ciano/azul no lado esquerdo e rosa/magenta no direito; o centro recebe um círculo de energia visual que combina as duas cores e partículas/raios.
- Colocar plataformas circulares luminosas de surgimento nas extremidades esquerda e direita, alinhadas ao duelo.
- Incluir quatro formações grandes de rocha nos quadrantes internos, cada uma ligada visualmente a um pilar cilíndrico. Cristais e fissuras emissivas seguem a cor do respectivo lado.
- Incluir quatro formações rochosas menores ao redor do centro como cobertura estratégica, com barreiras de energia baixas e caixas metálicas.
- Criar piso metálico escuro com grade e circuitos neon; paredes octogonais com estrutura metálica, painéis/equalizadores luminosos e holofotes.
- Materiais neon devem ser emissivos e receber bloom controlado; o efeito não pode impedir a partida caso a dependência de pós-processamento falhe.
- Paredes, pilares, rochas, barreiras e caixas bloqueiam movimento e projéteis. A borda física e a colisão respeitam também os cantos chanfrados do octógono.
- Coberturas e efeitos centrais não podem tornar os pontos de surgimento inacessíveis; os jogadores e a IA precisam poder contornar as formações.

## Critérios de aceitação

- A arena apresenta planta octogonal, divisão ciano/magenta, círculo central, dois pontos de surgimento laterais, quatro conjuntos grandes de rocha/pilar e quatro coberturas centrais.
- Jogadores não atravessam paredes, rochas, pilares, barreiras, caixas ou cantos chanfrados; tiros são interrompidos por esses obstáculos.
- A partida solo inicia com jogador e rival em lados opostos, voltados um para o outro; o X1 mantém a mesma disposição para host e convidado.
- O duelo, o reinício, a câmera FPS e os controles touch continuam operacionais.
- Os arquivos de personagem GLB permanecem intactos e as duas páginas HTML permanecem idênticas.

## Atualização solicitada — Teto rigada e plataformas de caixa

- Usar no jogo uma cópia otimizada do arquivo enviado `kasane_teto_psp_with_bones.glb`, mantendo o upload e o modelo anterior intactos. A cópia ativa deve manter armature, skin weights, materiais e proporções.
- Animar a Teto com ciclos in-place de repouso e caminhada e uma pose de salto/aterrissagem, usando os ossos existentes; o modelo visual permanece preso à raiz lógica e a hitbox não depende do mesh.
- Adicionar suporte de colisão vertical para caixas: o jogador pode saltar e pousar sobre a superfície superior, caminhar em cima e descer, sem atravessar lateralmente a caixa. Barreiras de energia e rochas não se tornam plataformas.
- Acrescentar a atribuição indicada nos metadados do GLB enviado quando o ativo for integrado.