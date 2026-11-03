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

import {
  validarTablasPerfilHospital,
} from './weightEstimationProfile';

import type {
  PerfilEstimacionHospital,
  SexoPerfilEstimacion,
} from './weightEstimationProfile';

// ==================================================
// TIPOS GENERALES
// ==================================================

export type SexoPaciente =
  | 'femenino'
  | 'masculino';

export type MetodoEstimacionPeso =
  | 'oms-referencia'
  | 'perfil-hospital';

export type EstadoEstimacionPeso =
  | 'pendiente'
  | 'calculado';

export type MetodoReferenciaPeso =
  | 'peso-longitud'
  | 'peso-estatura'
  | 'imc-edad';

// Mantener este nombre evita romper
// los archivos que ya lo utilizan.
export type MetodoReferenciaOMS =
  MetodoReferenciaPeso;

// ==================================================
// METADATA PERFIL HOSPITAL
// ==================================================

export interface MetadataReferenciaHospital {
  perfilId: string;
  nombre: string;
  fuente: string;
  version: string;
  fechaImportacion: string;
}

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
    !Number.isInteger(
      edadAnios
    ) ||
    !Number.isInteger(
      edadMeses
    )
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
// SELECCIONAR TIPO DE REFERENCIA SEGÚN EDAD
// ==================================================

export function obtenerMetodoReferenciaPorEdad(
  edadAnios: number,
  edadMeses: number
): MetodoReferenciaPeso | null {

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
// FUNCIÓN ANTERIOR PARA COMPATIBILIDAD
// ==================================================

export function obtenerMetodoReferenciaOMS(
  edadAnios: number,
  edadMeses: number
): MetodoReferenciaOMS | null {

  return obtenerMetodoReferenciaPorEdad(
    edadAnios,
    edadMeses
  );
}

// ==================================================
// DATOS BASE
// ==================================================

interface DatosBaseEstimacionPeso {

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
// DATOS OMS
// ==================================================

export interface DatosEstimacionPesoOMS
  extends DatosBaseEstimacionPeso {

  metodo:
    'oms-referencia';
}

// ==================================================
// DATOS PERFIL HOSPITAL
// ==================================================

export interface DatosEstimacionPesoHospital
  extends DatosBaseEstimacionPeso {

  metodo:
    'perfil-hospital';

  perfil:
    PerfilEstimacionHospital;
}

// ==================================================
// DATOS DE ENTRADA
// ==================================================

export type DatosEstimacionPeso =
  | DatosEstimacionPesoOMS
  | DatosEstimacionPesoHospital;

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

  metodoReferencia:
    MetodoReferenciaPeso | null;

  // Se mantiene para no romper la interfaz actual.
  // Solo tendrá valor cuando el método sea OMS.
  metodoReferenciaOMS:
    MetodoReferenciaOMS | null;

  observacion:
    string;

  referenciaOMS:
    MetadataReferenciaOMS | null;

  referenciaHospital:
    MetadataReferenciaHospital | null;
}

// ==================================================
// COMPARAR NÚMEROS
// ==================================================

function numerosIguales(
  a: number,
  b: number
): boolean {

  return (
    Math.abs(
      a - b
    ) <
    0.000001
  );
}

// ==================================================
// METADATA DEL PERFIL HOSPITAL
// ==================================================

function obtenerMetadataHospital(
  perfil:
    PerfilEstimacionHospital
): MetadataReferenciaHospital {

  return {

    perfilId:
      perfil.id,

    nombre:
      perfil.nombre,

    fuente:
      perfil.fuente,

    version:
      perfil.version,

    fechaImportacion:
      perfil.fechaImportacion,
  };
}

// ==================================================
// RESULTADO PENDIENTE
// ==================================================

function crearResultadoPendiente(
  metodo:
    MetodoEstimacionPeso,
  metodoReferencia:
    MetodoReferenciaPeso | null,
  observacion:
    string,
  referenciaOMS:
    MetadataReferenciaOMS | null = null,
  referenciaHospital:
    MetadataReferenciaHospital | null = null
): ResultadoEstimacionPeso {

  return {

    estado:
      'pendiente',

    pesoKg:
      null,

    metodo,

    metodoReferencia,

    metodoReferenciaOMS:
      metodo ===
      'oms-referencia'
        ? metodoReferencia
        : null,

    observacion,

    referenciaOMS,

    referenciaHospital,
  };
}

// ==================================================
// RESULTADO CALCULADO
// ==================================================

function crearResultadoCalculado(
  pesoKg:
    number,
  metodo:
    MetodoEstimacionPeso,
  metodoReferencia:
    MetodoReferenciaPeso,
  observacion:
    string,
  referenciaOMS:
    MetadataReferenciaOMS | null = null,
  referenciaHospital:
    MetadataReferenciaHospital | null = null
): ResultadoEstimacionPeso {

  return {

    estado:
      'calculado',

    pesoKg:
      redondearPesoKg(
        pesoKg
      ),

    metodo,

    metodoReferencia,

    metodoReferenciaOMS:
      metodo ===
      'oms-referencia'
        ? metodoReferencia
        : null,

    observacion,

    referenciaOMS,

    referenciaHospital,
  };
}

// ==================================================
// ESTIMACIÓN OMS
// ==================================================

function estimarPesoOMS(
  datos:
    DatosEstimacionPesoOMS,
  metodoReferencia:
    MetodoReferenciaPeso,
  edadTotalMeses:
    number
): ResultadoEstimacionPeso {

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

      return crearResultadoPendiente(
        'oms-referencia',
        'peso-longitud',
        'No existe un valor de referencia OMS para la longitud ingresada.',
        metadata
      );
    }

    return crearResultadoCalculado(
      peso,
      'oms-referencia',
      'peso-longitud',
      'Peso de referencia estimado utilizando la mediana OMS 2006 de peso para longitud.',
      metadata
    );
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

      return crearResultadoPendiente(
        'oms-referencia',
        'peso-estatura',
        'No existe un valor de referencia OMS para la estatura ingresada.',
        metadata
      );
    }

    return crearResultadoCalculado(
      peso,
      'oms-referencia',
      'peso-estatura',
      'Peso de referencia estimado utilizando la mediana OMS 2006 de peso para estatura.',
      metadata
    );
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

    return crearResultadoPendiente(
      'oms-referencia',
      'imc-edad',
      'No existe un valor de referencia OMS de IMC para la edad ingresada.',
      metadata
    );
  }

  const pesoCalculado =
    calcularPesoDesdeImc(
      imcMediana,
      datos.estaturaCm
    );

  return crearResultadoCalculado(
    pesoCalculado,
    'oms-referencia',
    'imc-edad',
    'Peso de referencia estimado a partir de la mediana de IMC para la edad OMS 2007 y la estatura ingresada.',
    metadata
  );
}

// ==================================================
// ESTIMACIÓN PERFIL HOSPITAL
// ==================================================

function estimarPesoHospital(
  datos:
    DatosEstimacionPesoHospital,
  metodoReferencia:
    MetodoReferenciaPeso,
  edadTotalMeses:
    number
): ResultadoEstimacionPeso {

  // =================================================
  // VALIDAR PERFIL
  // =================================================

  const validacion =
    validarTablasPerfilHospital(
      datos.perfil.tablas
    );

  const metadata =
    obtenerMetadataHospital(
      datos.perfil
    );

  if (
    !validacion.valido
  ) {

    return crearResultadoPendiente(
      'perfil-hospital',
      metodoReferencia,
      'El perfil hospital activo contiene datos inválidos y no puede utilizarse para estimar el peso.',
      null,
      metadata
    );
  }

  const sexo:
    SexoPerfilEstimacion =
      datos.sexo;

  // =================================================
  // 0 A 23 MESES
  // PESO PARA LONGITUD
  // =================================================

  if (
    metodoReferencia ===
    'peso-longitud'
  ) {

    const fila =
      datos.perfil.tablas
        .pesoLongitud
        .find(
          (
            referencia
          ) =>
            referencia.sexo ===
              sexo &&
            numerosIguales(
              referencia.longitudCm,
              datos.estaturaCm
            )
        );

    if (
      fila === undefined
    ) {

      return crearResultadoPendiente(
        'perfil-hospital',
        'peso-longitud',
        'El perfil hospital activo no contiene una referencia exacta para la longitud ingresada.',
        null,
        metadata
      );
    }

    return crearResultadoCalculado(
      fila.pesoKg,
      'perfil-hospital',
      'peso-longitud',
      'Peso de referencia estimado utilizando la tabla institucional de peso para longitud.',
      null,
      metadata
    );
  }

  // =================================================
  // 24 A 60 MESES
  // PESO PARA ESTATURA
  // =================================================

  if (
    metodoReferencia ===
    'peso-estatura'
  ) {

    const fila =
      datos.perfil.tablas
        .pesoEstatura
        .find(
          (
            referencia
          ) =>
            referencia.sexo ===
              sexo &&
            numerosIguales(
              referencia.estaturaCm,
              datos.estaturaCm
            )
        );

    if (
      fila === undefined
    ) {

      return crearResultadoPendiente(
        'perfil-hospital',
        'peso-estatura',
        'El perfil hospital activo no contiene una referencia exacta para la estatura ingresada.',
        null,
        metadata
      );
    }

    return crearResultadoCalculado(
      fila.pesoKg,
      'perfil-hospital',
      'peso-estatura',
      'Peso de referencia estimado utilizando la tabla institucional de peso para estatura.',
      null,
      metadata
    );
  }

  // =================================================
  // 61 A 215 MESES
  // IMC PARA EDAD
  // =================================================

  const filaImc =
    datos.perfil.tablas
      .imcEdad
      .find(
        (
          referencia
        ) =>
          referencia.sexo ===
            sexo &&
          referencia.edadMeses ===
            edadTotalMeses
      );

  if (
    filaImc === undefined
  ) {

    return crearResultadoPendiente(
      'perfil-hospital',
      'imc-edad',
      'El perfil hospital activo no contiene una referencia exacta de IMC para la edad ingresada.',
      null,
      metadata
    );
  }

  const pesoCalculado =
    calcularPesoDesdeImc(
      filaImc.imc,
      datos.estaturaCm
    );

  return crearResultadoCalculado(
    pesoCalculado,
    'perfil-hospital',
    'imc-edad',
    'Peso de referencia estimado utilizando la tabla institucional de IMC para edad y la estatura ingresada.',
    null,
    metadata
  );
}

// ==================================================
// FUNCIÓN PRINCIPAL
// ==================================================

export function estimarPeso(
  datos:
    DatosEstimacionPeso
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

    return crearResultadoPendiente(
      datos.metodo,
      null,
      'La estimación de peso está disponible solamente para pacientes desde 0 años hasta 17 años y 11 meses.'
    );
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

    return crearResultadoPendiente(
      datos.metodo,
      null,
      'La longitud o estatura ingresada no es válida.'
    );
  }

  // ------------------------------------------------
  // EDAD TOTAL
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
    obtenerMetodoReferenciaPorEdad(
      datos.edadAnios,
      datos.edadMeses
    );

  if (
    metodoReferencia === null
  ) {

    return crearResultadoPendiente(
      datos.metodo,
      null,
      'No fue posible determinar la referencia correspondiente.'
    );
  }

  // ==================================================
  // OMS
  // ==================================================

  if (
    datos.metodo ===
    'oms-referencia'
  ) {

    return estimarPesoOMS(
      datos,
      metodoReferencia,
      edadTotalMeses
    );
  }

  // ==================================================
  // PERFIL HOSPITAL
  // ==================================================

  return estimarPesoHospital(
    datos,
    metodoReferencia,
    edadTotalMeses
  );
}