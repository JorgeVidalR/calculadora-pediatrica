export interface ResultadoDesfibrilacion {
  pesoKg: number;
  dosis2JouleKg: number;
  dosis4JouleKg: number;
}

export interface ResultadoCardioversion {
  pesoKg: number;
  dosis05JouleKg: number;
  dosis1JouleKg: number;
}

function truncarComoExcel(valor: number): number {
  return Math.floor(valor);
}

export function calcularDesfibrilacion(
  pesoKg: number
): ResultadoDesfibrilacion {
  return {
    pesoKg,
    dosis2JouleKg: truncarComoExcel(2 * pesoKg),
    dosis4JouleKg: truncarComoExcel(4 * pesoKg),
  };
}

export function calcularCardioversion(
  pesoKg: number
): ResultadoCardioversion {
  return {
    pesoKg,
    dosis05JouleKg: truncarComoExcel(0.5 * pesoKg),
    dosis1JouleKg: truncarComoExcel(pesoKg),
  };
}