-- Esquema completo para una base NUEVA (desarrollo). Aplica las migraciones en orden.
-- En producción nunca se edita esto a mano: cada cambio es una migración nueva
-- en database/migrations/ (ver CLAUDE.md §6).
--
--   npm run migrate      (o: psql "$DATABASE_URL" -f database/schema.sql)

\ir migrations/001_esquema_inicial.sql
