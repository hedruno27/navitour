# @navitour/algorithms

Cálculo de la ruta óptima en combi para NaviTour (Dijkstra / A*). Es TypeScript puro, sin Firebase ni Expo,
para poder probarlo y medirlo aislado (meta del PRD: **< 2 s** por consulta).

```bash
npm install
npm test            # tests unitarios (node:test, Node ≥ 22.18 ejecuta .ts directamente)
npm run benchmark   # mide la meta de < 2 s en una ciudad sintética más grande que Puno
npm run benchmark:real  # lo mismo con la red real (antes: `npm run db:network` en la raíz)
npm run typecheck
npm run build       # compila a dist/ (para Cloud Functions o un servicio Node)
```

## Uso

```ts
import { buildGraph, planJourney } from '@navitour/algorithms';

const graph = buildGraph({ stops, lines });       // una vez, al arrancar
const journey = planJourney(graph, [lng, lat], [lng, lat]); // por consulta
// journey.legs → caminar / combi (línea, paradero de subida y bajada, paraderos) / caminar
// journey.totalMinutes, totalFare, transfers — o null si no hay forma de llegar
```

## Modelo

- **Entrada** (`Network`): paraderos con coordenadas y líneas. Cada **sentido** de una ruta autorizada es una
  línea (`RTU-06A:ida`, `RTU-06A:vuelta`) con sus paraderos en orden, tarifa y, si se conocen, frecuencia
  (`headwayMinutes`) y minutos entre paraderos (`segmentMinutes`). Viene de PostGIS (`routes`, `stops`,
  `route_stops`).
- **Grafo**: un nodo por paradero físico y uno por «paradero dentro de una línea». Aristas:
  - *subir*: espera = frecuencia / 2, más una penalización por subida que desalienta transbordos;
  - *viajar*: al paradero siguiente de la línea;
  - *bajar*: costo 0;
  - *caminar*: entre paraderos cercanos, para transbordar.
- **Consulta**: el origen y el destino del usuario se agregan como nodos virtuales. Se conectan caminando a
  los paraderos a ≤ 800 m, y entre sí directamente si están a ≤ 1,5 km.
- **A\***: la heurística es la distancia en línea recta al destino dividida entre la velocidad máxima del
  grafo. Es consistente, así que A* da el mismo óptimo que Dijkstra explorando cerca de la mitad de los nodos
  (lo verifican los tests).

Los parámetros (velocidad a pie en altura, velocidad de la combi, penalización por transbordo, peso de la
tarifa…) están en `DEFAULT_GRAPH_OPTIONS` y `DEFAULT_PLAN_OPTIONS`.
