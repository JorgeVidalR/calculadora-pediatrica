// ==================================================
// CARDIOVERSIÓN
// ==================================================

export interface ResultadoCardioversion {
  dosis05JouleKg: number;
  dosis1JouleKg: number;
}

// ==================================================
// CALCULAR CARDIOVERSIÓN
// ==================================================

export function calcularCardioversion(
  pesoKg: number
): ResultadoCardioversion {

  // La Hoja de PARO utiliza INT(...)
  // para eliminar la parte decimal.

  const dosis05JouleKg =
    Math.trunc(
      pesoKg * 0.5
    );

  const dosis1JouleKg =
    Math.trunc(
      pesoKg
    );

  return {
    dosis05JouleKg,
    dosis1JouleKg,
  };
}