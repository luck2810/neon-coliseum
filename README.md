# Neon Coliseum

Jogo FPS 3D de duelo contra uma IA, com CSS e JavaScript embutidos no HTML. O Three.js e o GLTFLoader são carregados por CDN. A Hatsune Miku usa o asset externo `hatsune_miku.glb`.

## Como jogar

Mantenha `index.html` e `hatsune_miku.glb` na mesma pasta. Com conexão à internet, sirva a pasta por HTTP:

```bash
python3 -m http.server 8000
```

Depois acesse `http://localhost:8000/`.

## Controles

No celular, use o analógico virtual à esquerda para andar, arraste a área direita para mirar e toque nos botões para atirar, golpear, pular ou dar dash. As quatro cartas continuam disponíveis na parte inferior. A interface funciona em retrato e paisagem; esta é uma versão web para navegador, não um APK.

No computador:

- WASD: movimentar
- Espaço: pular
- Ctrl: correr
- Shift: dash
- Mouse: mirar; clique esquerdo: atirar
- E ou F: ataque corpo a corpo
- 1, 2, 3 e 4: usar cartas
- R: finalizar quando disponível

## Modelo 3D

Hatsune Miku por Tigerar1, no [Sketchfab](https://sketchfab.com/3d-models/hatsune-miku-34f3e7daa4c64c8a8000ae7f90b01ceb). O GLB anexado identifica a licença Sketchfab Standard ([termos](https://sketchfab.com/licenses)), que restringe disponibilizar o asset como arquivo isolado para download ou extração. O repositório permanece privado; confirme os direitos antes de torná-lo público.

## Estado

Esta versão é single-player contra a IA. O modelo recebido não tem esqueleto nem animações, então a personagem acompanha o movimento da IA sem animação de membros. Salas online para partidas 1v1 ainda não estão implementadas.
