import Constants, { ExecutionEnvironment } from 'expo-constants';

import type { Coord } from '@/types/geo';

// Mapbox solo existe en la development build / app compilada (código nativo).
// En Expo Go no está disponible: ahí `mapbox` es null y NaviMap usa el mapa provisional.

type MapboxModule = typeof import('@rnmapbox/maps');

const token = process.env.EXPO_PUBLIC_MAPBOX_TOKEN;
const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

function load(): MapboxModule | null {
  if (isExpoGo) return null;
  if (!token) {
    if (__DEV__) console.warn('[mapbox] Falta EXPO_PUBLIC_MAPBOX_TOKEN en .env: se usa el mapa provisional.');
    return null;
  }
  // require (no import) para no cargar el módulo nativo en Expo Go.
  const mod = require('@rnmapbox/maps') as MapboxModule;
  mod.setAccessToken(token);
  mod.setTelemetryEnabled(false);
  return mod;
}

export const mapbox = load();

/** Centro por defecto: Plaza de Armas de Puno. */
export const PUNO_CENTER: Coord = [-70.0287, -15.8406];
