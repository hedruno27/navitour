import type { Localized } from './place';

/** Anuncio B2B. Destacado: insignia con estrella y cupón. Básico: insignia «Anuncio», sin cupón. */
export type Business = {
  id: string;
  tier: 'featured' | 'basic';
  name: string;
  /** «Café · Desayunos». */
  category: Localized;
  hours: Localized;
  /** Formato internacional: +51951000000. */
  phone: string;
  /** Acepta mensajes por WhatsApp en el mismo número. */
  whatsapp: boolean;
  open: boolean;
  distanceMeters: number;
  walkMinutes: number;
  icon: 'cup' | 'pin';
  coupon?: { percent: number; code: string; until: Localized };
};
