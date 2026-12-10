# Neon Coliseum

Jogo FPS 3D de duelo em uma página HTML única, com CSS e JavaScript embutidos. O Three.js, o GLTFLoader, o QRCode.js e o Trystero são carregados por CDN. O adversário solo usa o modelo externo `hatsune_miku.glb`.

## Como jogar solo

Mantenha `index.html` e `hatsune_miku.glb` na mesma pasta. Com internet, sirva a pasta por HTTP:

```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000/` e toque em **JOGAR SOLO**. O jogo continua funcionando contra a IA sem criar uma sala online.

## Como jogar X1 online

O modo online usa [Trystero](https://github.com/dmotz/trystero) para sinalização padrão via relés públicos Nostr e conexão direta entre os navegadores por WebRTC. Não exige conta, chave de API nem servidor de jogo próprio. A sinalização usa infraestrutura pública, então sua disponibilidade não é garantida pelo jogo.

Para convidar alguém, publique `index.html` e `hatsune_miku.glb` juntos em um endereço HTTPS acessível pela internet. O host toca em **CRIAR SALA 1V1 ONLINE** e compartilha o link exibido ou o QR code. O host é o Jogador 1 e continua jogando. O adversário abre o convite, toca em **ENTRAR** e joga como Jogador 2. A partida começa quando ele se conecta.

O link de `localhost` funciona somente na máquina que está servindo o jogo; não o envie como convite a outro aparelho. Ambos precisam de internet e de uma rede/navegador que permita WebRTC.

## Controles

No celular, use o analógico virtual à esquerda para andar, arraste a área direita para mirar e toque nos botões para atirar, golpear, pular ou dar dash. As quatro cartas continuam disponíveis na tela. A interface se adapta a retrato e paisagem; é uma versão para navegador, não um APK.

No computador:

- WASD: movimentar
- Espaço: pular
- Ctrl: correr
- Shift: dash
- Mouse: mirar; clique esquerdo: atirar
- E ou F: ataque corpo a corpo
- 1, 2, 3 e 4: usar cartas
- R: finalizar quando disponível

## Rede, autoridade e limitações

As poses do adversário são sincronizadas por WebRTC. O host publica o estado compartilhado de vida, rodada e resultado. O X1 é voltado a partidas casuais: não há servidor autoritativo contra trapaças, e clientes ainda podem manipular o próprio navegador ou enviar eventos falsos.

WebRTC pode falhar em redes com NAT, firewall ou bloqueio de UDP. Este projeto não configura servidor TURN. Nesses casos, pode ser necessário adicionar infraestrutura TURN, que pode ter custo. Consulte a [documentação da MDN sobre ICE, STUN e TURN](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Protocols).

O modo online foi testado com dois contextos Chromium independentes na mesma máquina, pela página servida localmente. Foram confirmados criação e entrada de sala, papéis de host/convidado, dano sincronizado nas duas direções, resultado compartilhado e reinício da rodada. A tela de sala e a partida também foram verificadas em viewport móvel emulado de 390×844, sem overflow e sem exceções JavaScript. O teste não usou dois aparelhos físicos, redes distintas nem uma hospedagem pública HTTPS.

## Modelo 3D

Hatsune Miku por Tigerar1, no [Sketchfab](https://sketchfab.com/3d-models/hatsune-miku-34f3e7daa4c64c8a8000ae7f90b01ceb). O GLB anexado identifica a licença Sketchfab Standard ([termos](https://sketchfab.com/licenses)), que restringe disponibilizar o asset como arquivo isolado para download ou extração. O repositório permanece privado; confirme os direitos antes de torná-lo público.
