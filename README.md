# Neon Coliseum

Neon Coliseum é um duelo FPS 3D em uma página HTML com CSS e JavaScript embutidos. Three.js, GLTFLoader, QRCode.js e Trystero são carregados por CDN. Os modelos 3D e retratos ficam como arquivos ao lado das páginas; as faixas de música ficam em `assets/audio/`.

**Jogue:** [Neon Coliseum no GitHub Pages](https://luck2810.github.io/neon-coliseum/)

**Repositório público:** [luck2810/neon-coliseum](https://github.com/luck2810/neon-coliseum)

## Personagens

Antes da partida, escolha entre Hatsune Miku, Kasane Teto, Steve, Satoru Gojo e Chaves. No modo solo, o bot é sorteado uniformemente entre todos os personagens cadastrados, exceto o escolhido pelo jogador; não há confrontos fixos. No X1, o Jogador 1 escolhe primeiro e o Jogador 2 pode escolher qualquer um dos outros quatro personagens. A escolha repetida é bloqueada.

- **Hatsune Miku — Pulso Harmônico:** recupera 18 pontos de vida. Recarga de 18 segundos. Ative com `Q` no PC ou pelo botão **CURAR** no celular.
- **Kasane Teto — Carga Carmesim:** prepara o próximo tiro para causar 20 de dano em vez de 12. O projétil e o canhão da Teto usam tons vermelhos. Recarga de 12 segundos. Ative com `Q` ou pelo botão **CARGA** no celular.
- **Steve — Flecha Reforçada:** dispara a flecha 3D enviada e prepara um próximo tiro com 20 de dano em vez de 12. O canhão é substituído por um arco 3D criado com geometria leve no próprio jogo; o arco recua e volta ao disparar. A flecha tem textura pixelada gerada no runtime. A bola de fogo especial existente não foi alterada.
- **Satoru Gojo — Infinito:** bloqueia dano por 3 segundos, com recarga de 20 segundos. O bot Gojo também pode ativá-lo quando detecta projéteis próximos. Apenas Gojo usa o Vazio Roxo como finalização.
- **Chaves — Lanche de Velocidade:** o ataque básico usa o sanduíche GLB enviado como arma visual e projétil arremessado. Com `Q`, Chaves come um sanduíche e recebe +40% de velocidade por 10 segundos; recarga de 18 segundos. Quando o rival estiver com 15 HP ou menos, `R` (ou o botão de finalização no celular) aciona a cinemática em terceira pessoa do martelo vermelho e amarelo. O martelo é apenas visual e não altera hitboxes ou dano fora da finalização.

O Steve usa o GLB rigado enviado. Ele tem 24 juntas, mas não traz clipes de animação: a caminhada usa poses procedurais nas pernas e uma oscilação vertical pequena, sem deslocar o visual para longe da raiz lógica. A tentativa de animar os braços para o disparo foi descartada por deformar o modelo; o disparo usa o recuo do arco e projétil separado. Arco, projéteis e visual não definem a hitbox.

O Gojo usa `satoru_gojo.glb`, modelo rigado enviado pelo usuário com uma skin de 32 juntas e um clipe de dança; o deslocamento vertical do quadril é removido na reprodução para manter o visual preso à raiz lógica.

A Miku usa `miku_vocaloid_animated.glb`, derivado separado do modelo rigado enviado, com os clipes esqueléticos `Idle_Breathing`, `Walk` e `Jump`. A caminhada fica em loop in-place: o jogo move apenas a raiz lógica e o modelo visual permanece alinhado ao personagem. Chaves usa `chaves.glb`, o GLB enviado, sem skin, esqueleto ou clipes de animação. Por isso, sua caminhada usa somente balanço, rotação e oscilação procedural do grupo visual preso à raiz lógica; braços e pernas não são deformados nem animados por ossos. A cinemática de finalização usa uma cópia do modelo estático e um martelo separado criado com geometria leve no jogo.

A Teto ativa usa `kasane_teto_psp_optimized.glb`, derivado do novo modelo rigado enviado: o skin e os 184 ossos são preservados; caminhada in-place e poses de salto/aterrissagem são animadas proceduralmente nos ossos, pois o GLB original não contém clipes. A raiz lógica continua controlando posição e hitbox.

`Jump` é um clipe de 0,72 s reproduzido uma vez quando a Miku remota está no ar. A IA do modo solo não pula atualmente; por isso, o clipe de salto aparece quando o rival humano salta no X1 online. A altura e a colisão continuam sob controle do jogo.

O modelo-base rigado da Miku é [“Miku Hatsune - VOCALOID - RIGGED”](https://sketchfab.com/3d-models/miku-hatsune-vocaloid-rigged-51dc73810b28440b94b04196e7030113), de [AZRAEL3D](https://sketchfab.com/AZRAEL3D), sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Modificações: foram adicionados os três clipes esqueléticos in-place e a integração ao jogo. O GLB original `hatsune_miku.glb` continua intacto; o crédito do modelo Tigerar1 permanece abaixo.

## Como jogar solo

Mantenha `index.html`, `duelo-neon.html`, `arena.js`, `satoru_gojo.glb`, `satoru_gojo_portrait.png`, `miku_vocaloid_animated.glb`, `kasane_teto_psp_optimized.glb`, `minecraft_steve_optimized_1024.glb`, `minecraft_arrow.glb`, `chaves.glb`, `chaves_sanduiche.glb` e os retratos PNG na mesma pasta. Mantenha também `assets/audio/menu_theme.mp3` e `assets/audio/battle_theme.mp3`. `duelo-neon.html` é a página alternativa espelhada de `index.html`. Preserve os GLBs originais enviados sem alterações; a variante anterior `kasane_teto_optimized_512.glb` continua preservada, mas o jogo agora carrega a Teto rigada.

Com internet, sirva a pasta por HTTP:

```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000/`, toque em **JOGAR SOLO**, escolha uma personagem e confirme. O modo solo não depende de sala online.

## Como jogar X1 online

O modo online usa [Trystero](https://github.com/dmotz/trystero), com relés públicos Nostr para sinalização e conexão direta entre navegadores por WebRTC. Não exige conta, chave de API nem servidor de jogo próprio. A sinalização depende de infraestrutura pública e sua disponibilidade não é garantida.

O host escolhe sua personagem como Jogador 1 antes de criar a sala e continua jogando. Depois de entrar pelo convite, o Jogador 2 escolhe uma das outras quatro personagens. A sala não inicia até o host confirmar que as escolhas são diferentes. O link e o QR code compartilham o convite.

Um link de `localhost` funciona só na máquina que serve o jogo; não o envie a outro aparelho. Ambos precisam de internet e de uma rede/navegador que permita WebRTC.

## Combate e controles

Tiros na cabeça causam 1,5× o dano de um tiro no corpo. A colisão usa o segmento percorrido pelo projétil entre frames e testa a hitbox da cabeça antes da hitbox do corpo. Isso reduz tiros que atravessam o alvo em um frame. O Steve tem cabeça configurada em `headY: 2.17` e raio de `0.33`; a hitbox corporal existente foi preservada. A colisão é calculada pela raiz lógica do rival, independentemente do GLB e da escala do arco ou flecha. O raio de colisão do projétil comum continua em `0.09`; o da bola de fogo continua em `0.18`.

No celular, use o analógico virtual à esquerda para andar, arraste a área direita para mirar e toque nos botões para atirar, golpear, pular, dar dash ou usar a habilidade especial. As cartas continuam utilizáveis enquanto outro dedo mantém o joystick pressionado. Os botões touch aparecem em celulares e tablets compatíveis.

No computador:

- WASD: movimentar
- Espaço: pular
- Ctrl: correr
- Shift: dash
- Mouse: mirar com cursor capturado e oculto; clique esquerdo: um tiro
- `T`: um tiro pelo teclado
- Mouse, `T` e botão touch compartilham cooldown de 0,45 s, igual para Miku, Teto e Steve. Segurar os controles não repete o disparo.
- `Q`: habilidade especial; para Chaves, comer o sanduíche e ganhar velocidade por 10 s
- E ou F: ataque corpo a corpo
- `1`, `2`, `3` e `4`: usar cartas
- `R`: finalizar quando disponível

## Arena e rede

A arena é um octógono fechado de aproximadamente 34 × 44 unidades, simétrico e dividido em ciano à esquerda e magenta à direita. As bases luminosas ficam nas extremidades laterais; o centro mantém os anéis e o disco, sem o cristal central, raios ou partículas orbitais removidos para reduzir custo visual. Há quatro conjuntos grandes de rocha/cristais integrados a pilares, quatro coberturas menores, barreiras energéticas e caixas metálicas escaláveis. Piso, circuitos, grades de parede, painéis equalizadores, holofotes e materiais emissivos compõem o visual; bloom é opcional e tem fallback para renderização direta.

Movimento, IA, tiros, puxões e limites do octógono consultam os mesmos colisores para paredes, rochas, pilares, barreiras e caixas. O jogador pode saltar e pousar no topo das caixas, caminhar sobre elas e descer; rochas e barreiras não são plataformas. No modo solo, os lutadores surgem em lados opostos voltados um para o outro; no X1, host e convidado usam as mesmas bases esquerda/direita. O bot é sorteado uniformemente entre todos os personagens cadastrados, exceto o escolhido pelo jogador: cada opção restante tem chance de 100% ÷ (N − 1). A lista é derivada do cadastro `CHARACTERS`, então novos personagens entram automaticamente no sorteio.

As poses são sincronizadas por WebRTC. O host publica vida, rodada e resultado compartilhados. O X1 é voltado a partidas casuais: não há servidor autoritativo contra trapaças, e clientes podem manipular o próprio navegador ou enviar eventos falsos.

WebRTC pode falhar em redes com NAT, firewall ou bloqueio de UDP. Este projeto não configura servidor TURN; nesses casos, pode ser necessária infraestrutura adicional. Consulte a [documentação da MDN sobre ICE, STUN e TURN](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Protocols).

## Otimizações para PC e celular

As rotinas de movimentação, IA e colisões reutilizam vetores auxiliares para reduzir alocações temporárias. A HUD evita reescrever texto que não mudou. Quando o jogo está parado, a cena não é renderizada a cada frame. O arco em primeira pessoa adapta escala e posição ao formato da tela, evitando ficar fora do quadro em telas estreitas. O bloom usa resolução reduzida e segue o ajuste adaptativo de escala; se os scripts de pós-processamento não carregarem, o jogo continua renderizando sem bloom.

O GLB enviado do Gojo foi mantido intacto. O modelo mede 1.273.272 bytes, contém quatro texturas embutidas, quatro meshes, uma skin de 32 juntas e um clipe com 22 canais; o clipe de dança toca em loop no rival.

O GLB rigado enviado da Teto foi mantido intacto. A cópia ativa usa Meshopt e quantização geométrica: caiu de 366.336 para 264.732 bytes (redução de 27,7%), mantendo as 184 juntas, os pesos de skin e as três texturas PNG de 128 × 256, 128 × 256 e 256 × 256. O modelo enviado não incluía animações; os ciclos são criados no runtime. A variante anterior `kasane_teto_optimized_512.glb` também permanece no projeto, sem ser carregada pela página. A Miku ativa usa um derivado rigado de 2.101.992 bytes; seu original `hatsune_miku.glb` também permanece intacto. O Steve otimizado ativo tem 186.276 bytes e texturas de até 1024 × 1024 pixels; o GLB original de 1.428.368 bytes permanece preservado. No jogo, a altura-alvo do Steve é 2,50 m, aplicada uniformemente para manter as proporções; a hitbox da cabeça acompanha a escala. O GLB da flecha copiado para o jogo mantém os 3.116 bytes originais. `steve_portrait.png` tem 512 × 512 pixels.

| Arquivo Teto | Tamanho | Total de pixels nas texturas |
|---|---:|---:|
| `kasane_teto_psp_with_bones.glb` original enviado | 366.336 bytes | 131.072 |
| `kasane_teto_psp_optimized.glb` ativo no jogo | 264.732 bytes | 131.072 |
| `kasane_teto.glb` original | 8,47 MB | 12.312.576 |
| `kasane_teto_optimized_512.glb` variante anterior preservada | 4,76 MB | 4.448.256 |

## Testes

Testes automatizados em Chromium confirmaram as cinco opções da seleção solo, incluindo Chaves, e o cálculo dinâmico de 25% para cada rival restante. O GLB da flecha retornou HTTP 200. Um disparo real do Steve e um disparo de teste atingiram o rival; a hitbox continuou causando dano mesmo com o visual do personagem oculto. A emulação touch no perfil 390 × 844 acionou o botão de tiro e criou o projétil. Os testes Chromium passaram sem exceções JavaScript. Na integração do Gojo, Chromium carregou o GLB animado, confirmou que Infinito bloqueia dano durante o efeito e que o dano volta após a expiração; o Vazio Roxo terminou a partida com o modelo Gojo na cena, enquanto Miku, Teto e Steve iniciaram a finalização padrão. No perfil touch 390 × 844, apareceram as cinco cartas e o botão de confirmação ficou acessível. Nesta atualização, Chromium verificou o carregamento do GLB do sanduíche, sua exibição como arma do jogador, a animação/contagem do especial e o uso da tecla `T` para o ataque básico; o arquivo do modelo retornou HTTP 200.

Testes de áudio em Chromium desktop e na emulação móvel confirmaram HTTP 200 para os dois arquivos, ausência de reprodução antes do primeiro gesto, troca menu → partida → menu e funcionamento do botão de silêncio.

Testes anteriores em Chromium verificaram a habilidade de cura da Miku, o tiro carregado da Teto e a distinção entre acerto na cabeça e no corpo. O teste de colisão atravessou a hitbox em um único passo de simulação e confirmou o dano crítico. Dois contextos Chromium independentes também criaram e entraram em uma sala P2P real. O Jogador 1 escolheu Teto; o Jogador 2 viu Miku disponível e Teto bloqueada. Depois da escolha, ambos entraram na rodada com personagens opostas e estado sincronizado.

A integração da Miku foi verificada no Chromium emulado: o GLB carregou com 14 meshes skinned e 388 ossos; os clipes `Idle_Breathing`, `Walk` e `Jump` carregaram com 27 canais cada. O ciclo `Walk` alterna as pernas e retorna à pose inicial; a máquina de estados foi exercitada como Idle → Walk → Jump → Idle, mantendo X/Z do modelo visual fixos enquanto a raiz lógica controla o deslocamento. O salto foi simulado no ambiente de teste pela altura do rival, não por uma partida online real entre dois aparelhos.

Nesta revisão, Chromium confirmou HTTP 200, carregamento de Three.js, bloom e decoder Meshopt; os checks cobriram spawns livres, limites chanfrados, passagem central, bloqueio de movimento e de tiros por paredes, rochas, barreiras e caixas, além de pouso/caminhada no topo da caixa. O arranjo reportou quatro conjuntos grandes, quatro coberturas menores, 48 colisores de rocha/pilar, oito caixas/barreiras e oito paredes. A Teto ativa carregou o GLB otimizado com 184 ossos, encontrou os 21 alvos de pose e apresentou mudanças de quaternion nos testes de caminhada e salto. No Chromium desktop e emulado a 390 × 844 com touch, não houve exceções JavaScript nem recursos com falha; a emulação móvel também confirmou o renderer e o bloom ativos. A captura limpa da planta está em `arena-preview.png`.

Os testes foram feitos em Chromium emulado, não em celulares físicos nem em redes de internet distintas. O benchmark existente também foi feito no sandbox e não comprova desempenho em dispositivos reais; suas médias variam entre execuções.

| Perfil emulado (benchmark anterior) | FPS médio | p50 do frame | p95 do frame |
|---|---:|---:|---:|
| Desktop, 1280 × 800 | 24,55 | 33,4 ms | 66,7 ms |
| Celular, 390 × 844, DPR 2 | 53,47 | 16,7 ms | 33,4 ms |

## Música de fundo

O menu usa `assets/audio/menu_theme.mp3` e a partida usa `assets/audio/battle_theme.mp3`. Ambas tocam em loop com volume moderado. Para respeitar o bloqueio de autoplay dos navegadores, a faixa do menu começa após o primeiro toque, clique ou tecla. O botão **SOM ON/OFF**, no canto superior direito, permite silenciar ou reativar a música.

- **Menu:** “Doodle menu like song”, de StumpyStrust, [OpenGameArt](https://opengameart.org/content/doodle-menu-like-song), sob [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
- **Partida:** “Fast fight / battle music (looped)”, editada por XCVG a partir da composição de Ville Nousiainen, [OpenGameArt](https://opengameart.org/content/fast-fight-battle-music-looped), sob [CC0](https://creativecommons.org/publicdomain/zero/1.0/). A atribuição ao compositor original é opcional; [SoundCloud](https://soundcloud.com/mutkanto).

## Créditos dos modelos

- Hatsune Miku, modelo de Tigerar1 no [Sketchfab](https://sketchfab.com/3d-models/hatsune-miku-34f3e7daa4c64c8a8000ae7f90b01ceb). A autorização de redistribuição pública foi confirmada pelo responsável pelo projeto.
- Kasane Teto, modelo de 雨宮レン no [Sketchfab](https://sketchfab.com/3d-models/kasane-teto-3723b5ba26124cc39da03fd9f9b2b128), licenciado sob [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). A atribuição é mantida aqui e o modelo é incluído sob essa licença.
- “Kasane Teto PSP (With Bones)”, de [zHairezt](https://sketchfab.com/zHairezt), [modelo no Sketchfab](https://sketchfab.com/3d-models/kasane-teto-psp-with-bones-6aefc70c7ee24fe394840d3df73b33a7), sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). O GLB original enviado foi preservado; a cópia ativa foi quantizada/comprimida com Meshopt e recebeu animações procedurais in-place no jogo.
- Steve rigado, por Bully Magraptor ([irex6510](https://sketchfab.com/irex6510)), [Minecraft Steve Rigged](https://sketchfab.com/3d-models/minecraft-steve-rigged-fbe1d1fab86d47b09171608103af3b2d), sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Foi usada uma variante otimizada para o jogo; o original enviado foi preservado.
- Satoru Gojo, modelo GLB fornecido pelo usuário (`gojo_satoru_dance__jujutsu_kaisen.glb`); a fonte e licença não foram incluídas no arquivo recebido.
- Flecha 3D, por None_Yaroslav, [Minecraft Arrow](https://sketchfab.com/3d-models/minecraft-arrow-aca5c0135bc744bc96eba96f7e3a2c99), sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). A cópia ativa não altera o GLB original; a textura simples é criada no runtime.

O arco não é um modelo externo: é uma montagem de geometrias 3D leves criada no código do jogo.
