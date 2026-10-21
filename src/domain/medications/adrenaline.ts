export interface ResultadoAdrenalina {
  pesoKg: number;
  dosisPorKgMg: number;
  dosisTotalMg: number;
  concentracionMgMl: number;
  volumenMl: number;
  preparacion: string;
}

const DOSIS_ADRENALINA_MG_KG = 0.01;
const CONCENTRACION_ADRENALINA_MG_ML = 0.1;

export function calcularAdrenalina(
  pesoKg: number
): ResultadoAdrenalina {
  const dosisTotalMg =
    DOSIS_ADRENALINA_MG_KG * pesoKg;

  const volumenMl =
    dosisTotalMg /
    CONCENTRACION_ADRENALINA_MG_ML;

  return {
    pesoKg,
    dosisPorKgMg: DOSIS_ADRENALINA_MG_KG,
    dosisTotalMg,
    concentracionMgMl:
      CONCENTRACION_ADRENALINA_MG_ML,
    volumenMl,
    preparacion: '1 ml + 9 ml S.F.',
  };
}