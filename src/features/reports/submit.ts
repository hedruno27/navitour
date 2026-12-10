import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Platform } from 'react-native';

import i18n from '@/i18n';
import { db } from '@/services/firebase';

// Calificaciones y reportes colaborativos (PRD §5.4): se guardan en Firestore y el equipo
// de datos los verifica en campo. Las reglas (firestore.rules) solo permiten crearlos,
// nunca leerlos ni modificarlos desde la app.

export type ReportKind = 'route' | 'fare' | 'stop' | 'other';

/** Días máximos en que el equipo verifica un reporte en campo (lo que promete la interfaz). */
export const FIELD_CHECK_DAYS = 15;

export const MAX_DETAIL_LENGTH = 500;

// Sin señal, Firestore guarda la escritura y la envía al reconectar, pero la promesa no se
// resuelve hasta que el servidor confirma. No dejamos al turista esperando: tras este tiempo
// lo damos por encolado. (Mientras la app siga abierta, se enviará al volver la señal.)
const QUEUE_TIMEOUT_MS = 5000;

function meta() {
  return {
    createdAt: serverTimestamp(),
    platform: Platform.OS,
    language: i18n.language,
  };
}

async function writeOrQueue(write: Promise<unknown>): Promise<void> {
  const queued = new Promise<void>((resolve) => setTimeout(resolve, QUEUE_TIMEOUT_MS));
  await Promise.race([write.then(() => undefined), queued]);
}

export async function submitRating(placeId: string, stars: number): Promise<void> {
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) throw new Error('rating fuera de rango');
  await writeOrQueue(addDoc(collection(db, 'ratings'), { placeId, stars, ...meta() }));
}

export async function submitReport(placeId: string | undefined, kind: ReportKind, detail: string): Promise<void> {
  await writeOrQueue(
    addDoc(collection(db, 'reports'), {
      placeId: placeId ?? null,
      kind,
      detail: detail.trim().slice(0, MAX_DETAIL_LENGTH),
      status: 'pending',
      ...meta(),
    }),
  );
}
