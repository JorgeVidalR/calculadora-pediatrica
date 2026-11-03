import type {
  SQLiteDatabase,
} from 'expo-sqlite';

import {
  crearPerfilHospital,
  PERFIL_OMS_PREDETERMINADO,
} from '../../domain/patient/weightEstimationProfile';

import type {
  PerfilEstimacion,
  PerfilEstimacionHospital,
} from '../../domain/patient/weightEstimationProfile';

// ==================================================
// CLAVES
// ==================================================

const CLAVE_PERFIL_HOSPITAL =
  'perfil_hospital';

const CLAVE_PERFIL_ACTIVO =
  'perfil_activo';

// ==================================================
// TIPO DE PERFIL ACTIVO
// ==================================================

export type TipoPerfilActivo =
  | 'oms'
  | 'hospital';

// ==================================================
// FILA DB
// ==================================================

interface ConfiguracionDB {
  valor: string;
}

// ==================================================
// ASEGURAR TABLA
// ==================================================

async function asegurarTabla(
  db: SQLiteDatabase
): Promise<void> {

  await db.execAsync(
    `
      CREATE TABLE IF NOT EXISTS configuracion_estimacion (
        clave TEXT PRIMARY KEY NOT NULL,
        valor TEXT NOT NULL
      );
    `
  );
}

// ==================================================
// SERIALIZAR PERFIL
// ==================================================

export function serializarPerfilHospital(
  perfil: PerfilEstimacionHospital
): string {

  return JSON.stringify(
    perfil
  );
}

// ==================================================
// DESERIALIZAR PERFIL
// ==================================================

export function deserializarPerfilHospital(
  valor:
    | string
    | null
    | undefined
): PerfilEstimacionHospital | null {

  if (
    valor === null ||
    valor === undefined ||
    valor.trim() === ''
  ) {
    return null;
  }

  try {

    const datos:
      unknown =
        JSON.parse(
          valor
        );

    if (
      typeof datos !==
        'object' ||
      datos === null
    ) {
      return null;
    }

    const candidato =
      datos as Record<
        string,
        unknown
      >;

    if (
      candidato.tipo !==
        'hospital' ||
      typeof candidato.id !==
        'string' ||
      typeof candidato.nombre !==
        'string' ||
      typeof candidato.fuente !==
        'string' ||
      typeof candidato.version !==
        'string' ||
      typeof candidato.fechaImportacion !==
        'string' ||
      typeof candidato.tablas !==
        'object' ||
      candidato.tablas === null
    ) {
      return null;
    }

    const resultado =
      crearPerfilHospital({

        id:
          candidato.id,

        nombre:
          candidato.nombre,

        descripcion:
          typeof candidato.descripcion ===
          'string'
            ? candidato.descripcion
            : '',

        fuente:
          candidato.fuente,

        version:
          candidato.version,

        fechaImportacion:
          candidato.fechaImportacion,

        tablas:
          candidato.tablas as
            PerfilEstimacionHospital[
              'tablas'
            ],
      });

    if (
      !resultado.valido
    ) {
      return null;
    }

    return resultado.perfil;

  } catch {

    return null;
  }
}

// ==================================================
// GUARDAR VALOR
// ==================================================

async function guardarValor(
  db: SQLiteDatabase,
  clave: string,
  valor: string
): Promise<void> {

  await asegurarTabla(
    db
  );

  await db.runAsync(
    `
      INSERT OR REPLACE INTO configuracion_estimacion
      (
        clave,
        valor
      )
      VALUES (?, ?)
    `,
    clave,
    valor
  );
}

// ==================================================
// OBTENER VALOR
// ==================================================

async function obtenerValor(
  db: SQLiteDatabase,
  clave: string
): Promise<string | null> {

  await asegurarTabla(
    db
  );

  const fila =
    await db.getFirstAsync<
      ConfiguracionDB
    >(
      `
        SELECT valor
        FROM configuracion_estimacion
        WHERE clave = ?
        LIMIT 1
      `,
      clave
    );

  return (
    fila?.valor ??
    null
  );
}

// ==================================================
// GUARDAR PERFIL HOSPITAL
// ==================================================

export async function guardarPerfilHospital(
  db: SQLiteDatabase,
  perfil:
    PerfilEstimacionHospital
): Promise<void> {

  const serializado =
    serializarPerfilHospital(
      perfil
    );

  await guardarValor(
    db,
    CLAVE_PERFIL_HOSPITAL,
    serializado
  );
}

// ==================================================
// OBTENER PERFIL HOSPITAL
// ==================================================

export async function obtenerPerfilHospital(
  db: SQLiteDatabase
): Promise<
  PerfilEstimacionHospital | null
> {

  const valor =
    await obtenerValor(
      db,
      CLAVE_PERFIL_HOSPITAL
    );

  return deserializarPerfilHospital(
    valor
  );
}

// ==================================================
// OBTENER TIPO ACTIVO
// ==================================================

export async function obtenerTipoPerfilActivo(
  db: SQLiteDatabase
): Promise<TipoPerfilActivo> {

  const valor =
    await obtenerValor(
      db,
      CLAVE_PERFIL_ACTIVO
    );

  if (
    valor !==
    'hospital'
  ) {
    return 'oms';
  }

  // ------------------------------------------------
  // Si SQLite dice "hospital" pero el perfil no existe
  // o está corrupto, volvemos de forma segura a OMS.
  // ------------------------------------------------

  const perfilHospital =
    await obtenerPerfilHospital(
      db
    );

  if (
    perfilHospital === null
  ) {
    return 'oms';
  }

  return 'hospital';
}

// ==================================================
// OBTENER PERFIL ACTIVO
// ==================================================

export async function obtenerPerfilActivo(
  db: SQLiteDatabase
): Promise<PerfilEstimacion> {

  const tipo =
    await obtenerTipoPerfilActivo(
      db
    );

  if (
    tipo === 'hospital'
  ) {

    const perfilHospital =
      await obtenerPerfilHospital(
        db
      );

    if (
      perfilHospital !== null
    ) {
      return perfilHospital;
    }
  }

  return (
    PERFIL_OMS_PREDETERMINADO
  );
}

// ==================================================
// ACTIVAR PERFIL HOSPITAL
// ==================================================

export async function activarPerfilHospital(
  db: SQLiteDatabase
): Promise<void> {

  const perfil =
    await obtenerPerfilHospital(
      db
    );

  if (
    perfil === null
  ) {

    throw new Error(
      'No existe un perfil hospital válido para activar.'
    );
  }

  await guardarValor(
    db,
    CLAVE_PERFIL_ACTIVO,
    'hospital'
  );
}

// ==================================================
// RESTAURAR OMS
// ==================================================

export async function restaurarPerfilOMS(
  db: SQLiteDatabase
): Promise<void> {

  await guardarValor(
    db,
    CLAVE_PERFIL_ACTIVO,
    'oms'
  );
}

// ==================================================
// ELIMINAR PERFIL HOSPITAL
// ==================================================

export async function eliminarPerfilHospital(
  db: SQLiteDatabase
): Promise<void> {

  await asegurarTabla(
    db
  );

  // Primero volvemos a OMS.
  await restaurarPerfilOMS(
    db
  );

  // Después eliminamos el perfil importado.
  await db.runAsync(
    `
      DELETE FROM configuracion_estimacion
      WHERE clave = ?
    `,
    CLAVE_PERFIL_HOSPITAL
  );
}