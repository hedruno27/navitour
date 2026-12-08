import type { Place } from '@/types/place';

/** Minúsculas y sin tildes: «estación» = «estacion». */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Busca en nombre (ES y EN) y palabras clave. Todas las palabras de la consulta deben coincidir
 * con el inicio de alguna palabra del lugar. Orden: primero coincidencias en el nombre, luego por cercanía.
 */
export function searchPlaces(places: Place[], query: string): Place[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];

  const scored = places
    .map((place) => {
      const nameWords = normalize(`${place.name.es} ${place.name.en}`).split(/\s+/);
      const allWords = [...nameWords, ...place.keywords.map(normalize)];
      const matches = terms.every((term) => allWords.some((w) => w.startsWith(term)));
      if (!matches) return null;
      const inName = terms.every((term) => nameWords.some((w) => w.startsWith(term)));
      return { place, score: inName ? 0 : 1 };
    })
    .filter((x): x is { place: Place; score: number } => x !== null);

  return scored
    .sort((a, b) => a.score - b.score || a.place.minutes - b.place.minutes)
    .map((x) => x.place);
}

/** Los más cercanos para la hoja «Cerca de ti» (máximo 3, según el diseño). */
export function nearbyPlaces(places: Place[], limit = 3): Place[] {
  return [...places].sort((a, b) => a.minutes - b.minutes).slice(0, limit);
}
