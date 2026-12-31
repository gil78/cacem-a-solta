# Cacém à Solta

Jogo 3D original de mundo aberto passado em Agualva-Cacém. Corre no browser (WebGL2), com three.js.

## Jogar

No browser: https://gil78.github.io/cacem-a-solta/

No teu computador:

```
cd jogo
python3 -m http.server 8000
```

Depois abre http://localhost:8000. Não funciona ao abrir o `index.html` diretamente, porque o browser bloqueia os módulos sem servidor.

## Pastas

- `jogo/`: o jogo pronto a correr.
- `ferramentas/`: os programas Python que geraram o mapa, as texturas, os carros e as pessoas. Os dados em bruto do Overture não estão aqui, por serem grandes. Alguns programas foram feitos para a máquina onde o jogo foi criado e podem precisar de ajustes.

## O que é real e o que é aproximado

O traçado e o nome das ruas, o contorno dos edifícios, a linha de comboio, as passadeiras, as paragens e o relevo vêm de dados públicos. A altura é estimada em 3737 dos 4231 edifícios. Fachadas, cores, candeeiros, carros estacionados, número de vias, setas e parte das árvores são gerados ou aproximados. A história, as personagens e as marcas dos carros são inventadas.

## Créditos e licenças

- Mapa: © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright), via [Overture Maps](https://overturemaps.org) (versão 2026-12-16.0). Os dados derivados em `jogo/data/` (`grafo`, `edificios`, `objetos`, `longe`, `terreno`) e `jogo/tex/mapa.png` estão disponíveis sob a [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- Lojas: Overture Places (CDLA-Permissive 2.0).
- Relevo: Terrain Tiles (Mapzen, AWS Open Data).
- Motor: [three.js](https://threejs.org) 0.186.1, licença MIT (`jogo/lib/LICENSE-three.txt`).
