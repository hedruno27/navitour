import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

export type LocationState =
  | { status: 'searching' }
  | { status: 'denied' }
  | { status: 'ok'; coords: { latitude: number; longitude: number } };

/**
 * Pide permiso de ubicación (solo mientras se usa la app) y sigue la posición.
 * Sin permiso, la app sigue funcionando: el turista marca su origen en el mapa.
 */
export function useLocationStatus(): LocationState {
  const [state, setState] = useState<LocationState>({ status: 'searching' });

  useEffect(() => {
    let subscription: Location.LocationSubscription | undefined;
    let cancelled = false;

    (async () => {
      try {
        const { granted } = await Location.requestForegroundPermissionsAsync();
        if (cancelled) return;
        if (!granted) {
          setState({ status: 'denied' });
          return;
        }
        subscription = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.Balanced, distanceInterval: 20 },
          ({ coords }) => setState({ status: 'ok', coords: { latitude: coords.latitude, longitude: coords.longitude } }),
        );
        if (cancelled) subscription.remove();
      } catch {
        // GPS apagado en el sistema o no disponible.
        if (!cancelled) setState({ status: 'denied' });
      }
    })();

    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, []);

  return state;
}
