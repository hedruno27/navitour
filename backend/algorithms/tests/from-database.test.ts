import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { networkFromDatabase } from '../src/from-database.ts';
import { buildGraph } from '../src/graph.ts';
import { planJourney } from '../src/planner.ts';
import { coordOf, lineA, lineB, stops } from './fixtures/toy.ts';

const dbJson = {
  city: 'puno',
  stops: stops.map((s) => ({ id: s.id, name: s.name, coord: [...s.coord] })),
  lines: [
    {
      id: 'A:ida', code: 'A', sign: null, vehicle: 'camioneta_rural', fare: 1, headwayMinutes: 4, speedKmh: 20, verified: true,
      stopIds: [...lineA.stopIds], pathMeters: [0, 700, 1400, 2100, 2800],
    },
    {
      id: 'B:ida', code: 'B', sign: 'SUR – NORTE', vehicle: 'micro', fare: null, headwayMinutes: null, speedKmh: null,
      stopIds: [...lineB.stopIds], pathMeters: [null, null, null, null, null],
    },
  ],
};

describe('networkFromDatabase', () => {
  it('convierte el JSON de transit_network() y calcula minutos con la velocidad de la ruta', () => {
    const net = networkFromDatabase(dbJson);
    assert.equal(net.city, 'puno');
    const a = net.lines[0]!;
    assert.equal(a.sign, undefined);
    assert.equal(a.headwayMinutes, 4);
    // 700 m a 20 km/h = 2.1 min
    assert.deepEqual(a.segmentMinutes?.map((m) => Math.round(m * 100) / 100), [2.1, 2.1, 2.1, 2.1]);
    // Sin velocidad ni recorrido: los estima el grafo.
    assert.equal(net.lines[1]!.segmentMinutes, undefined);
    assert.equal(net.lines[1]!.fare, null);
  });

  it('una tarifa sin confirmar deja el total en null (no inventa montos)', () => {
    const graph = buildGraph(networkFromDatabase(dbJson));
    const soloA = planJourney(graph, coordOf('A0'), coordOf('A4'));
    assert.equal(soloA?.totalFare, 1);
    const conB = planJourney(graph, coordOf('A0'), coordOf('B4'));
    assert.equal(conB?.transfers, 1);
    assert.equal(conB?.totalFare, null);
  });

  it('marca el viaje como de prueba si alguna combi no tiene recorrido verificado', () => {
    const graph = buildGraph(networkFromDatabase(dbJson));
    assert.equal(planJourney(graph, coordOf('A0'), coordOf('A4'))?.verified, true);
    const conB = planJourney(graph, coordOf('A0'), coordOf('B4'));
    assert.equal(conB?.verified, false);
    assert.deepEqual(conB?.legs.filter((l) => l.kind === 'ride').map((l) => l.verified), [true, false]);
  });

  it('rechaza datos mal formados', () => {
    assert.throws(() => networkFromDatabase(null), /Red inválida/);
    assert.throws(() => networkFromDatabase({ stops: [{ id: 'x', coord: [999, 0] }], lines: [] }), /coordenada/);
    assert.throws(
      () => networkFromDatabase({ stops: [], lines: [{ ...dbJson.lines[0], vehicle: 'tren' }] }),
      /vehículo desconocido/,
    );
  });
});
