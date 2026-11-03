import {
  medicamentoTieneAlergia,
} from './allergies';

// ==================================================
// NOMBRES BASE DE MEDICAMENTOS
// ==================================================

const NOMBRES_BASE:
  Record<string, string> = {

    'Ketamina (Sedación)':
      'Ketamina',

    'Ketamina (Anestesia)':
      'Ketamina',

    'Propofol 1%':
      'Propofol',

    'Propofol 2%':
      'Propofol',
  };

// ==================================================
// OBTENER NOMBRE BASE
// ==================================================

export function obtenerNombreBaseMedicamento(
  nombre: string
): string {

  return (
    NOMBRES_BASE[nombre] ??
    nombre
  );
}

// ==================================================
// COMPROBAR ALERGIA
// ==================================================

export function medicamentoCoincideConAlergia(
  nombreMedicamento: string,
  alergias: string[]
): boolean {

  // ----------------------------------------------
  // COINCIDENCIA DIRECTA
  // ----------------------------------------------

  if (
    medicamentoTieneAlergia(
      nombreMedicamento,
      alergias
    )
  ) {
    return true;
  }

  // ----------------------------------------------
  // MISMO MEDICAMENTO CON PRESENTACIÓN / USO
  // ----------------------------------------------

  const nombreBase =
    obtenerNombreBaseMedicamento(
      nombreMedicamento
    );

  if (
    nombreBase ===
    nombreMedicamento
  ) {
    return false;
  }

  return medicamentoTieneAlergia(
    nombreBase,
    alergias
  );
}