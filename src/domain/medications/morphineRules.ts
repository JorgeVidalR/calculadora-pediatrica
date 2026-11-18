export type GrupoEdadMorfina =
  | 'menor-1-mes'
  | '1-12-meses'
  | 'mayor-12-meses';

export interface ResultadoMorfina {
  grupoEdad: GrupoEdadMorfina;

  descripcionEdad: string;

  indicacion: string;

  via: string;

  dosisMgKg: number;

  dosisCalculadaMg: number;

  dosisFinalMg: number;

  dosisMaximaMg?: number;

  concentracionMgMl: number;

  volumenMl: number;

  preparacion: string;

  monitorizacion: string;

  advertencia: string;
}

// ==================================================
// CONSTANTES
// ==================================================

const CONCENTRACION_REFERENCIA_MG_ML =
  1;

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
      'El peso debe ser mayor que 0.'
    );
  }
}

// ==================================================
// REGLAS POR EDAD
// ==================================================

function obtenerReglaEdad(
  grupoEdad: GrupoEdadMorfina
): {
  descripcionEdad: string;
  dosisMgKg: number;
  dosisMaximaMg?: number;
} {

  switch (
    grupoEdad
  ) {

    case 'menor-1-mes':

      return {
        descripcionEdad:
          'Menor de 1 mes',
        dosisMgKg:
          0.025,
      };

    case '1-12-meses':

      return {
        descripcionEdad:
          '1 a 12 meses',
        dosisMgKg:
          0.05,
      };

    case 'mayor-12-meses':

      return {
        descripcionEdad:
          'Mayor de 12 meses',
        dosisMgKg:
          0.1,
        dosisMaximaMg:
          10,
      };
  }
}

// ==================================================
// CÁLCULO
// ==================================================

export function calcularMorfina(
  pesoKg: number,
  grupoEdad: GrupoEdadMorfina
): ResultadoMorfina {

  validarPeso(
    pesoKg
  );

  const regla =
    obtenerReglaEdad(
      grupoEdad
    );

  const dosisCalculadaMg =
    pesoKg *
    regla.dosisMgKg;

  const dosisFinalMg =
    regla.dosisMaximaMg !== undefined
      ? Math.min(
          dosisCalculadaMg,
          regla.dosisMaximaMg
        )
      : dosisCalculadaMg;

  const volumenMl =
    dosisFinalMg /
    CONCENTRACION_REFERENCIA_MG_ML;

  return {
    grupoEdad,

    descripcionEdad:
      regla.descripcionEdad,

    indicacion:
      'Analgesia de dolor agudo moderado a severo',

    via:
      'IV',

    dosisMgKg:
      regla.dosisMgKg,

    dosisCalculadaMg,

    dosisFinalMg,

    dosisMaximaMg:
      regla.dosisMaximaMg,

    concentracionMgMl:
      CONCENTRACION_REFERENCIA_MG_ML,

    volumenMl,

    preparacion:
      'Preparación institucional de referencia: 1 mg/ml',

    monitorizacion:
      'Monitorizar frecuencia respiratoria, nivel de sedación, frecuencia cardíaca, presión arterial y saturación de oxígeno.',

    advertencia:
      grupoEdad ===
      'mayor-12-meses'
        ? 'Dosis inicial de referencia: 0,1 mg/kg IV. Titular según analgesia y respuesta clínica. La administración rápida aumenta el riesgo de efectos adversos.'
        : 'Lactantes requieren dosis menores y vigilancia cardiorrespiratoria reforzada. Titular cuidadosamente según respuesta clínica.',
  };
}