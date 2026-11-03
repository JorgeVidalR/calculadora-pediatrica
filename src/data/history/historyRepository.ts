import type {
  SQLiteDatabase,
} from 'expo-sqlite';

import type {
  OrigenPeso,
} from '../../domain/patient/weightOrigin';

import {
  deserializarAlergias,
  serializarAlergias,
} from '../../domain/patient/allergies';

// ==================================================
// CONSULTA RECIENTE
// ==================================================

export interface ConsultaReciente {
  id: number;
  pesoKg: number;
  fecha: string;
  origenPeso: OrigenPeso;
  alergias: string[];
}

// ==================================================
// ESTRUCTURA DE BASE DE DATOS
// ==================================================

interface ConsultaRecienteDB {
  id: number;
  peso_kg: number;
  fecha: string;
  origen_peso: string | null;
  alergias: string | null;
}

interface ColumnaDB {
  name: string;
}

// ==================================================
// MIGRACIÓN DE ALERGIAS
// ==================================================

async function asegurarColumnaAlergias(
  db: SQLiteDatabase
): Promise<void> {

  const columnas =
    await db.getAllAsync<ColumnaDB>(
      `
        PRAGMA table_info(
          consultas_recientes
        )
      `
    );

  const existeColumna =
    columnas.some(
      (
        columna
      ) =>
        columna.name ===
        'alergias'
    );

  if (
    existeColumna
  ) {
    return;
  }

  // ------------------------------------------------
  // CONSULTAS ANTIGUAS
  //
  // Se agrega la columna sin borrar registros.
  // Las consultas existentes reciben [].
  // ------------------------------------------------

  await db.execAsync(
    `
      ALTER TABLE consultas_recientes
      ADD COLUMN alergias TEXT
      NOT NULL
      DEFAULT '[]';
    `
  );
}

// ==================================================
// GUARDAR CONSULTA
// ==================================================

export async function guardarConsulta(
  db: SQLiteDatabase,
  pesoKg: number,
  origenPeso: OrigenPeso = 'medido',
  alergias: string[] = []
): Promise<void> {

  // ------------------------------------------------
  // ASEGURAR ESTRUCTURA ACTUALIZADA
  // ------------------------------------------------

  await asegurarColumnaAlergias(
    db
  );

  const fecha =
    new Date().toISOString();

  const alergiasSerializadas =
    serializarAlergias(
      alergias
    );

  // ------------------------------------------------
  // GUARDAR
  // ------------------------------------------------

  await db.runAsync(
    `
      INSERT INTO consultas_recientes
      (
        peso_kg,
        fecha,
        origen_peso,
        alergias
      )
      VALUES (?, ?, ?, ?)
    `,
    pesoKg,
    fecha,
    origenPeso,
    alergiasSerializadas
  );

  // ------------------------------------------------
  // MANTENER SOLO LAS ÚLTIMAS 10
  // ------------------------------------------------

  await db.runAsync(
    `
      DELETE FROM consultas_recientes
      WHERE id NOT IN (
        SELECT id
        FROM consultas_recientes
        ORDER BY id DESC
        LIMIT 10
      )
    `
  );
}

// ==================================================
// OBTENER ÚLTIMAS CONSULTAS
// ==================================================

export async function obtenerUltimasConsultas(
  db: SQLiteDatabase
): Promise<ConsultaReciente[]> {

  // ------------------------------------------------
  // ASEGURAR ESTRUCTURA ACTUALIZADA
  // ------------------------------------------------

  await asegurarColumnaAlergias(
    db
  );

  const filas =
    await db.getAllAsync<ConsultaRecienteDB>(
      `
        SELECT
          id,
          peso_kg,
          fecha,
          origen_peso,
          alergias
        FROM consultas_recientes
        ORDER BY id DESC
        LIMIT 10
      `
    );

  return filas.map(
    (
      fila
    ) => ({

      id:
        fila.id,

      pesoKg:
        fila.peso_kg,

      fecha:
        fila.fecha,

      origenPeso:
        fila.origen_peso ===
          'estimado'
          ? 'estimado'
          : 'medido',

      alergias:
        deserializarAlergias(
          fila.alergias ??
            undefined
        ),
    })
  );
}

// ==================================================
// ELIMINAR HISTORIAL
// ==================================================

export async function eliminarHistorial(
  db: SQLiteDatabase
): Promise<void> {

  await db.runAsync(
    `
      DELETE FROM consultas_recientes
    `
  );
}