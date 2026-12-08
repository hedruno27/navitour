// NaviTour — tokens de diseño para React Native / Expo.
// Generado desde design-system/tokens.json. Si cambias un valor, cámbialo también allí.

export const colors = {
  /** Marco del teléfono y fondos más profundos. Nunca para texto. */
  navy950: '#071a33',
  /** Azul marino de marca. Botón primario, insignia de línea, texto principal (ink). 15:1 sobre surface. */
  navy900: '#0b2545',
  /** Tramo ya recorrido de la ruta en el mapa; estados presionados del botón primario. */
  navy700: '#1b3a66',
  /** Iconos secundarios, tramo a pie punteado en el mapa y chevrons (7:1 sobre surface). */
  navy500: '#3d5a80',
  /** Turquesa de marca. Relleno del botón de acento (texto navy-900 encima, 7:1), punto de ubicación del usuario, acentos sobre navy. Nunca texto sobre blanco. */
  teal400: '#2ec4b6',
  /** Línea de la ruta de combi en el mapa, siempre con borde blanco de 2.5px (3.2:1 frente al borde). Nunca para texto. */
  teal600: '#12998d',
  /** Texto y enlaces turquesa sobre surface (5.2:1) o teal-100 (4.6:1). Iconos en mosaicos teal-100. */
  teal700: '#0b7a70',
  /** Fondo suave: mosaicos de icono, banner Premium sutil, cupón. */
  teal100: '#ddf6f3',
  /** Solo para el aviso «Baja en el próximo paradero» y alertas urgentes. Texto navy-900 encima (10:1). */
  sun400: '#ffc145',
  /** Fondo de insignias de estado: «Destacado», «Sin señal». */
  sun100: '#fff3d6',
  /** Errores (pago rechazado, ruta fuera de cobertura). Texto sobre surface 5.4:1. */
  red600: '#c2372b',
  /** Halo del punto rojo en StatusPill y fondo del ícono de error. Agregado en la app (bundle.css lo usaba suelto). */
  red100: '#f8dcd9',
  /** Hojas inferiores, tarjetas, buscador. */
  surface: '#ffffff',
  /** Fondo de mosaicos de dato (tarifa, tiempo) y grupos dentro de una hoja. */
  surface2: '#f2f5f8',
  /** Divisores y borde del botón secundario. */
  line: '#d9e1ea',
  /** Texto principal sobre surface, surface-2, teal-100 y sun-400. */
  ink: '#0b2545',
  /** Texto secundario sobre surface y surface-2 (6.2:1 / 5.7:1). */
  inkMuted: '#526277',
  /** Texto e iconos sobre navy-900 y navy-950. */
  onBrand: '#ffffff',
  /** Fondo del mapa (altiplano, tono tierra claro). */
  mapLand: '#eeece5',
  /** Manzanas del mapa. */
  mapBlock: '#e2dfd4',
  /** Calles del mapa. */
  mapRoad: '#ffffff',
  /** Lago Titicaca. */
  mapWater: '#a8dbe2',
  /** Plazas y parques. */
  mapPark: '#d4e6cc',
  /** Rótulos de calles y lugares en el mapa, con halo blanco. */
  mapLabel: '#5d6676',
} as const;

export const spacing = {
  /** Entre icono y texto pequeño. */
  s1: 4,
  /** Entre mosaicos de dato; separación mínima entre objetivos táctiles. */
  s2: 8,
  /** Relleno interno de mosaicos y pills. */
  s3: 12,
  /** Relleno de tarjetas y buscador; margen lateral flotante. */
  s4: 16,
  /** Margen lateral de hojas inferiores. */
  s5: 20,
  /** Entre bloques dentro de una hoja. */
  s6: 24,
  /** Entre secciones de pantallas de venta. */
  s8: 32,
} as const;

export const radius = {
  /** Mosaicos de dato, mosaicos de icono. */
  sm: 10,
  /** Botones, buscador, tarjetas, aviso de bajada. */
  md: 14,
  /** Esquinas superiores de hojas inferiores. */
  lg: 24,
  /** Pills de estado, insignias, selector de idioma. */
  pill: 999,
} as const;

export const size = {
  /** Objetivo táctil mínimo. Botones principales 56px. */
  touchMin: 48,
  /** Alto del botón primario y del buscador. */
  buttonLg: 56,
} as const;

/** Sombras: iOS usa shadow*, Android usa elevation. */
export const shadows = {
  /** Lo que flota sobre el mapa: buscador, pills, botón recentrar, aviso. */
  float: { shadowColor: '#0b2545', shadowOpacity: 0.16, shadowRadius: 7, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  /** Hojas inferiores. */
  sheet: { shadowColor: '#0b2545', shadowOpacity: 0.14, shadowRadius: 12, shadowOffset: { width: 0, height: -6 }, elevation: 12 },
} as const;

/**
 * Familia: Atkinson Hyperlegible Next (Google Fonts). Carga los pesos 400, 600, 700 y 800 con expo-font
 * y ajusta estos nombres a los que registres.
 */
export const fonts = {
  regular: 'AtkinsonHyperlegibleNext-Regular',
  semibold: 'AtkinsonHyperlegibleNext-SemiBold',
  bold: 'AtkinsonHyperlegibleNext-Bold',
  extrabold: 'AtkinsonHyperlegibleNext-ExtraBold',
} as const;

export const typography = {
  /** Títulos de pantalla de venta (Premium). Máx. una vez por pantalla. */
  display: { fontFamily: fonts.extrabold, fontSize: 28, lineHeight: 34, letterSpacing: -0.28 },
  /** Tarifa, tiempo y número de línea: lo que el turista busca de un vistazo. */
  number: { fontFamily: fonts.extrabold, fontSize: 26, lineHeight: 30, letterSpacing: 0 },
  /** Título de hoja inferior: destino o nombre del negocio. */
  title: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 28, letterSpacing: 0 },
  /** Solo el aviso de bajada. */
  alert: { fontFamily: fonts.extrabold, fontSize: 20, lineHeight: 24, letterSpacing: 0 },
  /** Pasos de la ruta, nombres en listas, texto de botones. */
  headline: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 22, letterSpacing: 0 },
  /** Texto corrido. Nunca menos de 16px para instrucciones. */
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 22, letterSpacing: 0 },
  /** Metadatos, chips, rótulos de dato. */
  label: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 18, letterSpacing: 0 },
  /** Rótulos en mayúsculas sobre un dato grande; letra legal. */
  caption: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 16, letterSpacing: 0.72, textTransform: 'uppercase' as const },
} as const;

/** Colores del mapa para el estilo de Mapbox y las capas de ruta. */
export const mapStyle = {
  rideLine: { color: colors.teal600, width: 7, casingColor: colors.mapRoad, casingWidth: 12 },
  ridden: { color: colors.navy700, width: 7 },
  walk: { color: colors.navy500, width: 4, dash: [0.2, 2] },
  userDot: { color: colors.teal400, ring: colors.surface, halo: 'rgba(46,196,182,0.22)' },
} as const;

export const theme = { colors, spacing, radius, size, shadows, fonts, typography, mapStyle };
export type Theme = typeof theme;
export default theme;
