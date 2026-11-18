// ==================================================
// TIPOS
// ==================================================

export interface DosisAmiodarona {
  numero: 1 | 2 | 3;

  dosisMgKg: number;
  dosisMaximaMg: number;

  dosisCalculadaMg: number;
  dosisFinalMg: number;

  concentracionMgMl: number;
  volumenMl: number;

  limitadaPorMaximo: boolean;
}

export interface ResultadoAmiodarona {
  indicacion: string;
  via: string;

  concentracionMgMl: number;

  dosisInicial: DosisAmiodarona;
  segundaDosis: DosisAmiodarona;
  terceraDosis: DosisAmiodarona;
}

// ==================================================
// REFERENCIA CLÍNICA
// ==================================================

export const GUIA_AMIODARONA_AHA_2025 = {

  indicacion:
    'FV / TV sin pulso refractaria',

  via:
    'IV / IO',

  // Concentración registrada en la
  // Hoja de PARO institucional.
  concentracionMgMl: 5,

  dosisInicial: {
    dosisMgKg: 5,
    dosisMaximaMg: 300,
  },

  dosisPosterior: {
    dosisMgKg: 5,
    dosisMaximaMg: 150,
  },

  numeroMaximoDosis: 3,

  referencia: {
    organizacion:
      'American Heart Association / American Academy of Pediatrics',

    version:
      '2025',

    documento:
      'Pediatric Cardiac Arrest Algorithm',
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
  numero: 1 | 2 | 3,
  dosisMgKg: number,
  dosisMaximaMg: number,
  concentracionMgMl: number
): DosisAmiodarona {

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
// CALCULAR AMIODARONA
// ==================================================

export function calcularAmiodaronaParo(
  pesoKg: number
): ResultadoAmiodarona {

  validarPeso(
    pesoKg
  );

  const concentracionMgMl =
    GUIA_AMIODARONA_AHA_2025
      .concentracionMgMl;

  // ==================================================
  // DOSIS INICIAL
  // ==================================================

  const dosisInicial =
    calcularDosis(
      pesoKg,
      1,
      GUIA_AMIODARONA_AHA_2025
        .dosisInicial
        .dosisMgKg,
      GUIA_AMIODARONA_AHA_2025
        .dosisInicial
        .dosisMaximaMg,
      concentracionMgMl
    );

  // ==================================================
  // SEGUNDA DOSIS
  // ==================================================

  const segundaDosis =
    calcularDosis(
      pesoKg,
      2,
      GUIA_AMIODARONA_AHA_2025
        .dosisPosterior
        .dosisMgKg,
      GUIA_AMIODARONA_AHA_2025
        .dosisPosterior
        .dosisMaximaMg,
      concentracionMgMl
    );

  // ==================================================
  // TERCERA DOSIS
  // ==================================================

  const terceraDosis =
    calcularDosis(
      pesoKg,
      3,
      GUIA_AMIODARONA_AHA_2025
        .dosisPosterior
        .dosisMgKg,
      GUIA_AMIODARONA_AHA_2025
        .dosisPosterior
        .dosisMaximaMg,
      concentracionMgMl
    );

  return {
    indicacion:
      GUIA_AMIODARONA_AHA_2025
        .indicacion,

    via:
      GUIA_AMIODARONA_AHA_2025
        .via,

    concentracionMgMl,

    dosisInicial,
    segundaDosis,
    terceraDosis,
  };
}