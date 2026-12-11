# Neon Coliseum

Jogo FPS 3D de duelo em uma página HTML única, com CSS e JavaScript embutidos. Three.js, GLTFLoader, QRCode.js e Trystero são carregados por CDN. O modelo `hatsune_miku.glb` é o rival no modo solo e também representa o adversário remoto no X1. A Miku usa um canhão compacto preso ao braço; os tiros normais continuam como pequenas esferas.

**Jogue:** [Neon Coliseum no GitHub Pages](https://luck2810.github.io/neon-coliseum/)

**Repositório público:** [luck2810/neon-coliseum](https://github.com/luck2810/neon-coliseum)

## Como jogar solo

Mantenha `index.html` e `hatsune_miku.glb` na mesma pasta. Com internet, sirva a pasta por HTTP:

```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000/` e toque em **JOGAR SOLO**. O jogo continua funcionando contra a IA sem criar uma sala online.

## Arena, cobertura e caminhada da Miku

A arena agora é retangular, com piso de 46 × 36 unidades e limites de movimento de ±20,6 no eixo X e ±15,6 no eixo Z. Há seis pilares e quatro caixas; movimento, IA, projéteis e puxão respeitam as colisões e os limites.

A Miku recebe uma animação procedural ao andar, com balanço, inclinação e oscilação vertical. O GLB não tem esqueleto, então as pernas não articulam. A física do pulo foi mantida.

## Como jogar X1 online

O modo online usa [Trystero](https://github.com/dmotz/trystero) para sinalização padrão via relés públicos Nostr e conexão direta entre os navegadores por WebRTC. Não exige conta, chave de API nem servidor de jogo próprio. A sinalização usa infraestrutura pública, então sua disponibilidade não é garantida pelo jogo.

Para convidar alguém, o host toca em **CRIAR SALA 1V1 ONLINE** e compartilha o link ou QR code. O host é o Jogador 1 e continua jogando. O adversário abre o convite, toca em **ENTRAR** e joga como Jogador 2. A partida começa quando ele se conecta.

O link de `localhost` funciona somente na máquina que está servindo o jogo; não o envie como convite a outro aparelho. Ambos precisam de internet e de uma rede/navegador que permita WebRTC.

## Controles

No celular, use o analógico virtual à esquerda para andar, arraste a área direita para mirar e toque nos botões para atirar, golpear, pular ou dar dash. Os controles virtuais aparecem apenas em celulares e tablets compatíveis. Em PC e notebook, o jogo oculta essa camada e mantém as cartas na tela.

No computador:

- WASD: movimentar
- Espaço: pular
- Ctrl: correr
- Shift: dash
- Mouse: mirar com o cursor capturado e oculto; clique esquerdo: atirar uma vez
- T: atirar uma vez pelo teclado, útil em touchpads
- Mouse e T compartilham cadência de 0,22 s. Segurar qualquer um não repete tiros; cada novo disparo exige outro clique ou toque de tecla.
- E ou F: ataque corpo a corpo
- 1, 2, 3 e 4: usar cartas
- R: finalizar quando disponível

## Rede, autoridade e limitações

As poses do adversário são sincronizadas por WebRTC. O host publica o estado compartilhado de vida, rodada e resultado. O X1 é voltado a partidas casuais: não há servidor autoritativo contra trapaças, e clientes ainda podem manipular o próprio navegador ou enviar eventos falsos.

WebRTC pode falhar em redes com NAT, firewall ou bloqueio de UDP. Este projeto não configura servidor TURN. Nesses casos, pode ser necessário adicionar infraestrutura TURN, que pode ter custo. Consulte a [documentação da MDN sobre ICE, STUN e TURN](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Protocols).

## Testes

O modo online foi testado com dois contextos Chromium independentes na mesma máquina. Foram confirmados criação e entrada de sala, papéis de host/convidado, dano sincronizado nos dois sentidos, resultado compartilhado e reinício da rodada.

Os controles foram testados em Chromium emulado. Em viewport móvel de 390×844, o personagem continuou se movendo enquanto uma carta era ativada com um segundo dedo; a carta foi consumida uma única vez e não houve exceções JavaScript. Em desktop 1280×800, WASD continuou movendo o personagem enquanto a tecla `2` ativava uma carta, também sem exceções.
O teste do rival confirmou que o disparo normal e a rajada tripla saem da boca do canhão como projéteis `SphereGeometry` de raio 0,09. A carta Bola de Fogo permanece um efeito separado.

O teste da arena confirmou o piso retangular de 46 × 36, quatro caixas, salto ativo, limite de movimento, colisão de jogador e projétil com as caixas e transformação de caminhada da Miku. Também verificou que a IA permanece dentro dos limites e fora dos obstáculos, sem exceções JavaScript.

O teste de entradas confirmou a captura do cursor e a suavização de mira, disparo pelo `T` e pelo mouse, um projétil por acionamento, cooldown compartilhado mesmo com entradas simultâneas e ausência de repetição ao segurar. Em Chromium, os botões virtuais ficaram ocultos em desktop e laptop touch e visíveis em Android mobile. O GLB da Miku carregou como bot no modo solo.

O site publicado e o arquivo GLB responderam HTTP 200. Os testes de jogo não foram feitos em celulares físicos nem em redes distintas.

## Modelo 3D

Hatsune Miku por Tigerar1, no [Sketchfab](https://sketchfab.com/3d-models/hatsune-miku-34f3e7daa4c64c8a8000ae7f90b01ceb). O arquivo `hatsune_miku.glb` está incluído com autorização de redistribuição pública confirmada pelo responsável pelo projeto.
