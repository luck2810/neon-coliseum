# Arquitetura — Neon Coliseum

## Aplicação e coordenadas

O jogo continua servido por `index.html` e `duelo-neon.html`, com lógica de partida em Three.js r128 e câmera em primeira pessoa. A geometria estática da nova arena ficará em `arena.js`, compartilhada pelas duas páginas, para evitar que cópias do mapa se afastem. O layout usa X como largura esquerda/direita (34 unidades) e Z como comprimento da arena (44 unidades), com um octógono de cantos chanfrados.

## Construção da arena

`arena.js` constrói o piso octogonal, a malha de grade recortada pelos limites, circuitos, oito paredes, estrutura metálica, detalhes de equalizador, holofotes, bases de spawn, quatro conjuntos de rocha/pilar e quatro coberturas centrais. O núcleo central usa anéis ciano/magenta e partículas leves. As cores, geometrias reutilizáveis e malhas instanciadas limitam draw calls e custo em aparelhos móveis.

## Colisões

O módulo retorna uma única descrição de layout e seus coletores físicos: círculos para pilares/rochas, AABBs para caixas e barreiras, e caixas orientadas para segmentos de parede. A mesma descrição é consultada pelo movimento e pelos testes de segmento dos projéteis. A função de limite do octógono também considera o raio do jogador e evita atravessar os quatro cantos chanfrados. Os efeitos decorativos não recebem colisores.

## Renderização e desempenho

Os materiais emissivos definem os detalhes neon. O bloom será de baixa intensidade e resolução adaptada ao renderer existente; se o pós-processamento não carregar, a cena ainda renderiza diretamente pelo Three.js. A lógica de movimento, câmera, HUD, cartas, áudio, IA e rede permanece no código atual.

## Validação

Verificar em Chromium a geometria carregada, as posições de spawn, o bloqueio de movimento e tiros nas paredes/coberturas, o acesso ao centro, o arranjo solo/X1, a renderização no retrato móvel, a sequência de vitória/reinício e a sincronização das duas páginas. Confirmar também que nenhum modelo GLB foi modificado.

## Teto rigada e plataformas

A cópia enviada da Teto será mantida separada da variante otimizada em runtime. O visual será clonado com `SkeletonUtils`, normalizado uma vez e dirigido por uma pose procedural in-place ligada à fase de caminhada e à altura do rival; a raiz `enemy` continua dona da posição, orientação e hitbox. A animação não adiciona dependência de rede nem deslocamento de raiz embutido.

Caixas metálicas marcadas como plataformas oferecem altura superior e um collider vertical. O movimento horizontal testa a altura atual do jogador contra os lados da caixa; a física de descida calcula a plataforma mais alta que cruza entre os pés e pousa sobre ela. Barreiras baixas seguem bloqueando movimento e tiros, mas não são superfícies escaláveis.