# NaviTour

**Muévete como local.** NaviTour le dice al turista qué combi tomar, dónde está el paradero, cuánto cuesta y dónde bajar, en Puno y Juliaca. Este sistema reúne la marca, los tokens, los componentes y las cinco pantallas principales de la app (React Native / Expo, Android e iOS).

## Para quién diseñamos

Un turista nacional o extranjero, de pie en una esquina que no conoce, con prisa, a 3,800 m de altura, quizá sin señal y con el teléfono en una mano. Todo se decide con esa imagen en mente:

1. **De un vistazo.** Cada pantalla responde una sola pregunta. Los números que importan (tarifa, minutos, número de línea) son lo más grande de la pantalla.
2. **Una acción principal.** Un solo botón `navy-900` por pantalla, de ancho completo y al alcance del pulgar.
3. **Funciona sin señal.** Toda ruta consultada se guarda y la interfaz lo dice («Ruta guardada para usar sin internet»). Los estados offline usan `sun-400`, nunca rojo, porque la app sigue funcionando.
4. **Bilingüe de verdad.** Español e inglés desde el día 1, con el selector ES / EN visible en Inicio. Los diseños se prueban en ambos idiomas: el inglés suele ser más corto, el español más largo, así que todo texto admite dos líneas.
5. **Lo que sabría un local.** El texto del letrero del parabrisas, a quién se paga, qué decir para bajar. Ese conocimiento es el producto.

## Voz y contenido

- Tuteo, frases cortas, verbo primero: «Camina 3 min», «Sube a la Línea 15», «Baja en el próximo paradero».
- Sin jerga técnica ni de la app: «paradero», no «nodo»; «sin señal», no «offline» (salvo en el nombre de la función Premium).
- Honestidad comercial: el Pase Premium siempre dice «30 días · pago único · no se renueva solo».
- Formatos: soles como `S/ 1.00` (con espacio y dos decimales), tiempo en minutos enteros (`14 min`), hora en 24 h (`10:24`).
- La frase para el cobrador se deja en español también en modo inglés: es lo que el turista debe decir en voz alta.

| Español | English |
|---|---|
| ¿A dónde vas? | Where to? |
| Iniciar seguimiento | Start tracking |
| Baja en el próximo paradero | Get off at the next stop |
| Queda 1 paradero / Quedan 3 paraderos | 1 stop left / 3 stops left |
| Reportar cambio | Report change |
| Cómo llegar | Get directions |
| Ruta guardada para usar sin internet | Route saved for offline use |

## Fundamentos visuales

**Color.** Azul marino y turquesa, sobre blanco.
- `navy-900` es la marca y el texto principal (`ink`): botón primario, insignia de línea.
- `teal-400` es el acento: el punto del usuario, el botón de compra Premium (con texto `navy-900`), detalles sobre navy. Nunca texto turquesa claro sobre blanco; para eso, `teal-700`.
- `teal-600` dibuja la ruta en combi en el mapa; `navy-700` el tramo ya recorrido; `navy-500` punteado, el tramo a pie.
- `sun-400` está reservado para el aviso de bajada. Si todo es amarillo, nada es urgente.
- `red-600` solo para errores que requieren acción.
- El mapa usa tonos tierra (`map-land`, `map-block`) para que la ruta turquesa y los pines navy resalten, y `map-water` para el Lago Titicaca.

**Tipografía.** Una sola familia: Atkinson Hyperlegible Next (Google Fonts), diseñada para máxima legibilidad (distingue `1`, `l` e `I`; `0` y `O`). Escala en `t-display`, `t-number`, `t-title`, `t-alert`, `t-headline`, `t-body`, `t-label`, `t-caption`. Instrucciones nunca por debajo de 16px; metadatos 14px; solo rótulos en mayúsculas a 12px.

**Espacio y forma.** Rejilla de 4px (`space-1` … `space-8`). Márgenes laterales `space-5` en hojas y `space-4` para lo que flota. Esquinas `radius-md` (14px) para botones y tarjetas, `radius-lg` (24px) para hojas inferiores, `radius-pill` para estados.

**Elevación.** Dos sombras: `shadow-float` para lo que flota sobre el mapa y `shadow-sheet` para hojas inferiores. Nada más proyecta sombra.

**Composición de pantalla.** Mapa a sangre completa; arriba lo que orienta (buscador, aviso); abajo una hoja con la información y la acción. El mapa siempre deja ver el paradero de subida y el de bajada.

**Tacto.** Objetivos táctiles de `touch-min` (48px) como mínimo; botones principales `button-lg` (56px).

## Iconografía

Trazo de 2px, extremos redondeados, rejilla de 24px, sin relleno (el `star` se rellena con `sun-400` cuando está activo). Iconos en uso: buscar, pin, combi, caminar, reloj, tarifa, chevron, ubicar, sin señal, descargar mapa, voz, sin anuncios, calendario, teléfono, chat, estrella, bandera, cerrar, check, campana, cupón, café, bote, montaña, editar, ruta. Se dibujan inline en cada vista previa; en la app, como componentes SVG de React Native. Íconos dentro de un mosaico: `teal-700` sobre `teal-100`.

## Accesibilidad

- Contraste: `ink` sobre `surface` 15.4:1; `ink-muted` 6.2:1; `teal-700` 5.2:1; texto navy sobre `teal-400` 7.1:1 y sobre `sun-400` 9.5:1.
- El color nunca va solo: el estado del GPS lleva texto; el próximo paradero es más grande además de amarillo.
- El aviso de bajada se refuerza con vibración, notificación y, con Premium, voz.
- Soportar tamaño de fuente del sistema hasta 130% sin cortar texto: por eso todo admite dos líneas.

## Componentes

`Button`, `SearchBar`, `StatusPill`, `Badge` (incluye el selector de idioma), `LineBadge`, `StatTiles`, `RouteSteps`, `PlaceRow`, `AlightAlert`, `StopProgress`, `PremiumBanner`, `Coupon`. Las clases viven en `components/bundle.css` con prefijo `nt-`; cada componente tiene su guía en `components/<Nombre>/README.md`.

## Pantallas

Grupo **Pantallas**, en el orden del flujo del PRD. Cada vista previa tiene un selector «Ver en ES / EN» para revisar ambos idiomas.

1. **Inicio y búsqueda** — mapa, «¿A dónde vas?», lugares cercanos, estado del GPS, acceso sutil a Premium.
2. **Resultado de ruta** — línea, letrero, tarifa, tiempo, paraderos, pasos e «Iniciar seguimiento».
3. **Viaje en tiempo real** — aviso «Baja en el próximo paradero», progreso de paraderos; al llegar, calificación y reporte.
4. **Pase Premium** — S/ 9.90 por 30 días, beneficios, pago por Google Play / App Store y estado de pago fallido.
5. **Ficha de negocio** — Anuncio Destacado (con cupón) y Básico, horario, contacto, «Cómo llegar».

## Notas y supuestos

- NaviTour aún no tiene logotipo: se usa el nombre en la tipografía de marca («Navi» en `navy-900`, «Tour» en `teal-700`) hasta que exista una marca gráfica.
- Línea 15, el letrero «MUELLE – SALCEDO», la tarifa S/ 1.00 y los tiempos son ilustrativos; los datos reales salen del mapeo de campo.
- Café Lago Sagrado, Hostal Wiñay Puno, el cupón NAVI10 y el teléfono son ficticios. La foto del negocio es un marcador de posición.
- Un solo tema (claro). Un tema oscuro para uso nocturno queda pendiente.
