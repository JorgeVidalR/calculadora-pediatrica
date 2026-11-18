// ==================================================
// CATÁLOGO PARA AUTOCOMPLETADO DE ALERGIAS
// ==================================================
//
// IMPORTANTE:
//
// Este catálogo sirve ÚNICAMENTE para ayudar
// al usuario a escribir el nombre de una alergia.
//
// NO:
// - infiere alergias cruzadas,
// - recomienda sustitutos,
// - bloquea medicamentos automáticamente,
// - reemplaza la declaración clínica del usuario.
//
// Siempre se permite ingresar texto libre.
// ==================================================

export const CATALOGO_ALERGIAS = [
  'Adenosina',
  'Adrenalina',
  'Amiodarona',
  'Atropina',
  'Atracurium',
  'Bicarbonato de sodio',
  'Cloruro de calcio',
  'Diazepam',
  'Dobutamina',
  'Dopamina',
  'Fenitoína',
  'Fenobarbital',
  'Fentanilo',
  'Flumazenil',
  'Gluconato de calcio',
  'Glucosa',
  'Ketamina',
  'Lidocaína',
  'Lorazepam',
  'Midazolam',
  'Morfina',
  'Naloxona',
  'Neostigmina',
  'Prostaglandina E1',
  'Rocuronio',
  'Vecuronio',
  'Verapamilo',
] as const;

// ==================================================
// NORMALIZACIÓN
// ==================================================

export function normalizarTextoAlergia(
  texto: string
): string {

  return texto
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
// COMPROBAR DUPLICADO
// ==================================================

export function alergiaYaRegistrada(
  alergia: string,
  alergiasRegistradas: string[]
): boolean {

  const alergiaNormalizada =
    normalizarTextoAlergia(
      alergia
    );

  if (
    alergiaNormalizada.length === 0
  ) {
    return false;
  }

  return alergiasRegistradas.some(
    alergiaRegistrada =>
      normalizarTextoAlergia(
        alergiaRegistrada
      ) ===
      alergiaNormalizada
  );
}

// ==================================================
// SUGERENCIAS
// ==================================================

export function obtenerSugerenciasAlergia(
  texto: string,
  alergiasRegistradas: string[],
  limite = 6
): string[] {

  const busqueda =
    normalizarTextoAlergia(
      texto
    );

  if (
    busqueda.length === 0
  ) {
    return [];
  }

  return CATALOGO_ALERGIAS
    .filter(
      nombre => {

        const nombreNormalizado =
          normalizarTextoAlergia(
            nombre
          );

        const coincide =
          nombreNormalizado.includes(
            busqueda
          );

        const yaRegistrada =
          alergiaYaRegistrada(
            nombre,
            alergiasRegistradas
          );

        return (
          coincide &&
          !yaRegistrada
        );
      }
    )
    .sort(
      (
        a,
        b
      ) => {

        const aNormalizado =
          normalizarTextoAlergia(
            a
          );

        const bNormalizado =
          normalizarTextoAlergia(
            b
          );

        const aEmpieza =
          aNormalizado.startsWith(
            busqueda
          );

        const bEmpieza =
          bNormalizado.startsWith(
            busqueda
          );

        if (
          aEmpieza &&
          !bEmpieza
        ) {
          return -1;
        }

        if (
          !aEmpieza &&
          bEmpieza
        ) {
          return 1;
        }

        return a.localeCompare(
          b,
          'es'
        );
      }
    )
    .slice(
      0,
      limite
    );
}