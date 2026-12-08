import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './en.json';
import es from './es.json';

// en.json debe tener exactamente las mismas claves que es.json: si falta una, esto no compila.
const enResources: typeof es = en;

export const SUPPORTED_LANGUAGES = ['es', 'en'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const resources = {
  es: { translation: es },
  en: { translation: enResources },
} as const;

function isSupported(code: string | null | undefined): code is Language {
  return SUPPORTED_LANGUAGES.includes(code as Language);
}

/** Idioma inicial: el del sistema si es es/en; si no, español (mercado principal). */
export function getDeviceLanguage(): Language {
  const code = getLocales()[0]?.languageCode;
  return isSupported(code) ? code : 'es';
}

i18n.use(initReactI18next).init({
  resources,
  lng: getDeviceLanguage(),
  fallbackLng: 'es',
  interpolation: { escapeValue: false }, // React ya escapa
  returnNull: false,
});

/** Cambio manual desde el selector ES / EN de Inicio. */
export function setLanguage(language: Language) {
  return i18n.changeLanguage(language);
}

export default i18n;
