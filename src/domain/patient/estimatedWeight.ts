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

export interface DatosEstimacionPorEstatura {
  metodo: 'estatura-sexo';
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
    // clínica validada o no existe un
    // registro para esa edad.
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

    // Si en el futuro encontramos un
    // valor válido en la tabla.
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