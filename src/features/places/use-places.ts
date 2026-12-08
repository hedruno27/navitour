import { useMemo } from 'react';

import { MOCK_CITY, MOCK_PLACES } from './mock-places';
import { nearbyPlaces, searchPlaces } from './search';

/**
 * Lugares para Inicio: cercanos y resultados de búsqueda.
 * Hoy usa datos de ejemplo; cuando exista la API, solo cambia este hook.
 */
export function usePlaces(query: string) {
  const nearby = useMemo(() => nearbyPlaces(MOCK_PLACES), []);
  const results = useMemo(() => searchPlaces(MOCK_PLACES, query), [query]);
  return { city: MOCK_CITY, nearby, results, isSearching: query.trim().length > 0 };
}
