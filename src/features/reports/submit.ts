// Calificaciones y reportes colaborativos (PRD §5.4).
// PENDIENTE: enviar a Firebase (Firestore) cuando se configure. Hoy solo simula el envío.

export type ReportKind = 'route' | 'fare' | 'stop' | 'other';

/** Días máximos en que el equipo verifica un reporte en campo (lo que promete la interfaz). */
export const FIELD_CHECK_DAYS = 15;

const fakeNetwork = () => new Promise<void>((resolve) => setTimeout(resolve, 400));

export async function submitRating(placeId: string, stars: number): Promise<void> {
  if (stars < 1 || stars > 5) throw new Error('rating fuera de rango');
  await fakeNetwork();
  if (__DEV__) console.log('[reports] rating', { placeId, stars });
}

export async function submitReport(placeId: string | undefined, kind: ReportKind, detail: string): Promise<void> {
  await fakeNetwork();
  if (__DEV__) console.log('[reports] report', { placeId, kind, detail: detail.trim() });
}
