import type {
  SQLiteDatabase,
} from 'expo-sqlite';

import type {
  OrigenPeso,
} from '../../domain/patient/weightOrigin';

export interface ConsultaReciente {
  id: number;
  pesoKg: number;
  fecha: string;
  origenPeso: OrigenPeso;
}

interface ConsultaRecienteDB {
  id: number;
  peso_kg: number;
  fecha: string;
  origen_peso: string | null;
}

export async function guardarConsulta(
  db: SQLiteDatabase,
  pesoKg: number,
  origenPeso: OrigenPeso = 'medido'
): Promise<void> {
  const fecha =
    new Date().toISOString();

  await db.runAsync(
    `
      INSERT INTO consultas_recientes
      (
        peso_kg,
        fecha,
        origen_peso
      )
      VALUES (?, ?, ?)
    `,
    pesoKg,
    fecha,
    origenPeso
  );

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
  const filas =
    await db.getAllAsync<ConsultaRecienteDB>(
      `
        SELECT
          id,
          peso_kg,
          fecha,
          origen_peso
        FROM consultas_recientes
        ORDER BY id DESC
        LIMIT 10
      `
    );

  return filas.map((fila) => ({
    id: fila.id,

    pesoKg: fila.peso_kg,

    fecha: fila.fecha,

    origenPeso:
      fila.origen_peso === 'estimado'
        ? 'estimado'
        : 'medido',
  }));
}

export async function eliminarHistorial(
  db: SQLiteDatabase
): Promise<void> {
  await db.runAsync(
    'DELETE FROM consultas_recientes'
  );
}