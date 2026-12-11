# Neon Coliseum

Neon Coliseum é um duelo FPS 3D em uma página HTML única, com CSS e JavaScript embutidos. Three.js, GLTFLoader, QRCode.js e Trystero são carregados por CDN. Os modelos 3D e retratos ficam como arquivos ao lado da página.

**Jogue:** [Neon Coliseum no GitHub Pages](https://luck2810.github.io/neon-coliseum/)

**Repositório público:** [luck2810/neon-coliseum](https://github.com/luck2810/neon-coliseum)

## Personagens

Antes da partida, escolha entre Hatsune Miku e Kasane Teto. No modo solo, a IA usa automaticamente a personagem que sobrar. No X1, o Jogador 1 escolhe primeiro; o Jogador 2 só pode selecionar a outra. O host valida a escolha antes de iniciar a rodada.

- **Hatsune Miku — Pulso Harmônico:** recupera 18 pontos de vida. Recarga de 18 segundos. Ative com `Q` no PC ou pelo botão **CURAR** no celular.
- **Kasane Teto — Carga Carmesim:** prepara o próximo tiro para causar 20 de dano em vez de 12. O projétil e o canhão da Teto usam tons vermelhos. Recarga de 12 segundos. Ative com `Q` ou pelo botão **CARGA** no celular.

A caminhada é procedural: os modelos originais não têm esqueleto nem animações embutidas. O jogo aplica balanço, inclinação e oscilação ao grupo visual, mas não articula as pernas.

## Como jogar solo

Mantenha `index.html`, os dois arquivos GLB e os retratos PNG na mesma pasta. Com internet, sirva a pasta por HTTP:

```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000/`, toque em **JOGAR SOLO**, escolha uma personagem e confirme. A IA usa a personagem restante; o modo solo não depende de sala online.

## Como jogar X1 online

O modo online usa [Trystero](https://github.com/dmotz/trystero), com relés públicos Nostr para sinalização e conexão direta entre navegadores por WebRTC. Não exige conta, chave de API nem servidor de jogo próprio. A sinalização depende de infraestrutura pública e sua disponibilidade não é garantida.

O host escolhe sua personagem como Jogador 1 antes de criar a sala e continua jogando. Depois de entrar pelo convite, o Jogador 2 escolhe a personagem restante. A sala não inicia até o host confirmar que as escolhas são diferentes. O link e o QR code compartilham o convite.

Um link de `localhost` funciona só na máquina que serve o jogo; não o envie a outro aparelho. Ambos precisam de internet e de uma rede/navegador que permita WebRTC.

## Combate e controles

Tiros na cabeça causam 1,5× o dano de um tiro no corpo. A colisão usa o segmento percorrido pelo projétil entre frames e testa a hitbox da cabeça antes da hitbox do corpo. Isso reduz tiros que atravessam o alvo em um frame.

No celular, use o analógico virtual à esquerda para andar, arraste a área direita para mirar e toque nos botões para atirar, golpear, pular, dar dash ou usar a habilidade especial. As cartas continuam utilizáveis enquanto outro dedo mantém o joystick pressionado. Os botões touch aparecem em celulares e tablets compatíveis.

No computador:

- WASD: movimentar
- Espaço: pular
- Ctrl: correr
- Shift: dash
- Mouse: mirar com cursor capturado e oculto; clique esquerdo: um tiro
- `T`: um tiro pelo teclado
- Mouse e `T` compartilham cooldown de 0,22 s. Segurar os controles não repete o disparo.
- `Q`: habilidade especial
- E ou F: ataque corpo a corpo
- `1`, `2`, `3` e `4`: usar cartas
- `R`: finalizar quando disponível

## Arena e rede

A arena é retangular, com piso de 46 × 36 unidades, seis pilares e quatro caixas de cobertura. Movimento, IA, projéteis e puxão respeitam colisões e limites.

As poses são sincronizadas por WebRTC. O host publica vida, rodada e resultado compartilhados. O X1 é voltado a partidas casuais: não há servidor autoritativo contra trapaças, e clientes podem manipular o próprio navegador ou enviar eventos falsos.

WebRTC pode falhar em redes com NAT, firewall ou bloqueio de UDP. Este projeto não configura servidor TURN; nesses casos, pode ser necessária infraestrutura adicional. Consulte a [documentação da MDN sobre ICE, STUN e TURN](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Protocols).

## Testes

Testes automatizados em Chromium verificaram a seleção das duas personagens, o carregamento dos GLBs e retratos, a habilidade de cura da Miku, o tiro carregado da Teto e a distinção entre acerto na cabeça e no corpo. O teste de colisão atravessou a hitbox em um único passo de simulação e confirmou o dano crítico.

Dois contextos Chromium independentes também criaram e entraram em uma sala P2P real. O Jogador 1 escolheu Teto; o Jogador 2 viu Miku disponível e Teto bloqueada. Depois da escolha, ambos entraram na rodada com personagens opostas e estado sincronizado.

Os testes de controles confirmaram movimento enquanto uma carta era usada em multitouch e enquanto uma tecla era pressionada no desktop. Também verificaram Pointer Lock, disparo único, cooldown compartilhado e visibilidade adequada dos controles touch. O modo de jogo e os testes passaram sem exceções JavaScript.

Os testes foram feitos em Chromium emulado, não em celulares físicos nem em redes de internet distintas.

## Créditos dos modelos

- Hatsune Miku, modelo de Tigerar1 no [Sketchfab](https://sketchfab.com/3d-models/hatsune-miku-34f3e7daa4c64c8a8000ae7f90b01ceb). A autorização de redistribuição pública foi confirmada pelo responsável pelo projeto.
- Kasane Teto, modelo de 雨宮レン no [Sketchfab](https://sketchfab.com/3d-models/kasane-teto-3723b5ba26124cc39da03fd9f9b2b128), licenciado sob [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). A atribuição é mantida aqui e o modelo é incluído sob essa licença.
