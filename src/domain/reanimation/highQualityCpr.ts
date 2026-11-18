// ==================================================
// RCP PEDIÁTRICA DE ALTA CALIDAD
// ==================================================
//
// Fuente:
// American Heart Association /
// American Academy of Pediatrics
//
// 2025 Guidelines for CPR and ECC
//
// IMPORTANTE:
// Esta información corresponde a soporte vital
// pediátrico y no reemplaza el algoritmo específico
// de reanimación neonatal.
// ==================================================

export interface ReferenciaRCP {
  organizacion: string;
  version: string;
  documento: string;
}

export interface ParametrosRCPAltaCalidad {

  frecuenciaCompresiones: {
    minimoPorMinuto: number;
    maximoPorMinuto: number;
    descripcion: string;
  };

  profundidad: {
    descripcion: string;
    lactanteAproximadoCm: number;
    ninoAproximadoCm: number;
  };

  retrocesoToracico: string;

  interrupciones: string;

  cambioReanimador: {
    intervaloMinutos: number;
    descripcion: string;
  };

  sinViaAereaAvanzada: {
    unReanimador: string;
    dosReanimadoresPrepubertad: string;
    dosReanimadoresPostpubertad: string;
  };

  conViaAereaAvanzada: {
    compresiones: string;
    ventilacion: string;
  };

  alcance: string;

  referencia: ReferenciaRCP;
}

// ==================================================
// REFERENCIA AHA / AAP 2025
// ==================================================

export const RCP_ALTA_CALIDAD_2025:
  ParametrosRCPAltaCalidad = {

  frecuenciaCompresiones: {

    minimoPorMinuto:
      100,

    maximoPorMinuto:
      120,

    descripcion:
      'Realizar entre 100 y 120 compresiones por minuto.',
  },

  profundidad: {

    descripcion:
      'Comprimir al menos un tercio del diámetro anteroposterior del tórax.',

    lactanteAproximadoCm:
      4,

    ninoAproximadoCm:
      5,
  },

  retrocesoToracico:
    'Permitir la expansión completa del tórax después de cada compresión.',

  interrupciones:
    'Minimizar las interrupciones de las compresiones torácicas.',

  cambioReanimador: {

    intervaloMinutos:
      2,

    descripcion:
      'Cambiar a la persona que realiza las compresiones aproximadamente cada 2 minutos o antes si presenta fatiga.',
  },

  sinViaAereaAvanzada: {

    unReanimador:
      '30 compresiones : 2 ventilaciones.',

    dosReanimadoresPrepubertad:
      '15 compresiones : 2 ventilaciones.',

    dosReanimadoresPostpubertad:
      '30 compresiones : 2 ventilaciones.',
  },

  conViaAereaAvanzada: {

    compresiones:
      'Realizar compresiones torácicas continuas.',

    ventilacion:
      'Administrar 1 ventilación cada 2 a 3 segundos.',
  },

  alcance:
    'Referencia para reanimación cardiopulmonar pediátrica. No corresponde al algoritmo específico de reanimación neonatal.',

  referencia: {

    organizacion:
      'American Heart Association / American Academy of Pediatrics',

    version:
      '2025',

    documento:
      'Pediatric Cardiac Arrest Algorithm',
  },
};