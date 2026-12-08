# 1 · Inicio y búsqueda

Primera pantalla: el mapa centrado en el turista, el buscador «¿A dónde vas?» arriba y tres lugares cercanos abajo. Objetivo: tener una ruta en menos de 1 minuto.

**Qué contiene**
- Marca, selector de idioma ES/EN siempre visible (no escondido en ajustes).
- `SearchBar` con foco directo; al escribir, la hoja inferior cambia a resultados.
- `StatusPill` del GPS. Sin permiso: «Marca tu origen en el mapa» (variante `--warn`).
- Pines de negocios (Anuncio Básico/Destacado) en navy con icono blanco; nunca más llamativos que el punto del usuario.
- Hoja «Cerca de ti» con 3 `PlaceRow` como máximo; tiempo en combi, no distancia.
- `PremiumBanner` al fondo de la hoja: una línea, sin modal, sin cuenta regresiva.

**Bordes**: fuera de cobertura (Puno/Juliaca) → mensaje en la hoja con `red-600` y sugerencia del lugar cubierto más cercano.
