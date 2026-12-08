import * as SQLite from 'expo-sqlite';

// Base de datos local (offline). Las migraciones del esquema local van aquí, versionadas
// con PRAGMA user_version: para cambiar el esquema, agrega un paso nuevo, nunca edites uno viejo.

const MIGRATIONS: string[] = [
  // v1: rutas consultadas (gratis) — se guardan como JSON con la fecha de consulta.
  `CREATE TABLE IF NOT EXISTS cached_routes (
     place_id   TEXT PRIMARY KEY NOT NULL,
     data       TEXT NOT NULL,
     cached_at  INTEGER NOT NULL
   );`,
];

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function open(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync('navitour.db');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  for (let v = current; v < MIGRATIONS.length; v++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRATIONS[v]);
      await db.execAsync(`PRAGMA user_version = ${v + 1}`);
    });
  }
  return db;
}

/** Conexión única, abierta y migrada la primera vez que se pide. */
export function getDb(): Promise<SQLite.SQLiteDatabase> {
  dbPromise ??= open().catch((error) => {
    dbPromise = null; // reintentar la próxima vez
    throw error;
  });
  return dbPromise;
}
