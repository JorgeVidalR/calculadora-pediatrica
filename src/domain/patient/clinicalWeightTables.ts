import {
  WHO_IMC_EDAD,
  WHO_PESO_ESTATURA,
  WHO_PESO_LONGITUD,
} from './whoReferenceData';

import type {
  MetodoReferenciaOMS,
  SexoPaciente,
} from './estimatedWeight';

// ==================================================
// ESTADO DE REFERENCIA
// ==================================================

export type EstadoReferenciaOMS =
  'disponible';

// ==================================================
// METADATA OMS
// ==================================================

export interface MetadataReferenciaOMS {
  metodo:
    MetodoReferenciaOMS;

  estado:
    EstadoReferenciaOMS;

  fuente:
    string;

  version:
    string;

  referencia:
    string;

  observacion:
    string;
}

// --------------------------------------------------
// OMS 2006 - PESO PARA LONGITUD
// --------------------------------------------------

export const METADATA_OMS_PESO_LONGITUD:
  MetadataReferenciaOMS = {
    metodo:
      'peso-longitud',

    estado:
      'disponible',

    fuente:
      'World Health Organization (WHO)',

    version:
      'WHO Child Growth Standards 2006',

    referencia:
      'Weight-for-length: Birth to 2 years',

    observacion:
      'Peso de referencia obtenido desde la mediana OMS 2006 de peso para longitud.',
  };

// --------------------------------------------------
// OMS 2006 - PESO PARA ESTATURA
// --------------------------------------------------

export const METADATA_OMS_PESO_ESTATURA:
  MetadataReferenciaOMS = {
    metodo:
      'peso-estatura',

    estado:
      'disponible',

    fuente:
      'World Health Organization (WHO)',

    version:
      'WHO Child Growth Standards 2006',

    referencia:
      'Weight-for-height: 2 to 5 years',

    observacion:
      'Peso de referencia obtenido desde la mediana OMS 2006 de peso para estatura.',
  };

// --------------------------------------------------
// OMS 2007 - IMC PARA EDAD
// --------------------------------------------------

export const METADATA_OMS_IMC_EDAD:
  MetadataReferenciaOMS = {
    metodo:
      'imc-edad',

    estado:
      'disponible',

    fuente:
      'World Health Organization (WHO)',

    version:
      'WHO Growth Reference 2007',

    referencia:
      'BMI-for-age: 5 to 19 years',

    observacion:
      'Peso de referencia derivado desde la mediana OMS 2007 de IMC para la edad y la estatura ingresada.',
  };

// ==================================================
// OBTENER METADATA
// ==================================================

export function obtenerMetadataOMS(
  metodo:
    MetodoReferenciaOMS
): MetadataReferenciaOMS {
  if (
    metodo ===
    'peso-longitud'
  ) {
    return (
      METADATA_OMS_PESO_LONGITUD
    );
  }

  if (
    metodo ===
    'peso-estatura'
  ) {
    return (
      METADATA_OMS_PESO_ESTATURA
    );
  }

  return (
    METADATA_OMS_IMC_EDAD
  );
}

// ==================================================
// NORMALIZAR CENTÍMETROS
// ==================================================

export function normalizarCentimetros(
  valor: number
): number {
  return (
    Math.round(
      valor * 10
    ) / 10
  );
}

// ==================================================
// BUSCAR PESO OMS POR LONGITUD
// ==================================================

export function buscarPesoOMSporLongitud(
  longitudCm: number,
  sexo: SexoPaciente
): number | null {
  const valor =
    normalizarCentimetros(
      longitudCm
    );

  const registro =
    WHO_PESO_LONGITUD.find(
      (item) =>
        Math.abs(
          item.longitudCm -
            valor
        ) < 0.0001 &&
        item.sexo === sexo
    );

  return (
    registro?.pesoMedianaKg ??
    null
  );
}

// ==================================================
// BUSCAR PESO OMS POR ESTATURA
// ==================================================

export function buscarPesoOMSporEstatura(
  estaturaCm: number,
  sexo: SexoPaciente
): number | null {
  const valor =
    normalizarCentimetros(
      estaturaCm
    );

  const registro =
    WHO_PESO_ESTATURA.find(
      (item) =>
        Math.abs(
          item.estaturaCm -
            valor
        ) < 0.0001 &&
        item.sexo === sexo
    );

  return (
    registro?.pesoMedianaKg ??
    null
  );
}

// ==================================================
// BUSCAR IMC OMS POR EDAD
// ==================================================

export function buscarImcOMSporEdad(
  edadMeses: number,
  sexo: SexoPaciente
): number | null {
  const registro =
    WHO_IMC_EDAD.find(
      (item) =>
        item.edadMeses ===
          edadMeses &&
        item.sexo === sexo
    );

  return (
    registro?.imcMediana ??
    null
  );
}

// ==================================================
// CALCULAR PESO DESDE IMC
// ==================================================

export function calcularPesoDesdeImc(
  imc: number,
  estaturaCm: number
): number {
  const estaturaMetros =
    estaturaCm / 100;

  return (
    imc *
    estaturaMetros *
    estaturaMetros
  );
}

// ==================================================
// REDONDEAR PESO
// ==================================================

export function redondearPesoKg(
  pesoKg: number
): number {
  return (
    Math.round(
      pesoKg * 10
    ) / 10
  );
}