// ==================================================
// TIPOS
// ==================================================

export interface DosisAdenosina {
  numero: 1 | 2;

  dosisMgKg: number;
  dosisMaximaMg: number;

  dosisCalculadaMg: number;
  dosisFinalMg: number;

  concentracionMgMl: number;
  volumenMl: number;

  limitadaPorMaximo: boolean;
}

export interface ResultadoAdenosina {
  indicacion: string;
  via: string;
  administracion: string;

  concentracionMgMl: number;

  primeraDosis: DosisAdenosina;
  segundaDosis: DosisAdenosina;
}

// ==================================================
// REFERENCIA CLÍNICA
// ==================================================

export const GUIA_ADENOSINA_AHA_2025 = {

  indicacion:
    'Taquicardia supraventricular pediátrica',

  via:
    'IV / IO',

  administracion:
    'Bolo rápido seguido de flush',

  concentracionMgMl: 3,

  primeraDosis: {
    dosisMgKg: 0.1,
    dosisMaximaMg: 6,
  },

  segundaDosis: {
    dosisMgKg: 0.2,
    dosisMaximaMg: 12,
  },

  referencia: {
    organizacion:
      'American Heart Association / American Academy of Pediatrics',

    version:
      '2025',

    documento:
      'Pediatric Tachyarrhythmia With a Pulse Algorithm',
  },

} as const;

// ==================================================
// VALIDAR PESO
// ==================================================

function validarPeso(
  pesoKg: number
): void {

  if (
    !Number.isFinite(
      pesoKg
    ) ||
    pesoKg <= 0
  ) {
    throw new Error(
      'El peso debe ser un número mayor que 0.'
    );
  }
}

// ==================================================
// CALCULAR DOSIS
// ==================================================

function calcularDosis(
  pesoKg: number,
  numero: 1 | 2,
  dosisMgKg: number,
  dosisMaximaMg: number,
  concentracionMgMl: number
): DosisAdenosina {

  const dosisCalculadaMg =
    pesoKg *
    dosisMgKg;

  const dosisFinalMg =
    Math.min(
      dosisCalculadaMg,
      dosisMaximaMg
    );

  const volumenMl =
    dosisFinalMg /
    concentracionMgMl;

  return {
    numero,

    dosisMgKg,
    dosisMaximaMg,

    dosisCalculadaMg,
    dosisFinalMg,

    concentracionMgMl,
    volumenMl,

    limitadaPorMaximo:
      dosisCalculadaMg >
      dosisMaximaMg,
  };
}

// ==================================================
// CALCULAR ADENOSINA
// ==================================================

export function calcularAdenosinaTsv(
  pesoKg: number
): ResultadoAdenosina {

  validarPeso(
    pesoKg
  );

  const concentracionMgMl =
    GUIA_ADENOSINA_AHA_2025
      .concentracionMgMl;

  const primeraDosis =
    calcularDosis(
      pesoKg,
      1,
      GUIA_ADENOSINA_AHA_2025
        .primeraDosis
        .dosisMgKg,
      GUIA_ADENOSINA_AHA_2025
        .primeraDosis
        .dosisMaximaMg,
      concentracionMgMl
    );

  const segundaDosis =
    calcularDosis(
      pesoKg,
      2,
      GUIA_ADENOSINA_AHA_2025
        .segundaDosis
        .dosisMgKg,
      GUIA_ADENOSINA_AHA_2025
        .segundaDosis
        .dosisMaximaMg,
      concentracionMgMl
    );

  return {
    indicacion:
      GUIA_ADENOSINA_AHA_2025
        .indicacion,

    via:
      GUIA_ADENOSINA_AHA_2025
        .via,

    administracion:
      GUIA_ADENOSINA_AHA_2025
        .administracion,

    concentracionMgMl,

    primeraDosis,

    segundaDosis,
  };
}