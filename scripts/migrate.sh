#!/usr/bin/env bash
# Aplica, en orden y una sola vez, las migraciones de database/migrations/ (cada una en su transacción).
# Lleva el control en la tabla schema_migrations.
#
#   npm run migrate
set -euo pipefail
cd "$(dirname "$0")/.."

psql() { docker compose exec -T db psql -U navitour -d navitour -v ON_ERROR_STOP=1 -q "$@"; }

psql -c "CREATE TABLE IF NOT EXISTS schema_migrations (
  version    TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
);"

# Bases creadas antes de este control (con schema.sql) ya tienen la 001.
if [ "$(psql -At -c "SELECT to_regclass('public.routes') IS NOT NULL AND NOT EXISTS (SELECT 1 FROM schema_migrations)")" = "t" ]; then
  psql -c "INSERT INTO schema_migrations (version) VALUES ('001_esquema_inicial');"
fi

applied=0
for file in database/migrations/*.sql; do
  version="$(basename "$file" .sql)"
  if [ -n "$(psql -At -c "SELECT 1 FROM schema_migrations WHERE version = '$version'")" ]; then
    continue
  fi
  echo "→ $version"
  {
    echo 'BEGIN;'
    cat "$file"
    echo "INSERT INTO schema_migrations (version) VALUES ('$version');"
    echo 'COMMIT;'
  } | psql
  applied=$((applied + 1))
done

echo "✔ Migraciones al día ($applied nueva(s))."
