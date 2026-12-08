import type { Route } from '@/types/route';

// En web no hay SQLite (expo-sqlite en web necesita configuración extra del servidor).
// La web es solo para desarrollo: aquí no se guarda nada y la pantalla no muestra «Ruta guardada».

export async function cacheRoute(_route: Route): Promise<boolean> {
  return false;
}

export async function getCachedRoute(_placeId: string): Promise<Route | null> {
  return null;
}
