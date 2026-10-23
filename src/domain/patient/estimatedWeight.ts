import {
  buscarPesoPorEdad,
  buscarPesoPorEstaturaSexo,
  obtenerMetadataTabla,
} from './clinicalWeightTables';

import type {
  MetadataTablaClinica,
} from './clinicalWeightTables';

// --------------------------------------------------
// TIPOS GENERALES
// --------------------------------------------------

export type SexoPaciente =
  | 'femenino'
  | 'masculino';

export type MetodoEstimacionPeso =
  | 'edad'
  | 'estatura-sexo';

export type EstadoEstimacionPeso =
  | 'pendiente'
  | 'calculado';

// --------------------------------------------------
// LÍMITE DE EDAD PARA ESTIMACIÓN PEDIÁTRICA
// --------------------------------------------------

export const EDAD_MAXIMA_ESTIMACION_ANIOS = 17;

export const EDAD_MAXIMA_ESTIMACION_MESES = 11;

// --------------------------------------------------
// VALIDAR EDAD PARA ESTIMACIÓN
// --------------------------------------------------

export function edadDentroDeRangoEstimacion(
  edadAnios: number,
  edadMeses: number
): boolean {

  // No se permiten edades negativas.
  if (
    edadAnios < 0 ||
    edadMeses < 0
  ) {
    return false;
  }

  // Los meses deben estar entre 0 y 11.
  if (edadMeses > 11) {
    return false;
  }

  // Desde 18 años queda fuera
  // del rango pediátrico definido.
  if (
    edadAnios >
    EDAD_MAXIMA_ESTIMACION_ANIOS
  ) {
    return false;
  }

  return true;
}

// --------------------------------------------------
// DATOS PARA ESTIMACIÓN POR EDAD
// --------------------------------------------------

export interface DatosEstimacionPorEdad {
  metodo: 'edad';

  edadAnios: number;

  edadMeses: number;
}

// --------------------------------------------------
// DATOS PARA ESTIMACIÓN POR ESTATURA + SEXO
// --------------------------------------------------

// Ahora este método también recibe la edad.
// De esta forma podemos aplicar el mismo límite
// pediátrico a ambos métodos.

export interface DatosEstimacionPorEstatura {
  metodo: 'estatura-sexo';

  edadAnios: number;

  edadMeses: number;

  estaturaCm: number;

  sexo: SexoPaciente;
}

// --------------------------------------------------
// UNIÓN DE AMBOS MÉTODOS
// --------------------------------------------------

export type DatosEstimacionPeso =
  | DatosEstimacionPorEdad
  | DatosEstimacionPorEstatura;

// --------------------------------------------------
// RESULTADO DE LA ESTIMACIÓN
// --------------------------------------------------

export interface ResultadoEstimacionPeso {
  estado: EstadoEstimacionPeso;

  pesoKg: number | null;

  metodo:
    MetodoEstimacionPeso | null;

  observacion: string;

  trazabilidad:
    MetadataTablaClinica | null;
}

// --------------------------------------------------
// FUNCIÓN PRINCIPAL DE ESTIMACIÓN
// --------------------------------------------------

export function estimarPeso(
  datos: DatosEstimacionPeso
): ResultadoEstimacionPeso {

  // ------------------------------------------------
  // MÉTODO 1: PESO SEGÚN EDAD
  // ------------------------------------------------

  if (datos.metodo === 'edad') {

    const metadata =
      obtenerMetadataTabla('edad');

    // Validamos primero la edad.
    if (
      !edadDentroDeRangoEstimacion(
        datos.edadAnios,
        datos.edadMeses
      )
    ) {
      return {
        estado: 'pendiente',

        pesoKg: null,

        metodo: 'edad',

        observacion:
          'La estimación de peso está disponible solamente para pacientes desde 0 años hasta 17 años y 11 meses.',

        trazabilidad:
          metadata,
      };
    }

    // Convertimos toda la edad a meses.
    //
    // Ejemplo:
    // 4 años y 6 meses
    // = 4 × 12 + 6
    // = 54 meses

    const edadTotalMeses =
      datos.edadAnios * 12 +
      datos.edadMeses;

    const peso =
      buscarPesoPorEdad(
        edadTotalMeses
      );

    // Si todavía no existe una tabla
    // validada o no existe un registro
    // para esa edad.

    if (peso === null) {
      return {
        estado: 'pendiente',

        pesoKg: null,

        metodo: 'edad',

        observacion:
          metadata.observacion,

        trazabilidad:
          metadata,
      };
    }

    // Si encontramos un peso válido.

    return {
      estado: 'calculado',

      pesoKg: peso,

      metodo: 'edad',

      observacion:
        'Peso estimado utilizando tabla clínica validada según edad.',

      trazabilidad:
        metadata,
    };
  }

  // ------------------------------------------------
  // MÉTODO 2: PESO SEGÚN ESTATURA + SEXO
  // ------------------------------------------------

  const metadata =
    obtenerMetadataTabla(
      'estatura-sexo'
    );

  // También validamos la edad antes
  // de utilizar estatura + sexo.

  if (
    !edadDentroDeRangoEstimacion(
      datos.edadAnios,
      datos.edadMeses
    )
  ) {
    return {
      estado: 'pendiente',

      pesoKg: null,

      metodo:
        'estatura-sexo',

      observacion:
        'La estimación de peso está disponible solamente para pacientes desde 0 años hasta 17 años y 11 meses.',

      trazabilidad:
        metadata,
    };
  }

  const peso =
    buscarPesoPorEstaturaSexo(
      datos.estaturaCm,
      datos.sexo
    );

  // Tabla todavía no validada o
  // estatura no encontrada.

  if (peso === null) {
    return {
      estado: 'pendiente',

      pesoKg: null,

      metodo:
        'estatura-sexo',

      observacion:
        metadata.observacion,

      trazabilidad:
        metadata,
    };
  }

  // Cuando exista un valor válido
  // en la tabla.

  return {
    estado: 'calculado',

    pesoKg: peso,

    metodo:
      'estatura-sexo',

    observacion:
      'Peso estimado utilizando tabla clínica validada según estatura y sexo.',

    trazabilidad:
      metadata,
  };
}