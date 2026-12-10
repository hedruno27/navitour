import { useEffect, useMemo, useState } from 'react';

import { useLocationStatus } from '@/features/location/use-location-status';
import { cacheRoute } from '@/features/offline/route-cache';
import { MOCK_PLACES } from '@/features/places/mock-places';
import type { Route } from '@/types/route';

import { planRouteToPlace } from './plan-route';

/** Cuánto esperar el primer GPS antes de calcular desde el punto de ejemplo. */
const GPS_WAIT_MS = 4000;
/**
 * Rutas ya calculadas en esta sesión, por destino: resultado y seguimiento muestran la misma
 * ruta. Al reabrir la app se recalculan desde la ubicación de ese momento.
 */
const computed = new Map<string, Route | null>();

/**
 * Ruta hacia un lugar, calculada en el celular con el algoritmo real (A*) sobre la red de Puno.
 * Toda ruta consultada se guarda en SQLite para usarla sin internet (PRD §5.1).
 * `loading` es true mientras se espera el primer GPS; `saved` indica si quedó guardada.
 */
export function useRoute(placeId: string | undefined) {
  const location = useLocationStatus();
  const [gpsTimedOut, setGpsTimedOut] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setGpsTimedOut(true), GPS_WAIT_MS);
    return () => clearTimeout(timer);
  }, []);

  const origin = location.status === 'ok' ? location.coords : null;
  const ready = location.status !== 'searching' || gpsTimedOut;

  // Se calcula una sola vez por destino, con el GPS del momento: las lecturas siguientes no
  // recalculan (el viaje en curso no debe «saltar»), por eso `origin` no está en las dependencias.
  const route = useMemo<Route | null | undefined>(() => {
    if (!placeId) return null;
    const cached = computed.get(placeId);
    if (cached !== undefined) return cached;
    if (!ready) return undefined;
    const place = MOCK_PLACES.find((p) => p.id === placeId);
    const next = place ? planRouteToPlace(place, origin) : null;
    computed.set(placeId, next);
    return next;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placeId, ready]);

  useEffect(() => {
    if (!route) return;
    let cancelled = false;
    cacheRoute(route)
      .then((ok) => !cancelled && setSaved(ok))
      .catch(() => !cancelled && setSaved(false));
    return () => {
      cancelled = true;
    };
  }, [route]);

  return { route: route ?? null, loading: route === undefined && !!placeId, saved };
}
