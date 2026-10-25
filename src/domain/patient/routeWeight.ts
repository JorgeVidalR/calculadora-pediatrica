// ==================================================
// PESO RECIBIDO POR PARÁMETROS DE NAVEGACIÓN
// ==================================================

export function obtenerPesoDesdeParametro(
  parametro:
    | string
    | string[]
    | undefined
): number | null {

  // ------------------------------------------------
  // PARÁMETRO AUSENTE
  // ------------------------------------------------

  if (
    parametro === undefined
  ) {
    return null;
  }

  // ------------------------------------------------
  // EXPO ROUTER PUEDE ENTREGAR UN ARRAY
  // ------------------------------------------------

  const valor =
    Array.isArray(
      parametro
    )
      ? parametro[0]
      : parametro;

  if (
    valor === undefined ||
    valor.trim() === ''
  ) {
    return null;
  }

  // ------------------------------------------------
  // CONVERTIR A NÚMERO
  // ------------------------------------------------

  const peso =
    Number(
      valor.replace(
        ',',
        '.'
      )
    );

  // ------------------------------------------------
  // VALIDACIÓN
  // ------------------------------------------------

  if (
    !Number.isFinite(
      peso
    ) ||
    peso <= 0
  ) {
    return null;
  }

  return peso;
}