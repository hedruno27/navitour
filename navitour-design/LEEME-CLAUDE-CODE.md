# NaviTour — paquete de diseño para Claude Code

Copia esta carpeta en la raíz de tu proyecto Expo como `design/` y pídele a Claude Code:

> Lee `design/LEEME-CLAUDE-CODE.md` y `design/design-system/README.md`. Implementa el sistema de diseño de NaviTour en esta app de Expo siguiendo el plan de ese archivo, paso por paso, empezando por el tema y los componentes base.

## Qué hay aquí

| Carpeta | Qué es | Cómo usarlo |
|---|---|---|
| `theme/tokens.ts` | Colores, espaciado, radios, sombras y tipografía en formato React Native | Copiar a `src/theme/tokens.ts`. **Es la única fuente de valores**: nada de colores sueltos en los componentes. |
| `i18n/es.json`, `i18n/en.json` | Textos de las 5 pantallas en español e inglés, con las mismas claves | Base para i18n (por ejemplo `i18next` + `react-i18next` con `expo-localization`). |
| `design-system/README.md` | Guía de marca: principios, voz, uso del color, accesibilidad | Leer antes de implementar. Las reglas valen tanto como los valores. |
| `design-system/components/<Nombre>/README.md` | Reglas de uso de cada componente | Una guía por componente. |
| `design-system/tokens.json` | Tokens originales | Referencia; `tokens.ts` sale de aquí. |
| `previews/*.html` | Vistas previas que se abren en el navegador (con selector ES/EN en las pantallas) | Referencia visual. Son HTML/CSS: **se traducen a React Native, no se copian**. |
| `screenshots/*.png` | Capturas de las 5 pantallas | Referencia visual rápida (tomadas con una fuente de respaldo; la real es Atkinson Hyperlegible Next). |

## Plan de implementación sugerido

1. **Tema y fuentes.** `src/theme/tokens.ts`. Descargar Atkinson Hyperlegible Next de Google Fonts (pesos 400, 600, 700, 800) en `assets/fonts/` y cargarla con `expo-font`; los nombres deben coincidir con `fonts` en `tokens.ts`.
2. **i18n.** Español e inglés desde el día 1; idioma inicial del sistema, con cambio manual (selector ES/EN en Inicio). Ningún texto escrito directo en un componente.
3. **Componentes base** en `src/components/`, uno por cada carpeta de `design-system/components/` (excepto `Cover` y `Pantalla*`):
   `Button` (primary, accent, secondary, ghost, icon), `SearchBar`, `StatusPill`, `Badge` + `LanguageToggle`, `LineBadge`, `StatTiles`, `RouteSteps`, `PlaceRow`, `AlightAlert`, `StopProgress`, `PremiumBanner`, `Coupon`, más `BottomSheet` (esquinas `radius.lg`, sombra `shadows.sheet`).
   Las clases `nt-*` de `design-system/components/bundle.css` describen cada estilo con exactitud: tradúcelas a `StyleSheet` usando `theme`.
4. **Iconos.** Trazo de 2px, rejilla de 24px, extremos redondeados. Los trazados están en las vistas previas (`<symbol id="i-…">`); pásalos a `react-native-svg` o usa un set equivalente (por ejemplo Lucide) si se parecen lo suficiente.
5. **Mapa.** Mapbox (`@rnmapbox/maps`), según el PRD. El mapa dibujado en las vistas previas es solo ilustrativo: usar `mapStyle` de `tokens.ts` para las capas de ruta (línea en combi con borde blanco, tramo recorrido, tramo a pie punteado, punto del usuario) y los colores `map*` para el estilo base.
6. **Pantallas**, en este orden: Inicio → Resultado de ruta → Viaje (en viaje + al llegar) → Pase Premium (venta + pago fallido) → Ficha de negocio (Destacado + Básico). Comparar cada una con su captura y su `README.md`.

## Reglas que no se negocian

- Un solo botón primario (`navy900`) por pantalla; el botón turquesa (`teal400`, texto `navy900`) solo para comprar Premium.
- `sun400` solo para el aviso «Baja en el próximo paradero».
- Nunca texto `teal400` sobre blanco; para texto turquesa, `teal700`.
- Objetivos táctiles de al menos `size.touchMin` (48); botones principales `size.buttonLg` (56).
- Instrucciones de ruta en 16px o más; todo texto admite dos líneas (el español es más largo y hay tamaño de fuente del sistema).
- Tarifas siempre como `S/ 1.00`.
- La frase para bajar («¡Baja, por favor!») se muestra en español también en modo inglés.

## Datos de ejemplo

Línea 15, «MUELLE – SALCEDO», S/ 1.00, los tiempos, Café Lago Sagrado, Hostal Wiñay Puno, el cupón NAVI10 y el teléfono son ficticios. En la app vienen del backend (Firebase / PostgreSQL). En los JSON de i18n, las claves con nombres de lugares o datos de ruta son solo ejemplos: reemplázalas por plantillas con variables (`"Sube a la Línea {{line}}"`).

Sistema de diseño en línea (versión más actual): https://claude.ai/artifact/VV2j4fJ7E5ri2zo3BXKmkp
