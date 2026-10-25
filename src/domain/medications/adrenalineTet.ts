// ==================================================
// ADRENALINA POR TET
// ==================================================

export interface ResultadoAdrenalinaTet {
  dosisPorKgMg: number;
  concentracionMgMl: number;
  dosisTotalMg: number;
  volumenMl: number;
  preparacion: string;
  via: 'TET';
}

// ==================================================
// CALCULAR ADRENALINA POR TET
// ==================================================

export function calcularAdrenalinaTet(
  pesoKg: number
): ResultadoAdrenalinaTet {

  const dosisPorKgMg =
    0.1;

  const concentracionMgMl =
    1;

  const dosisTotalMg =
    pesoKg *
    dosisPorKgMg;

  const volumenMl =
    dosisTotalMg /
    concentracionMgMl;

  return {
    dosisPorKgMg,
    concentracionMgMl,
    dosisTotalMg,
    volumenMl,
    preparacion:
      'Sin diluir',
    via:
      'TET',
  };
}