// ==================================================
// TIPOS
// ==================================================

export interface DosisFlumazenil {
  dosisMgKg: number;
  dosisMaximaMg: number;

  dosisCalculadaMg: number;
  dosisFinalMg: number;

  concentracionMgMl: number;
  volumenMl: number;

  limitadaPorMaximo: boolean;
}

export interface ResultadoFlumazenil {
  indicacion: string;
  via: string;

  advertenciaEdad: string;
  advertenciaSeguridad: string;

  dosisPorAdministracion:
    DosisFlumazenil;

  maximoAdministraciones: number;

  dosisMaximaTotalPorPesoMg: number;
  dosisMaximaTotalMg: number;

  concentracionMgMl: number;
}

// ==================================================
// REFERENCIA
// ==================================================

export const GUIA_FLUMAZENIL = {

  indicacion:
    'Reversión de sedación consciente inducida por benzodiacepinas',

  via:
    'IV',

  edad:
    'Uso pediátrico establecido desde 1 año de edad',

  dosisMgKg: 0.01,

  dosisMaximaPorAdministracionMg:
    0.2,

  maximoAdministraciones:
    5,

  dosisMaximaTotalMgKg:
    0.05,

  dosisMaximaTotalAbsolutaMg:
    1,

  concentracionMgMl:
    0.1,

  referencia: {
    organizacion:
      'DailyMed / FDA',

    documento:
      'Flumazenil Injection, USP',
  },

} as const;

// ==================================================
// VALIDACIÓN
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
// CÁLCULO
// ==================================================

export function calcularFlumazenil(
  pesoKg: number
): ResultadoFlumazenil {

  validarPeso(
    pesoKg
  );

  const dosisCalculadaMg =
    pesoKg *
    GUIA_FLUMAZENIL
      .dosisMgKg;

  const dosisFinalMg =
    Math.min(
      dosisCalculadaMg,
      GUIA_FLUMAZENIL
        .dosisMaximaPorAdministracionMg
    );

  const volumenMl =
    dosisFinalMg /
    GUIA_FLUMAZENIL
      .concentracionMgMl;

  const dosisMaximaTotalPorPesoMg =
    pesoKg *
    GUIA_FLUMAZENIL
      .dosisMaximaTotalMgKg;

  const dosisMaximaTotalMg =
    Math.min(
      dosisMaximaTotalPorPesoMg,
      GUIA_FLUMAZENIL
        .dosisMaximaTotalAbsolutaMg
    );

  return {
    indicacion:
      GUIA_FLUMAZENIL
        .indicacion,

    via:
      GUIA_FLUMAZENIL
        .via,

    advertenciaEdad:
      'La seguridad y eficacia pediátrica están establecidas para mayores de 1 año.',

    advertenciaSeguridad:
      'Puede precipitar convulsiones. Evitar en dependencia a benzodiacepinas, intoxicación grave por antidepresivos tricíclicos o cuando la benzodiacepina se utilizó para controlar una condición potencialmente mortal.',

    dosisPorAdministracion: {
      dosisMgKg:
        GUIA_FLUMAZENIL
          .dosisMgKg,

      dosisMaximaMg:
        GUIA_FLUMAZENIL
          .dosisMaximaPorAdministracionMg,

      dosisCalculadaMg,
      dosisFinalMg,

      concentracionMgMl:
        GUIA_FLUMAZENIL
          .concentracionMgMl,

      volumenMl,

      limitadaPorMaximo:
        dosisCalculadaMg >
        GUIA_FLUMAZENIL
          .dosisMaximaPorAdministracionMg,
    },

    maximoAdministraciones:
      GUIA_FLUMAZENIL
        .maximoAdministraciones,

    dosisMaximaTotalPorPesoMg,

    dosisMaximaTotalMg,

    concentracionMgMl:
      GUIA_FLUMAZENIL
        .concentracionMgMl,
  };
}