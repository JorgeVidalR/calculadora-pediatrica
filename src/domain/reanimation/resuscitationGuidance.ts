// ==================================================
// GUÍA DE REANIMACIÓN PEDIÁTRICA
// ==================================================
//
// Fuente:
// American Heart Association /
// American Academy of Pediatrics
//
// 2025 Guidelines for CPR and ECC
//
// Este archivo contiene información de referencia
// clínica y no modifica por sí solo los cálculos
// existentes de la aplicación.
// ==================================================

export interface ReferenciaReanimacion {
  organizacion: string;
  version: string;
  documento: string;
}

export interface GuiaAdrenalinaIvIo {
  dosisMgKg: number;
  concentracionMgMl: number;
  dosisMaximaMg: number;
  intervaloMinutosMinimo: number;
  intervaloMinutosMaximo: number;
  ritmoNoDesfibrilable: string;
  ritmoDesfibrilable: string;
}

export interface GuiaCardioversion {
  energiaInicialMinJkg: number;
  energiaInicialMaxJkg: number;
  energiaSiguienteJkg: number;
  descripcion: string;
  sedacion: string;
}

export interface GuiaDesfibrilacion {
  primeraDescargaJkg: number;
  segundaDescargaJkg: number;
  descargasPosterioresMinJkg: number;
  maximoJkg: number;
  limiteDescripcion: string;
}

export interface GuiaReanimacionPediatrica {
  adrenalinaIvIo: GuiaAdrenalinaIvIo;
  cardioversionSincronizada: GuiaCardioversion;
  desfibrilacion: GuiaDesfibrilacion;
  referencia: ReferenciaReanimacion;
}

// ==================================================
// AHA / AAP 2025
// ==================================================

export const GUIA_REANIMACION_AHA_2025:
  GuiaReanimacionPediatrica = {

  // ==================================================
  // ADRENALINA IV / IO
  // ==================================================

  adrenalinaIvIo: {

    dosisMgKg:
      0.01,

    concentracionMgMl:
      0.1,

    dosisMaximaMg:
      1,

    intervaloMinutosMinimo:
      3,

    intervaloMinutosMaximo:
      5,

    ritmoNoDesfibrilable:
      'Administrar la dosis inicial lo antes posible.',

    ritmoDesfibrilable:
      'Puede administrarse después de 2 intentos de desfibrilación o antes si no es posible desfibrilar rápidamente.',
  },

  // ==================================================
  // CARDIOVERSIÓN SINCRONIZADA
  // ==================================================

  cardioversionSincronizada: {

    energiaInicialMinJkg:
      0.5,

    energiaInicialMaxJkg:
      1,

    energiaSiguienteJkg:
      2,

    descripcion:
      'Iniciar con 0,5 a 1 J/kg. Si no es efectiva, aumentar a 2 J/kg.',

    sedacion:
      'Considerar sedación cuando corresponda, sin retrasar la cardioversión.',
  },

  // ==================================================
  // DESFIBRILACIÓN
  // ==================================================

  desfibrilacion: {

    primeraDescargaJkg:
      2,

    segundaDescargaJkg:
      4,

    descargasPosterioresMinJkg:
      4,

    maximoJkg:
      10,

    limiteDescripcion:
      'Las descargas posteriores pueden utilizar al menos 4 J/kg, sin superar 10 J/kg o la dosis máxima para adultos.',
  },

  // ==================================================
  // REFERENCIA
  // ==================================================

  referencia: {

    organizacion:
      'American Heart Association / American Academy of Pediatrics',

    version:
      '2025',

    documento:
      'Pediatric Advanced Life Support',
  },
};