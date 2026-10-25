import {
  buscarImcOMSporEdad,
  buscarPesoOMSporEstatura,
  buscarPesoOMSporLongitud,
  calcularPesoDesdeImc,
  obtenerMetadataOMS,
  redondearPesoKg,
} from './clinicalWeightTables';

import type {
  MetadataReferenciaOMS,
} from './clinicalWeightTables';

// ==================================================
// TIPOS GENERALES
// ==================================================

export type SexoPaciente =
  | 'femenino'
  | 'masculino';

export type MetodoEstimacionPeso =
  'oms-referencia';

export type EstadoEstimacionPeso =
  | 'pendiente'
  | 'calculado';

export type MetodoReferenciaOMS =
  | 'peso-longitud'
  | 'peso-estatura'
  | 'imc-edad';

// ==================================================
// LÍMITE PEDIÁTRICO
// ==================================================

export const EDAD_MAXIMA_ESTIMACION_ANIOS =
  17;

export const EDAD_MAXIMA_ESTIMACION_MESES =
  11;

// ==================================================
// VALIDAR EDAD
// ==================================================

export function edadDentroDeRangoEstimacion(
  edadAnios: number,
  edadMeses: number
): boolean {
  if (
    !Number.isInteger(edadAnios) ||
    !Number.isInteger(edadMeses)
  ) {
    return false;
  }

  if (
    edadAnios < 0 ||
    edadMeses < 0 ||
    edadMeses > 11
  ) {
    return false;
  }

  if (
    edadAnios >
    EDAD_MAXIMA_ESTIMACION_ANIOS
  ) {
    return false;
  }

  return true;
}

// ==================================================
// CONVERTIR EDAD A MESES
// ==================================================

export function convertirEdadAMeses(
  edadAnios: number,
  edadMeses: number
): number {
  return (
    edadAnios * 12 +
    edadMeses
  );
}

// ==================================================
// SELECCIONAR REFERENCIA OMS
// ==================================================

export function obtenerMetodoReferenciaOMS(
  edadAnios: number,
  edadMeses: number
): MetodoReferenciaOMS | null {
  if (
    !edadDentroDeRangoEstimacion(
      edadAnios,
      edadMeses
    )
  ) {
    return null;
  }

  const edadTotalMeses =
    convertirEdadAMeses(
      edadAnios,
      edadMeses
    );

  // 0 a 23 meses:
  // peso según longitud.
  if (
    edadTotalMeses <= 23
  ) {
    return 'peso-longitud';
  }

  // 24 a 60 meses:
  // peso según estatura.
  if (
    edadTotalMeses <= 60
  ) {
    return 'peso-estatura';
  }

  // 61 a 215 meses:
  // IMC según edad.
  return 'imc-edad';
}

// ==================================================
// DATOS DE ENTRADA
// ==================================================

export interface DatosEstimacionPeso {
  metodo:
    'oms-referencia';

  edadAnios:
    number;

  edadMeses:
    number;

  estaturaCm:
    number;

  sexo:
    SexoPaciente;
}

// ==================================================
// RESULTADO
// ==================================================

export interface ResultadoEstimacionPeso {
  estado:
    EstadoEstimacionPeso;

  pesoKg:
    number | null;

  metodo:
    MetodoEstimacionPeso;

  metodoReferenciaOMS:
    MetodoReferenciaOMS | null;

  observacion:
    string;

  referenciaOMS:
    MetadataReferenciaOMS | null;
}

// ==================================================
// FUNCIÓN PRINCIPAL
// ==================================================

export function estimarPeso(
  datos: DatosEstimacionPeso
): ResultadoEstimacionPeso {

  // ------------------------------------------------
  // VALIDAR EDAD
  // ------------------------------------------------

  if (
    !edadDentroDeRangoEstimacion(
      datos.edadAnios,
      datos.edadMeses
    )
  ) {
    return {
      estado:
        'pendiente',

      pesoKg:
        null,

      metodo:
        'oms-referencia',

      metodoReferenciaOMS:
        null,

      observacion:
        'La estimación de peso está disponible solamente para pacientes desde 0 años hasta 17 años y 11 meses.',

      referenciaOMS:
        null,
    };
  }

  // ------------------------------------------------
  // VALIDAR LONGITUD / ESTATURA
  // ------------------------------------------------

  if (
    !Number.isFinite(
      datos.estaturaCm
    ) ||
    datos.estaturaCm <= 0
  ) {
    return {
      estado:
        'pendiente',

      pesoKg:
        null,

      metodo:
        'oms-referencia',

      metodoReferenciaOMS:
        null,

      observacion:
        'La longitud o estatura ingresada no es válida.',

      referenciaOMS:
        null,
    };
  }

  // ------------------------------------------------
  // EDAD TOTAL EN MESES
  // ------------------------------------------------

  const edadTotalMeses =
    convertirEdadAMeses(
      datos.edadAnios,
      datos.edadMeses
    );

  // ------------------------------------------------
  // DETERMINAR REFERENCIA
  // ------------------------------------------------

  const metodoReferencia =
    obtenerMetodoReferenciaOMS(
      datos.edadAnios,
      datos.edadMeses
    );

  if (
    metodoReferencia === null
  ) {
    return {
      estado:
        'pendiente',

      pesoKg:
        null,

      metodo:
        'oms-referencia',

      metodoReferenciaOMS:
        null,

      observacion:
        'No fue posible determinar la referencia OMS correspondiente.',

      referenciaOMS:
        null,
    };
  }

  const metadata =
    obtenerMetadataOMS(
      metodoReferencia
    );

  // =================================================
  // 0 A 23 MESES
  // PESO PARA LONGITUD
  // =================================================

  if (
    metodoReferencia ===
    'peso-longitud'
  ) {
    const peso =
      buscarPesoOMSporLongitud(
        datos.estaturaCm,
        datos.sexo
      );

    if (
      peso === null
    ) {
      return {
        estado:
          'pendiente',

        pesoKg:
          null,

        metodo:
          'oms-referencia',

        metodoReferenciaOMS:
          'peso-longitud',

        observacion:
          'No existe un valor de referencia OMS para la longitud ingresada.',

        referenciaOMS:
          metadata,
      };
    }

    return {
      estado:
        'calculado',

      pesoKg:
        redondearPesoKg(
          peso
        ),

      metodo:
        'oms-referencia',

      metodoReferenciaOMS:
        'peso-longitud',

      observacion:
        'Peso de referencia estimado utilizando la mediana OMS 2006 de peso para longitud.',

      referenciaOMS:
        metadata,
    };
  }

  // =================================================
  // 24 A 60 MESES
  // PESO PARA ESTATURA
  // =================================================

  if (
    metodoReferencia ===
    'peso-estatura'
  ) {
    const peso =
      buscarPesoOMSporEstatura(
        datos.estaturaCm,
        datos.sexo
      );

    if (
      peso === null
    ) {
      return {
        estado:
          'pendiente',

        pesoKg:
          null,

        metodo:
          'oms-referencia',

        metodoReferenciaOMS:
          'peso-estatura',

        observacion:
          'No existe un valor de referencia OMS para la estatura ingresada.',

        referenciaOMS:
          metadata,
      };
    }

    return {
      estado:
        'calculado',

      pesoKg:
        redondearPesoKg(
          peso
        ),

      metodo:
        'oms-referencia',

      metodoReferenciaOMS:
        'peso-estatura',

      observacion:
        'Peso de referencia estimado utilizando la mediana OMS 2006 de peso para estatura.',

      referenciaOMS:
        metadata,
    };
  }

  // =================================================
  // 61 A 215 MESES
  // IMC PARA EDAD
  // =================================================

  const imcMediana =
    buscarImcOMSporEdad(
      edadTotalMeses,
      datos.sexo
    );

  if (
    imcMediana === null
  ) {
    return {
      estado:
        'pendiente',

      pesoKg:
        null,

      metodo:
        'oms-referencia',

      metodoReferenciaOMS:
        'imc-edad',

      observacion:
        'No existe un valor de referencia OMS de IMC para la edad ingresada.',

      referenciaOMS:
        metadata,
    };
  }

  const pesoCalculado =
    calcularPesoDesdeImc(
      imcMediana,
      datos.estaturaCm
    );

  return {
    estado:
      'calculado',

    pesoKg:
      redondearPesoKg(
        pesoCalculado
      ),

    metodo:
      'oms-referencia',

    metodoReferenciaOMS:
      'imc-edad',

    observacion:
      'Peso de referencia estimado a partir de la mediana de IMC para la edad OMS 2007 y la estatura ingresada.',

    referenciaOMS:
      metadata,
  };
}