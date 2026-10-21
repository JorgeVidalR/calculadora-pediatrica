import {
  type SQLiteDatabase,
} from 'expo-sqlite';

export interface ConsultaReciente {
  id: number;
  pesoKg: number;
  fecha: string;
}

export async function guardarConsulta(
  db: SQLiteDatabase,
  pesoKg: number
): Promise<void> {
  const fecha =
    new Date().toISOString();

  await db.runAsync(
    `
    INSERT INTO consultas_recientes (
      peso_kg,
      fecha
    )
    VALUES (?, ?)
    `,
    pesoKg,
    fecha
  );

  // Elimina todo lo que no esté
  // dentro de las últimas 10 consultas.
  await db.runAsync(`
    DELETE FROM consultas_recientes
    WHERE id NOT IN (
      SELECT id
      FROM consultas_recientes
      ORDER BY id DESC
      LIMIT 10
    )
  `);
}

export async function obtenerUltimasConsultas(
  db: SQLiteDatabase
): Promise<ConsultaReciente[]> {
  const resultados =
    await db.getAllAsync<{
      id: number;
      peso_kg: number;
      fecha: string;
    }>(`
      SELECT
        id,
        peso_kg,
        fecha
      FROM consultas_recientes
      ORDER BY id DESC
      LIMIT 10
    `);

  return resultados.map(
    (fila) => ({
      id: fila.id,
      pesoKg: fila.peso_kg,
      fecha: fila.fecha,
    })
  );
}

export async function eliminarHistorial(
  db: SQLiteDatabase
): Promise<void> {
  await db.runAsync(`
    DELETE FROM consultas_recientes
  `);
}