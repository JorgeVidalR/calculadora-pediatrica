// ==================================================
// RESULTADO DE DESFIBRILACIÓN
// ==================================================

export interface ResultadoDesfibrilacion {
  dosis2JouleKg: number;
  dosis4JouleKg: number;
}

// ==================================================
// CALCULAR DESFIBRILACIÓN
// ==================================================

export function calcularDesfibrilacion(
  pesoKg: number
): ResultadoDesfibrilacion {

  // La Hoja de PARO utiliza:
  //
  // INT(2 * Peso)
  // INT(4 * Peso)
  //
  // Por lo tanto se elimina
  // la parte decimal.

  const dosis2JouleKg =
    Math.trunc(
      pesoKg * 2
    );

  const dosis4JouleKg =
    Math.trunc(
      pesoKg * 4
    );

  return {
    dosis2JouleKg,
    dosis4JouleKg,
  };
}