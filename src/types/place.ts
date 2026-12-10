import type { IconName } from '@/components/icon/icons';
import type { Language } from '@/i18n';

import type { Coord } from './geo';

/** Texto que viene de datos (backend), en los dos idiomas. */
export type Localized = Record<Language, string>;

export type Place = {
  id: string;
  icon: IconName;
  name: Localized;
  /** Por qué ir: «Botes a las islas Uros». */
  context: Localized;
  coordinate: Coord;
  /** Tiempo estimado en combi desde la ubicación actual. */
  minutes: number;
  /** Palabras extra para la búsqueda en ambos idiomas («pier» encuentra «Muelle»). */
  keywords: string[];
};
