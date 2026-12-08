import { useEffect, useRef, useState } from 'react';
import { Vibration } from 'react-native';

import type { Route } from '@/types/route';

// SIMULACIÓN para desarrollo: avanza un paradero cada STEP_MS. El seguimiento real compara
// la posición GPS con los paraderos de la ruta (cuando exista la geometría en PostGIS/Mapbox).
const STEP_MS = 4000;

export type TripState = {
  /** Índice del próximo paradero (0 = subida). */
  nextIndex: number;
  /** Paraderos que faltan hasta la bajada. */
  stopsLeft: number;
  /** Mostrar «Baja en el próximo paradero». */
  alight: boolean;
  arrived: boolean;
  /** Hora estimada de llegada. */
  eta: Date;
};

export function useTripSimulation(route: Route | null): TripState {
  const goal = (route?.stopCount ?? 1) - 1;
  const [nextIndex, setNextIndex] = useState(1);
  const [startedAt] = useState(() => Date.now());
  const vibrated = useRef(false);

  useEffect(() => {
    if (!route) return;
    const id = setInterval(() => setNextIndex((i) => Math.min(i + 1, goal + 1)), STEP_MS);
    return () => clearInterval(id);
  }, [route, goal]);

  const stopsLeft = Math.max(goal - nextIndex, 0);
  const arrived = nextIndex > goal;
  const alight = !arrived && stopsLeft <= 1;

  // El aviso de bajada se refuerza con vibración (una vez). Notificación y voz (Premium) quedan pendientes.
  useEffect(() => {
    if (alight && !vibrated.current) {
      vibrated.current = true;
      Vibration.vibrate([0, 400, 200, 400]);
    }
  }, [alight]);

  const eta = new Date(startedAt + (route?.totalMinutes ?? 0) * 60_000);
  return { nextIndex: Math.min(nextIndex, goal), stopsLeft, alight, arrived, eta };
}
