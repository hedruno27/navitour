# PRD — NaviTour
**Producto:** Aplicación móvil de geolocalización y enrutamiento inteligente para transporte público informal (combis y microbuses)
**Empresa:** NaviTour S.A.C. (en proceso de constitución)
**Mercado:** Puno y Juliaca, Perú (expansión futura: Cusco año 3, Arequipa año 4)
**Versión del documento:** 1.0
**Fuente:** Plan de Negocio NaviTour 2026 (UNA Puno — Ingeniería de Sistemas)

---

## 1. Resumen ejecutivo

NaviTour es una Empresa de Base Tecnológica (EBT) que desarrolla una app móvil para que turistas y foráneos se muevan en combis y microbuses de Puno y Juliaca sin perderse. La app indica qué combi tomar, dónde está el paradero, cuánto cuesta el pasaje y dónde bajar, usando algoritmos de búsqueda de caminos óptimos.

**Problema que resuelve:** las rutas de combis locales no figuran en plataformas globales como Google Maps, dejando a turistas y foráneos sin forma confiable de usar el transporte público tradicional.

**Oportunidad de mercado:** en 2024 la región Puno registró 1,151,675 arribos a establecimientos de hospedaje y el aeropuerto de Juliaca movilizó 289,681 pasajeros (+67.2 % frente a 2023).

**Diferenciadores competitivos:**
1. Rutas exactas de combis y microbuses de Puno y Juliaca, verificadas en campo.
2. Tarifas estandarizadas y paraderos actualizados cada 15 días.
3. Interfaz multilingüe (español e inglés) diseñada para el foráneo.
4. Modo sin internet: las rutas ya consultadas se guardan gratis (offline parcial) y, con el Pase Premium, se descarga la ciudad completa.

---

## 2. Objetivos del producto

| Objetivo | Meta | Responsable (KPI) |
|---|---|---|
| Adopción | 5,000 descargas acumuladas en los primeros 6 meses | Ejecutivo de Ventas B2B |
| Monetización B2B | 60 negocios anunciantes activos en el mes 7 | Ejecutivo de Ventas B2B |
| Punto de equilibrio | Mes 7, con ventas de S/ 10,055 (IGV incl.) frente a costos fijos de S/ 7,243/mes | CEO |
| Rendimiento del algoritmo | Tiempo de cálculo de ruta < 2 segundos | Especialista en BD/Algoritmos/GIS |
| Cobertura de mapeo | 100 % de rutas mapeadas en 3 meses | Especialista en BD/Algoritmos/GIS |
| Disponibilidad del servicio | 99.9 % uptime, errores críticos resueltos en < 48 h | Líder de Desarrollo |

---

## 3. Usuarios objetivo

- **Usuario final (B2C):** turistas nacionales y extranjeros que visitan Puno y Juliaca y necesitan moverse en transporte público sin conocer las rutas locales.
- **Cliente B2B:** negocios locales (hoteles, restaurantes, agencias de turismo) que quieren publicidad geolocalizada dentro de la app.

---

## 4. Modelo de producto y monetización (Freemium)

La app es de descarga 100 % gratuita para el usuario final (turista). Los ingresos ingresan vía Suscripción (Pase Premium de 30 días, sin renovación automática, que agrega funcionalidades premium a la app) y vía publicidad geolocalizada pagada por negocios locales.

| Producto | Tipo de precio | Precio (IGV incl.) | Forma de pago |
|---|---|---|---|
| App NaviTour | Gratuita | S/ 0 | — |
| Pase Premium (30 días) | Minorista, pago único | S/ 9.90 | Google Play / App Store |
| Anuncio Básico | Mensual (B2B) | S/ 120 | Yape, Plin, transferencia o tarjeta |
| Anuncio Destacado | Mensual (B2B) | S/ 250 | Yape, Plin, transferencia o tarjeta |

**Características por producto:**
1. **App NaviTour (gratuita):** Aplicación móvil intuitiva (UX/UI minimalista) para Android e iOS: buscador de destino, ruta óptima en combi, paradero, tarifa y aviso de bajada; sugerencias automatizadas de rutas y lugares cercanos; español e inglés; modo offline parcial (las rutas consultadas quedan guardadas).
2. **Pase Premium (30 días):** Modo offline completo (descarga de todas las rutas de la ciudad) para turistas sin red de datos, sin anuncios, alertas de bajada por voz e itinerarios sugeridos de 1 a 3 días.
3. **Anuncio Básico:** Pin del negocio en el mapa, ficha con fotos, horario y contacto; aparece a los turistas que pasan cerca.
4. **Anuncio Destacado:** Todo lo del Anuncio Básico, más aparición prioritaria en las sugerencias, cupones de descuento y reporte mensual de visitas a la ficha.

**Garantía de datos:** si una ruta publicada está desactualizada, se corrige en un máximo de 15 días.

---

## 5. Alcance funcional (features)

### 5.1 Flujo principal — buscar y seguir una ruta (usuario final)
1. Abrir la app y conceder el permiso de ubicación (GPS).
2. Detectar la ubicación actual del turista.
3. Escribir o elegir el destino (lugar turístico, hotel, terminal).
4. Validar que el destino esté dentro de la cobertura (Puno / Juliaca).
5. Calcular la ruta óptima con el algoritmo de caminos (Dijkstra / A*) en el servidor.
6. Mostrar la combi, el paradero, la tarifa y el tiempo estimado.
7. El turista camina hasta el paradero indicado y espera la combi.
8. El turista viaja en la combi mientras la app sigue la posición (GPS en tiempo real).
9. La app avisa «Baja en el próximo paradero».
10. El turista califica la ruta o reporta un cambio; el servidor guarda historial, calificación y reportes.

Tiempo objetivo del turista dentro de la app: **menos de 1 minuto** para obtener su ruta.

Manejo de bordes: si no hay GPS activado, se pide permiso o se permite marcar el origen manualmente en el mapa; si no hay conexión a internet y no hay Pase Premium ni ruta guardada, se muestra el mensaje «conéctate u obtén Premium»; si hay Premium o ruta guardada, se usan las rutas guardadas en SQLite.

### 5.2 Compra del Pase Premium
Tocar "Pase Premium" → ver beneficios (S/ 9.90 / 30 días) → pagar con Google Play o App Store → si el pago es aprobado, activar 30 días (sin anuncios, offline completo, alertas por voz); si falla, permitir reintentar o cancelar.

### 5.3 Descarga de rutas para modo offline (solo Premium)
Elegir ciudad (Puno o Juliaca) → verificar espacio en el celular (si no hay, pedir liberar espacio) → descargar mapas y rutas a SQLite → usar rutas sin conexión y sincronizar al reconectarse.

### 5.4 Reporte colaborativo de cambio de ruta
El usuario reporta cambio de ruta, tarifa o paradero → se guarda el reporte en Firebase → el equipo de datos confirma en campo (si no se confirma, se descarta el reporte) → si se confirma, se actualiza la base de datos de rutas → se publica en el ciclo quincenal de actualización.

### 5.5 Panel B2B (publicación de anuncios — uso interno/equipo comercial)
El Ejecutivo de Ventas visita al negocio y presenta planes → si acepta, firma y paga (Yape, Plin o transferencia) → se crea la ficha y el pin en el panel de NaviTour → se publica en el mapa y se envía un reporte mensual de visitas a la ficha.

### 5.6 Proceso interno — mapeo y publicación de una ruta (equipo técnico, trabajo de campo)
1. Planificar la ruta a levantar (zona, horario, socios responsables) — remoto.
2. Trasladarse al paradero inicial de la ruta — campo.
3. Recorrer la ruta en combi con tracking GPS activado — campo.
4. Registrar paraderos, tarifa y frecuencia en el formulario — campo.
5. Esperar la vuelta completa de la combi (ida y retorno) — campo.
6. Verificar el trazado GPS contra el recorrido real — remoto.
7. Cargar la ruta a la base de datos PostgreSQL — remoto.
8. Prueba QA del algoritmo con la nueva ruta — remoto.
9. Publicar la actualización en la app — nube.

Tiempo estimado por ruta: 2 horas (4 rutas por día con 2 socios en campo). Ciclo de actualización: **quincenal**.

---

## 6. Requisitos no funcionales

- **Disponibilidad:** 99.9 % uptime; errores críticos resueltos en < 48 h.
- **Performance:** cálculo de ruta óptima en < 2 segundos.
- **Offline-first parcial:** toda ruta consultada debe quedar cacheada localmente sin costo; Premium habilita descarga completa de ciudad.
- **Multilenguaje:** español e inglés desde el día 1 (arquitectura i18n obligatoria).
- **Multiplataforma:** Android e iOS desde un mismo código base.
- **Escalabilidad geográfica:** el modelo de datos de rutas/paraderos debe soportar agregar nuevas ciudades (Cusco año 3, Arequipa año 4) sin rediseño.
- **Seguridad de pagos:** procesamiento de Pase Premium vía Google Play/App Store; procesamiento B2B vía Yape, Plin, transferencia o tarjeta (pasarela de pago externa).
- **Costo de infraestructura bajo:** valorar siempre el tier gratuito/inicial de cada proveedor (criterio explícito de selección de proveedores).

---

## 7. Stack tecnológico (definido y evaluado en el plan de negocio)

Los proveedores se evaluaron con una matriz de criterios (precio, plan gratuito inicial, pago mensual, descuentos por volumen/startups, disponibilidad, variedad, calidad, rapidez, garantías, soporte, reputación, responsabilidad). Resultado:

| Capa | Tecnología elegida | Alternativa |
|---|---|---|
| Frontend móvil | **React Native / Expo** | — |
| Backend y BD en tiempo real | **Firebase / Google Cloud** (56/60 puntos) | — |
| Mapas | **Mapbox** (54/60 puntos — permite mapas offline y menor costo inicial) | Google Maps Platform (53/60 puntos, alternativo) |
| Base de datos de rutas (geoespacial) | **PostgreSQL** | — |
| Almacenamiento local / modo offline | **SQLite** | — |
| Algoritmos de enrutamiento | **Dijkstra / A\*** (grafos) | — |
| Mapeo de campo | GPS tracking + nociones de **QGIS** | — |
| Comunicación app–servidor | **APIs REST** | — |
| Control de versiones | **Git** | — |
| Metodología de trabajo | **Scrum** | — |
| Distribución | Google Play Store, Apple App Store | — |

**Nota de infraestructura adicional:** licencias de tecnología administradas por el área administrativa: servidores Cloud, API de mapas, cuentas de desarrollador en tiendas de apps.

---

## 8. Equipo y roles técnicos

El equipo fundador (4 socios, estudiantes de Ingeniería de Sistemas, trabajo 100 % remoto, sin oficina ni personal externo en el año 1) se organiza así:

| Cargo | Responsabilidades principales | Skills requeridas |
|---|---|---|
| **CEO / Gerente General** | Representación legal; planificación financiera y presupuesto; búsqueda de financiamiento; pago de planillas, impuestos y licencias | Gestión de proyectos, finanzas básicas |
| **Líder de Desarrollo de Software (Full Stack/Mobile)** | Programar frontend móvil y backend; publicar versiones en tiendas; QA quincenal; revisar código del equipo; soporte técnico | POO, React Native/Expo, APIs REST, Firebase, Git, Scrum |
| **Especialista en BD, Algoritmos y Mapeo GIS** | Estructurar base de datos de rutas; optimizar el algoritmo; liderar mapeo de rutas en campo; validar reportes de cambios; mantener uptime 99.9 % | BD relacionales/NoSQL, PostgreSQL geoespacial, algoritmos de grafos (Dijkstra, A*), GPS, QGIS |
| **Ejecutivo de Ventas B2B y Redes Sociales** | Captación y negociación con clientes B2B; marketing digital; alianzas estratégicas | Ventas, marketing digital |

Personal a incorporar en fase de crecimiento: Community Manager (año 2, cuando haya >100 anunciantes activos) y Técnico de Mapeo GIS (año 3, al abrir Cusco).

---

## 9. Hoja de ruta sugerida (ciclo del servicio → desarrollo)

1. **Recolección de datos:** mapeo de rutas de combis mediante tracking GPS en campo.
2. **Procesamiento:** estructuración de datos geoespaciales e ingreso a la base de datos (PostgreSQL/SQLite).
3. **Desarrollo:** integración del backend con el frontend móvil.
4. **Despliegue:** pruebas beta locales y lanzamiento en tiendas de aplicaciones.
5. **Uso y mejora continua:** el turista usa la app, califica y reporta cambios; esos reportes retroalimentan el paso 1 en el ciclo quincenal.

---

## 10. Métricas de éxito (resumen)

- 5,000 descargas acumuladas en 6 meses (14,300 proyectadas al año 1).
- 4 % de tasa de conversión a Pase Premium sobre descargas.
- 60 anunciantes activos al mes 7 (448 Anuncio Básico + 191 Anuncio Destacado acumulados al año 1).
- Ventas del primer año: S/ 107,173 (IGV incluido) — 95 % proveniente de publicidad B2B.
- Punto de equilibrio operativo: mes 7.

---

## 11. Fuera de alcance (v1)

- Integración con medios de pago distintos a Google Play/App Store (Premium) y Yape/Plin/transferencia/tarjeta (B2B).
- Expansión a Cusco/Arequipa (planificada para año 3/4, no en el MVP).
- Contratación de Community Manager o Técnico de Mapeo (condicionados a hitos de crecimiento).
- Oficina física (el equipo opera 100 % remoto).

---

## 12. Referencias

Documento fuente: *Plan de Negocio NaviTour 2026* — Universidad Nacional del Altiplano, Facultad de Mecánica Eléctrica, Electrónica y Sistemas, Escuela Profesional de Ingeniería de Sistemas.
