import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { buildGraph } from '../src/graph.ts';
import { type Journey, planJourney, type RideLeg } from '../src/planner.ts';
import { mulberry32, randomPoint, syntheticCity } from './fixtures/synthetic.ts';
import { coordOf, lineA, lineAReturn, lineB, offsetNorth, stops, toyNetwork } from './fixtures/toy.ts';

const rides = (j: Journey): RideLeg[] => j.legs.filter((l): l is RideLeg => l.kind === 'ride');

describe('planJourney — red de juguete', () => {
  const graph = buildGraph(toyNetwork);

  it('una sola combi: camina, sube en A0, baja en A4, camina', () => {
    const j = planJourney(graph, offsetNorth(coordOf('A0'), 100), offsetNorth(coordOf('A4'), 100));
    assert.ok(j);
    assert.deepEqual(
      j.legs.map((l) => l.kind),
      ['walk', 'ride', 'walk'],
    );
    const [ride] = rides(j);
    assert.equal(ride!.lineId, 'A:ida');
    assert.equal(ride!.boardStopId, 'A0');
    assert.equal(ride!.alightStopId, 'A4');
    assert.deepEqual(ride!.stopIds, ['A0', 'A1', 'A2', 'A3', 'A4']);
    assert.equal(j.totalFare, 1);
    assert.equal(j.transfers, 0);
  });

  it('transbordo en el paradero compartido A2 y suma las tarifas', () => {
    const j = planJourney(graph, coordOf('A0'), coordOf('B4'));
    assert.ok(j);
    const r = rides(j);
    assert.deepEqual(
      r.map((x) => [x.lineCode, x.boardStopId, x.alightStopId]),
      [
        ['A', 'A0', 'A2'],
        ['B', 'A2', 'B4'],
      ],
    );
    assert.equal(j.transfers, 1);
    assert.equal(j.totalFare, 2.5);
  });

  it('respeta el sentido: sin la vuelta no se puede ir de A4 a A0', () => {
    assert.equal(planJourney(graph, coordOf('A4'), coordOf('A0')), null);
    const both = buildGraph({ stops, lines: [lineA, lineAReturn, lineB] });
    const j = planJourney(both, coordOf('A4'), coordOf('A0'));
    assert.ok(j);
    assert.equal(rides(j)[0]!.lineId, 'A:vuelta');
  });

  it('si el destino está cerca, solo caminar', () => {
    const from = coordOf('A1');
    const j = planJourney(graph, from, offsetNorth(from, 200));
    assert.ok(j);
    assert.deepEqual(
      j.legs.map((l) => l.kind),
      ['walk'],
    );
    assert.equal(j.totalFare, 0);
  });

  it('null si el origen queda lejos de todo paradero', () => {
    const far = offsetNorth(coordOf('A0'), 5000);
    assert.equal(planJourney(graph, far, coordOf('A4')), null);
  });

  it('el tiempo total suma caminatas, esperas y viaje', () => {
    const j = planJourney(graph, coordOf('A0'), coordOf('A4'));
    assert.ok(j);
    const sum = j.legs.reduce((s, l) => s + (l.kind === 'walk' ? l.minutes : l.waitMinutes + l.rideMinutes), 0);
    assert.ok(Math.abs(sum - j.totalMinutes) < 1e-9);
    // 4 tramos de ~640 m × 1.2 a 18 km/h ≈ 10 min, + 5 min de espera.
    assert.ok(j.totalMinutes > 13 && j.totalMinutes < 17, `${j.totalMinutes}`);
  });

  it('usa segmentMinutes cuando la línea los trae', () => {
    const slow = buildGraph({ stops, lines: [{ ...lineA, segmentMinutes: [5, 5, 5, 5] }] });
    const j = planJourney(slow, coordOf('A0'), coordOf('A4'));
    assert.equal(rides(j!)[0]!.rideMinutes, 20);
  });

  it('una tarifa más cara pesa si minutesPerSol > 0', () => {
    // Dos líneas idénticas en recorrido; la cara pasa más seguido.
    const cheap = { ...lineA, id: 'barata', fare: 1, headwayMinutes: 12 };
    const pricey = { ...lineA, id: 'cara', fare: 3, headwayMinutes: 8 };
    const net = { stops, lines: [cheap, pricey] };
    const fastest = planJourney(buildGraph(net), coordOf('A0'), coordOf('A4'));
    const thrifty = planJourney(buildGraph(net, { minutesPerSol: 5 }), coordOf('A0'), coordOf('A4'));
    assert.equal(rides(fastest!)[0]!.lineId, 'cara');
    assert.equal(rides(thrifty!)[0]!.lineId, 'barata');
  });
});

describe('buildGraph — validación de datos', () => {
  it('rechaza paraderos desconocidos, duplicados y tarifas inválidas', () => {
    assert.throws(() => buildGraph({ stops, lines: [{ ...lineA, stopIds: ['A0', 'ZZ'] }] }), /desconocido ZZ/);
    assert.throws(() => buildGraph({ stops: [...stops, stops[0]!], lines: [] }), /duplicado/);
    assert.throws(() => buildGraph({ stops, lines: [{ ...lineA, fare: -1 }] }), /Tarifa/);
    assert.throws(() => buildGraph({ stops, lines: [lineA, lineA] }), /Línea duplicada/);
    assert.throws(() => buildGraph({ stops, lines: [{ ...lineA, segmentMinutes: [1] }] }), /segmentMinutes/);
    assert.throws(() => buildGraph({ stops, lines: [{ ...lineA, stopIds: ['A0'] }] }), /al menos 2/);
  });

  it('rechaza coordenadas de consulta inválidas', () => {
    assert.throws(() => planJourney(buildGraph(toyNetwork), [Number.NaN, 0], coordOf('A0')), /inválida/);
  });
});

describe('A* frente a Dijkstra — ciudad sintética', () => {
  const city = syntheticCity({ seed: 11 });
  const graph = buildGraph(city);
  const rand = mulberry32(99);
  const queries = Array.from({ length: 150 }, () => [randomPoint(city.bounds, rand), randomPoint(city.bounds, rand)] as const);

  it('A* encuentra el mismo costo óptimo explorando menos nodos', () => {
    let found = 0;
    let settledA = 0;
    let settledD = 0;
    for (const [from, to] of queries) {
      const a = planJourney(graph, from, to, { algorithm: 'astar' });
      const d = planJourney(graph, from, to, { algorithm: 'dijkstra' });
      assert.equal(a === null, d === null);
      if (!a || !d) continue;
      found++;
      assert.ok(Math.abs(a.cost - d.cost) < 1e-6, `A* ${a.cost} vs Dijkstra ${d.cost}`);
      settledA += a.settledNodes;
      settledD += d.settledNodes;
    }
    assert.ok(found > queries.length * 0.8, `solo ${found} consultas con ruta`);
    assert.ok(settledA < settledD, `A* cerró ${settledA} nodos, Dijkstra ${settledD}`);
  });

  it('los tramos son coherentes: cada combi sube y baja en paraderos de su línea, en orden', () => {
    const lineById = new Map(city.lines.map((l) => [l.id, l]));
    for (const [from, to] of queries.slice(0, 40)) {
      const j = planJourney(graph, from, to);
      if (!j) continue;
      for (const r of rides(j)) {
        const ids = lineById.get(r.lineId)!.stopIds;
        const start = ids.indexOf(r.boardStopId);
        assert.deepEqual(ids.slice(start, start + r.stopIds.length), r.stopIds);
        assert.equal(r.stopIds.at(-1), r.alightStopId);
      }
      for (let i = 1; i < j.legs.length; i++) {
        assert.ok(!(j.legs[i]!.kind === 'walk' && j.legs[i - 1]!.kind === 'walk'), 'caminatas sin fusionar');
      }
    }
  });
});
