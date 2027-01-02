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

O traçado e o nome das ruas, o contorno dos edifícios, a linha de comboio, as passadeiras, as paragens e o relevo vêm de dados públicos. Dos 2146 prédios, 1888 têm o número de pisos da base de moradas do INE, 50 seguem o prédio encostado e 208 são estimados. Nas moradias, 274 de 1432 têm pisos do INE e as outras são estimadas. Os números de porta vêm da mesma base, mas o sítio exato da porta na fachada é aproximado. Só há comércio onde o OpenStreetMap ou o Overture o registam (283 lojas), e o registo pode estar desatualizado. Fachadas, varandas, cores, candeeiros, carros estacionados, número de vias, setas e parte das árvores são gerados ou aproximados. A história, as personagens, as caras, os gangues e as marcas dos carros e das motas são inventados. O interior das lojas (178 das 259 colocadas têm porta aberta), os preços, as esplanadas, o equipamento dos parques e as pessoas são inventados. O sítio de 9 parques infantis e 10 campos de jogos vem do OpenStreetMap; os campos sem modalidade registada aparecem como campos de futebol, e o parque infantil do Jardim dos Bons Amigos é aproximado. As crianças não podem ser atropeladas nem agredidas. O sítio dos semáforos e das passadeiras com semáforo, e o sítio, o nome e as linhas das paragens, vêm do OpenStreetMap; só há abrigo nas paragens onde ele está registado. Os tempos dos semáforos, o desenho das paragens, o sítio dos painéis publicitários e os anúncios são inventados. Todos os prédios têm porta: onde o INE não regista número, a entrada foi posta na fachada com melhor acesso à rua. As escadas de rua estão no sítio registado no OpenStreetMap, com o número de degraus calculado pelo relevo.

## Créditos e licenças

- Mapa: © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright), via [Overture Maps](https://overturemaps.org) (versão 2026-12-16.0). Os dados derivados em `jogo/data/` (`grafo`, `edificios`, `objetos`, `parques`, `longe`, `terreno`) e `jogo/tex/mapa.png` estão disponíveis sob a [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- Lojas: OpenStreetMap (ODbL, `ferramentas/osm_lojas.txt`) e Overture Places (CDLA-Permissive 2.0).
- Moradas e pisos: Instituto Nacional de Estatística, via [OpenAddresses](https://openaddresses.io), licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), dados adaptados.
- Referência visual: fotografias do Mapillary e do Wikimedia Commons. Nenhuma é usada como textura.
- Relevo: Terrain Tiles (Mapzen, AWS Open Data).
- Motor: [three.js](https://threejs.org) 0.186.1, licença MIT (`jogo/lib/LICENSE-three.txt`).
