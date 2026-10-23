import { type SQLiteDatabase } from 'expo-sqlite';

export async function inicializarBaseDeDatos(
  db: SQLiteDatabase
) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS medicamentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL UNIQUE,
      prioridad INTEGER NOT NULL DEFAULT 0,
      activo INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS reglas_clinicas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      medicamento_id INTEGER,
      codigo TEXT NOT NULL UNIQUE,
      descripcion TEXT NOT NULL,
      unidad TEXT,
      formula_texto TEXT,
      fuente TEXT NOT NULL,
      estado TEXT NOT NULL DEFAULT 'pendiente',
      FOREIGN KEY (medicamento_id)
        REFERENCES medicamentos(id)
    );

    CREATE TABLE IF NOT EXISTS equipamiento_por_peso (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      peso_min REAL NOT NULL,
      peso_max REAL NOT NULL,
      tipo TEXT NOT NULL,
      valor TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS consultas_recientes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      peso_kg REAL NOT NULL,
      fecha TEXT NOT NULL
    );

  `);
  await asegurarColumnaOrigenPeso(db);
}

async function asegurarColumnaOrigenPeso(
  db: SQLiteDatabase
) {
  const columnas = await db.getAllAsync<{
    name: string;
  }>(
    'PRAGMA table_info(consultas_recientes)'
  );

  const existeOrigenPeso = columnas.some(
    (columna) =>
      columna.name === 'origen_peso'
  );

  if (!existeOrigenPeso) {
    await db.execAsync(`
      ALTER TABLE consultas_recientes
      ADD COLUMN origen_peso TEXT NOT NULL
      DEFAULT 'medido';
    `);
  }
}