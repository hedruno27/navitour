# CLAUDE.md — NaviTour

Este archivo guía a Claude Code (y a cualquier desarrollador) sobre cómo trabajar en este repositorio. Léelo junto con `PRD.md` (producto, flujos, modelo de negocio) antes de generar código.

---

## 1. Stack tecnológico

| Capa | Tecnología | Notas |
|---|---|---|
| Frontend móvil | **React Native + Expo** (TypeScript) | Un solo código base para Android e iOS |
| Navegación | **Expo Router** (o React Navigation) | Rutas basadas en archivos si se usa Expo Router |
| Backend / BD en tiempo real | **Firebase** (Auth, Firestore, Cloud Functions, Storage) | Reportes colaborativos, autenticación, notificaciones |
| Base de datos de rutas (geoespacial) | **PostgreSQL + PostGIS** | Fuente de verdad de rutas, paraderos y tarifas |
| Almacenamiento local / offline | **SQLite** (vía `expo-sqlite`) | Rutas consultadas (gratis) y descarga completa (Premium) |
| Mapas | **Mapbox** (`@rnmapbox/maps`) | Soporta mapas offline |
| Algoritmos de ruta | **Dijkstra / A*** (implementación propia, TypeScript) | Corre en backend (Cloud Functions) o servicio Node dedicado |
| Comunicación | **APIs REST** | Entre app y backend/servicio de rutas |
| Pagos | Google Play Billing / App Store (Pase Premium); Yape, Plin, transferencia, tarjeta (B2B, manual) | |
| Control de versiones | **Git** | Ver convenciones de commits abajo |
| Metodología | **Scrum** | Ciclos quincenales (alineados al ciclo de actualización de rutas) |
| Lenguaje | **TypeScript** en todo el proyecto (app, Cloud Functions, servicio de algoritmos) | Evitar JavaScript sin tipar |

---

## 2. Estructura de carpetas

```
navitour/
├── CLAUDE.md
├── PRD.md
├── AGENTS.md                   # Reglas genéricas de Expo para agentes (vino con el template)
├── assets/                     # Íconos, splash, imágenes
├── navitour-design/            # Paquete de diseño (referencia oficial, ver LEEME-CLAUDE-CODE.md)
│
├── src/
│   ├── app/                     # Expo Router: pantallas y navegación (file-based routing)
│   │   ├── _layout.tsx           # Layout raíz: carga la fuente, Stack sin header
│   │   ├── (tabs)/               # Barra inferior: Explorar · Rutas · Perfil
│   │   │   ├── index.tsx         # Explorar: mapa, búsqueda, lugares cercanos
│   │   │   ├── lines.tsx         # Catálogo de rutas autorizadas (Plan Regulador)
│   │   │   └── profile.tsx       # Idioma, Pase Premium, reportes, acerca de
│   │   ├── line/[code].tsx       # Ficha de una ruta autorizada (RTU-06A…)
│   │   ├── premium.tsx           # Pase Premium (modal): venta + pago fallido
│   │   ├── report.tsx            # Reporte de cambio de ruta/tarifa/paradero (modal)
│   │   ├── catalog.tsx           # Solo desarrollo: catálogo de componentes
│   │   ├── business/[id].tsx     # Ficha de negocio (Destacado / Básico)
│   │   └── route/
│   │       ├── result.tsx        # Resultado de ruta (combi, paradero, tarifa)
│   │       └── tracking.tsx      # Viaje: aviso de bajada, paraderos, calificación
│   ├── components/              # Componentes del sistema de diseño (Button, SearchBar, LineBadge, …)
│   │   └── map/
│   ├── theme/
│   │   └── tokens.ts             # ÚNICA fuente de colores, espacios, radios, sombras y tipografía
│   ├── hooks/                    # Hooks compartidos
│   ├── features/                # Lógica agrupada por dominio
│   │   ├── routing/              # Cliente del algoritmo de rutas
│   │   ├── offline/               # Sincronización SQLite
│   │   ├── premium/                # Lógica de compra/suscripción
│   │   └── reports/                 # Reportes colaborativos de cambios
│   ├── services/
│   │   ├── firebase.ts            # Inicialización Firebase
│   │   ├── mapbox.ts              # Config Mapbox
│   │   ├── api.ts                 # Cliente REST al backend
│   │   └── sqlite.ts               # Acceso a la BD local
│   ├── store/                      # Estado global (Zustand/Redux — definir)
│   ├── i18n/                        # es/en — obligatorio desde el día 1
│   │   ├── es.json
│   │   └── en.json
│   ├── types/                        # Tipos TS compartidos (Route, Stop, Fare, etc.)
│   └── utils/
│
├── backend/
│   ├── functions/                     # Firebase Cloud Functions
│   │   ├── src/
│   │   │   ├── routing/                # Endpoint de cálculo de ruta óptima
│   │   │   ├── reports/                 # Procesar reportes de cambios
│   │   │   └── ads/                      # Lógica de anuncios B2B
│   │   └── package.json
│   └── algorithms/                        # Implementación Dijkstra/A* (independiente, testeable)
│       ├── src/
│       │   ├── graph.ts                     # Red (paraderos + líneas) → grafo de transporte
│       │   ├── search.ts                     # Búsqueda del mejor primero (núcleo común)
│       │   ├── dijkstra.ts
│       │   ├── astar.ts
│       │   ├── planner.ts                     # planJourney: origen/destino → tramos a pie y en combi
│       │   └── heap.ts, geo.ts, spatial-index.ts, types.ts, index.ts
│       ├── tests/                              # node:test + fixtures (red de juguete, ciudad sintética)
│       └── bench/benchmark.ts                   # Meta < 2 s
│
├── database/
│   ├── migrations/                         # Migraciones PostgreSQL/PostGIS
│   ├── seeds/                                # Datos de prueba (rutas ficticias para desarrollo)
│   └── schema.sql
│
├── scripts/                                   # Scripts de mapeo de campo → import a PostgreSQL
│                                               # (reset-project.js viene del template de Expo)
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── .env.example                                 # Variables: FIREBASE_*, MAPBOX_TOKEN, DATABASE_URL
├── app.json                                       # Config Expo
├── package.json
└── tsconfig.json
```

**Reglas de estructura:**
- Nada de lógica de negocio dentro de `src/app/` (solo composición de UI y navegación). La lógica vive en `src/features/`.
- **Diseño:** `navitour-design/` es la referencia visual y de reglas (marca, componentes, 5 pantallas). Nada de colores, tamaños o fuentes sueltos en los componentes: todo sale de `src/theme/tokens.ts`. Un solo tema (claro). Las vistas previas HTML se traducen a React Native, no se copian.
- El algoritmo de rutas (`backend/algorithms/`) debe ser un módulo independiente y 100 % testeable sin Firebase ni Expo — así se puede optimizar y medir su performance (<2s) de forma aislada.
- Cualquier dato nuevo de ciudad (Cusco, Arequipa) debe entrar por `database/seeds/` y `database/migrations/`, nunca hardcodeado en el cliente.

---

## 3. Comandos

### Setup inicial
```bash
npm install                       # Instala dependencias del monorepo raíz
cp .env.example .env               # Completar con las keys de Firebase y Mapbox
npx expo install                    # Sincroniza versiones de deps nativas con Expo SDK
```

### Desarrollo (app móvil)
```bash
npx expo start                      # Levanta el servidor de desarrollo (QR para Expo Go)
npx expo start --android             # Abre directamente en emulador Android
npx expo start --ios                   # Abre directamente en simulador iOS (solo macOS)
```

### Backend (Cloud Functions)
```bash
cd backend/functions
npm install
npm run build                           # Compila TypeScript
firebase emulators:start                 # Corre Firebase local (Auth, Firestore, Functions)
firebase deploy --only functions           # Despliega a producción
```

### Algoritmo de rutas (módulo independiente)
```bash
cd backend/algorithms
npm install
npm run build
npm test                                   # Tests unitarios de Dijkstra/A*
npm run benchmark                           # Verifica que el cálculo esté bajo 2s con datos reales
```

### Base de datos
```bash
npm run db:up                                       # PostgreSQL + PostGIS local (docker compose)
npm run migrate                                     # Aplica las migraciones pendientes (tabla schema_migrations)
npm run db:seed:build                                # CSV Plan Regulador + tarifas_puno.csv → seeds/001 y puno-lines.json
npm run db:paths:build                               # GeoJSON de recorridos → seeds/002 (recorridos + paraderos sugeridos)
npm run seed                                          # Carga todos los seeds (idempotentes)
npm run db:coverage                                   # Qué le falta a cada ruta (tarifa, recorrido, paraderos)
npm run db:network                                    # Exporta la red para el algoritmo (backend/algorithms/.cache)
```

### Tests
```bash
npm run test                 # Tests unitarios (Jest) — app + algoritmos
npm run test:integration       # Tests de integración (API ↔ BD)
npm run test:e2e                # Tests end-to-end (Detox/Maestro — definir herramienta)
npm run lint                     # ESLint + Prettier
npm run typecheck                 # tsc --noEmit
```

### Build / release
```bash
eas build --platform android --profile preview     # Build de prueba (EAS Build)
eas build --platform ios --profile preview
eas submit --platform android                         # Publicar a Google Play
eas submit --platform ios                               # Publicar a App Store
```

---

## 4. Convenciones de código

- **TypeScript estricto** (`strict: true` en `tsconfig.json`). No usar `any` salvo justificación en comentario.
- **Nombres de archivo:** `kebab-case` para archivos, `PascalCase` para componentes React, `camelCase` para funciones y variables.
- **i18n obligatorio:** ningún texto visible al usuario se escribe hardcodeado; siempre pasa por las claves de `src/i18n/`.
- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/) — `feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`.
  Ejemplo: `feat(routing): agregar cálculo de ruta con A* para paraderos de Juliaca`
- **Ramas:** `main` (producción), `develop` (integración), `feature/<nombre>`, `fix/<nombre>`.
- **PRs:** deben referenciar el objetivo del PRD que atienden y pasar `lint`, `typecheck` y `test` antes de mergear.

---

## 5. Metas de calidad (del PRD — no negociables)

- Cálculo de ruta óptima: **< 2 segundos**.
- Disponibilidad del servicio: **99.9 %**, errores críticos resueltos en **< 48 h**.
- Toda ruta consultada debe cachearse en SQLite automáticamente (offline parcial gratuito).
- Español e inglés funcionando en cada pantalla nueva, desde el primer commit que la introduce.

---

## 6. Qué NO hacer

- No hardcodear API keys de Firebase/Mapbox — siempre vía `.env` (ver `.env.example`).
- No mezclar lógica de negocio dentro de componentes de `src/app/`.
- No lanzar una pantalla nueva sin sus strings en `src/i18n/es.json` y `en.json`.
- No modificar `database/schema.sql` directamente en producción — siempre vía migración versionada en `database/migrations/`.
