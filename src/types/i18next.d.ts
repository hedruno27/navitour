import 'i18next';

import type es from '@/i18n/es.json';

// Claves de traducción tipadas: t('route.startTracking') se autocompleta y una clave inexistente no compila.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: typeof es };
  }
}
