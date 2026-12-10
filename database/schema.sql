-- Esquema completo para una base NUEVA (desarrollo). Aplica las migraciones en orden.
-- En producción nunca se edita esto a mano: cada cambio es una migración nueva
-- en database/migrations/ (ver CLAUDE.md §6).
--
--   psql "$DATABASE_URL" -f database/schema.sql   (base nueva; con datos usa npm run migrate)

\ir migrations/001_esquema_inicial.sql
\ir migrations/002_recorridos_y_red.sql
\ir migrations/003_recorridos_de_prueba.sql
