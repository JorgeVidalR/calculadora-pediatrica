// ==================================================
// TIPOS
// ==================================================

export type ViaMidazolam =
  | 'iv-im-io'
  | 'bucal-intranasal';

export interface ResultadoMidazolam {
  via: ViaMidazolam;
  etiquetaVia: string;

  dosisMgKg: number;
  dosisMaximaMg: number;

  dosisCalculadaMg: number;
  dosisFinalMg: number;

  limitadaPorMaximo: boolean;
}

// ==================================================
// REFERENCIA CLÍNICA
// ==================================================

export const GUIA_MIDAZOLAM_CONVULSION = {

  indicacion:
    'Convulsión aguda pediátrica',

  intravenosoIntramuscularIntraoseo: {
    dosisMgKg: 0.15,
    dosisMaximaMg: 10,
    etiquetaVia:
      'IV / IM / IO',
  },

  bucalIntranasal: {
    dosisMgKg: 0.3,
    dosisMaximaMg: 10,
    etiquetaVia:
      'Bucal / intranasal',
  },

  referencia: {
    organizacion:
      'Royal Children’s Hospital Melbourne / NSW Agency for Clinical Innovation',

    documento:
      'Manejo de convulsiones pediátricas agudas',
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
// CALCULAR MIDAZOLAM
// ==================================================

export function calcularMidazolamConvulsion(
  pesoKg: number,
  via: ViaMidazolam
): ResultadoMidazolam {

  validarPeso(
    pesoKg
  );

  // ==================================================
  // IV / IM / IO
  // ==================================================

  if (
    via === 'iv-im-io'
  ) {

    const dosisMgKg =
      GUIA_MIDAZOLAM_CONVULSION
        .intravenosoIntramuscularIntraoseo
        .dosisMgKg;

    const dosisMaximaMg =
      GUIA_MIDAZOLAM_CONVULSION
        .intravenosoIntramuscularIntraoseo
        .dosisMaximaMg;

    const dosisCalculadaMg =
      pesoKg *
      dosisMgKg;

    const dosisFinalMg =
      Math.min(
        dosisCalculadaMg,
        dosisMaximaMg
      );

    return {
      via:
        'iv-im-io',

      etiquetaVia:
        GUIA_MIDAZOLAM_CONVULSION
          .intravenosoIntramuscularIntraoseo
          .etiquetaVia,

      dosisMgKg,

      dosisMaximaMg,

      dosisCalculadaMg,

      dosisFinalMg,

      limitadaPorMaximo:
        dosisCalculadaMg >
        dosisMaximaMg,
    };
  }

  // ==================================================
  // BUCAL / INTRANASAL
  // ==================================================

  const dosisMgKg =
    GUIA_MIDAZOLAM_CONVULSION
      .bucalIntranasal
      .dosisMgKg;

  const dosisMaximaMg =
    GUIA_MIDAZOLAM_CONVULSION
      .bucalIntranasal
      .dosisMaximaMg;

  const dosisCalculadaMg =
    pesoKg *
    dosisMgKg;

  const dosisFinalMg =
    Math.min(
      dosisCalculadaMg,
      dosisMaximaMg
    );

  return {
    via:
      'bucal-intranasal',

    etiquetaVia:
      GUIA_MIDAZOLAM_CONVULSION
        .bucalIntranasal
        .etiquetaVia,

    dosisMgKg,

    dosisMaximaMg,

    dosisCalculadaMg,

    dosisFinalMg,

    limitadaPorMaximo:
      dosisCalculadaMg >
      dosisMaximaMg,
  };
}