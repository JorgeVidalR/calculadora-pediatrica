// ==================================================
// ALERGIAS DEL PACIENTE
// ==================================================

export type AlergiasPaciente =
  string[];

// ==================================================
// NORMALIZAR NOMBRE
// ==================================================

export function normalizarNombreAlergia(
  valor: string
): string {

  return valor
    .normalize('NFD')
    .replace(
      /[\u0300-\u036f]/g,
      ''
    )
    .trim()
    .toLowerCase()
    .replace(
      /\s+/g,
      ' '
    );
}

// ==================================================
// LIMPIAR LISTA
// ==================================================

export function limpiarAlergias(
  alergias: string[]
): AlergiasPaciente {

  const resultado:
    string[] = [];

  const nombresNormalizados =
    new Set<string>();

  for (
    const alergia
    of alergias
  ) {

    const nombre =
      alergia.trim();

    const normalizado =
      normalizarNombreAlergia(
        nombre
      );

    if (
      normalizado === ''
    ) {
      continue;
    }

    if (
      nombresNormalizados.has(
        normalizado
      )
    ) {
      continue;
    }

    nombresNormalizados.add(
      normalizado
    );

    resultado.push(
      nombre
    );
  }

  return resultado;
}

// ==================================================
// VERIFICAR ALERGIA
// ==================================================

export function medicamentoTieneAlergia(
  nombreMedicamento: string,
  alergias: AlergiasPaciente
): boolean {

  const medicamentoNormalizado =
    normalizarNombreAlergia(
      nombreMedicamento
    );

  return alergias.some(
    (alergia) =>
      normalizarNombreAlergia(
        alergia
      ) ===
      medicamentoNormalizado
  );
}

// ==================================================
// SERIALIZAR
// ==================================================

export function serializarAlergias(
  alergias: AlergiasPaciente
): string {

  return JSON.stringify(
    limpiarAlergias(
      alergias
    )
  );
}

// ==================================================
// DESERIALIZAR
// ==================================================

export function deserializarAlergias(
  parametro:
    | string
    | string[]
    | undefined
): AlergiasPaciente {

  if (
    parametro === undefined
  ) {
    return [];
  }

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
    return [];
  }

  try {

    const resultado =
      JSON.parse(
        valor
      );

    if (
      !Array.isArray(
        resultado
      )
    ) {
      return [];
    }

    const alergiasValidas =
      resultado.filter(
        (
          alergia
        ): alergia is string =>
          typeof alergia ===
          'string'
      );

    return limpiarAlergias(
      alergiasValidas
    );

  } catch {

    return [];
  }
}