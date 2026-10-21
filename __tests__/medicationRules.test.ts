import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  calcularMedicamentos,
} from '../src/domain/medications/medicationRules';

function obtenerMedicamento(
  pesoKg: number,
  nombre: string
) {
  const medicamentos =
    calcularMedicamentos(pesoKg);

  const medicamento =
    medicamentos.find(
      (item) =>
        item.nombre === nombre
    );

  if (!medicamento) {
    throw new Error(
      `No se encontró el medicamento: ${nombre}`
    );
  }

  return medicamento;
}

describe(
  'Medicamentos según nueva Hoja de PARO',
  () => {

    test(
      'incluye los 23 medicamentos implementados',
      () => {
        const medicamentos =
          calcularMedicamentos(5);

        expect(
          medicamentos.length
        ).toBe(23);
      }
    );

    // --------------------------------------------------
    // ATROPINA
    // --------------------------------------------------

    test(
      'Atropina aplica mínimo equivalente a 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            4,
            'Atropina'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(0.1);

        expect(
          resultado.volumenMl
        ).toBeCloseTo(1);
      }
    );

    test(
      'Atropina calcula normalmente sobre 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            6,
            'Atropina'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(0.12);

        expect(
          resultado.volumenMl
        ).toBeCloseTo(1.2);
      }
    );

    // --------------------------------------------------
    // ADENOSINA
    // --------------------------------------------------

    test(
      'Adenosina coincide con el ejemplo de 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Adenosina'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(0.5);

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.1666666667
        );
      }
    );

    // --------------------------------------------------
    // AMIODARONA
    // --------------------------------------------------

    test(
      'Amiodarona calcula 295 mg para 59 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            59,
            'Amiodarona'
          );

        expect(
          resultado.dosisTotal
        ).toBe(295);
      }
    );

    test(
      'Amiodarona limita la dosis a 300 mg sobre 60 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            61,
            'Amiodarona'
          );

        expect(
          resultado.dosisTotal
        ).toBe(300);

        expect(
          resultado.volumenMl
        ).toBe(60);
      }
    );

    // --------------------------------------------------
    // CLORURO DE CALCIO
    // --------------------------------------------------

    test(
      'Cloruro de calcio limita dosis y volumen sobre 50 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            51,
            'Cloruro de Ca 10%'
          );

        expect(
          resultado.dosisTotal
        ).toBe(1000);

        expect(
          resultado.volumenMl
        ).toBe(20);
      }
    );

    // --------------------------------------------------
    // DIAZEPAM
    // --------------------------------------------------

    test(
      'Diazepam calcula 9.9 mg para 33 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            33,
            'Diazepam'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(9.9);
      }
    );

    test(
      'Diazepam limita la dosis a 10 mg sobre 33 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            34,
            'Diazepam'
          );

        expect(
          resultado.dosisTotal
        ).toBe(10);
      }
    );

    // --------------------------------------------------
    // GLUCONATO DE CALCIO
    // --------------------------------------------------

    test(
      'Gluconato de calcio limita el volumen a 20 ml',
      () => {
        const resultado =
          obtenerMedicamento(
            50,
            'Gluconato de Ca 10%'
          );

        expect(
          resultado.dosisTotal
        ).toBe(2500);

        expect(
          resultado.volumenMl
        ).toBe(20);
      }
    );

    // --------------------------------------------------
    // MEDICAMENTOS RECONSTRUIDOS
    // DESDE LOS VALORES DE LA NUEVA PLANILLA
    // --------------------------------------------------

    test(
      'Ketamina coincide con los valores de 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Ketamina'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(10);

        expect(
          resultado.volumenMl
        ).toBeCloseTo(0.2);
      }
    );

    test(
      'Lorazepam coincide con los valores de 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Lorazepam'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(0.5);

        expect(
          resultado.volumenMl
        ).toBeCloseTo(0.25);
      }
    );

    test(
      'Morfina coincide con los valores de 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Morfina'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(0.5);

        expect(
          resultado.volumenMl
        ).toBeCloseTo(0.5);
      }
    );

    test(
      'Vecuronio coincide con los valores de 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Vecuronio'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(0.5);

        expect(
          resultado.volumenMl
        ).toBeCloseTo(5);
      }
    );

    // --------------------------------------------------
    // MIDAZOLAM
    // --------------------------------------------------

    test(
      'Midazolam calcula normalmente hasta 16.5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            16.5,
            'Midazolam'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(4.95);
      }
    );

    test(
      'Midazolam limita la dosis a 5 mg sobre 16.5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            17,
            'Midazolam'
          );

        expect(
          resultado.dosisTotal
        ).toBe(5);
      }
    );

    // --------------------------------------------------
    // NALOXONA
    // --------------------------------------------------

    test(
      'Naloxona limita la dosis a 400 sobre 40 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            41,
            'Naloxona'
          );

        expect(
          resultado.dosisTotal
        ).toBe(400);

        expect(
          resultado.volumenMl
        ).toBe(10);

        // Conservamos la unidad tal
        // como aparece actualmente en Excel.
        expect(
          resultado.unidad
        ).toBe('g');

        expect(
          resultado
            .requiereConfirmacionUnidad
        ).toBe(true);
      }
    );

    // --------------------------------------------------
    // NEOSTIGMINA
    // --------------------------------------------------

    test(
      'Neostigmina limita la dosis a 2.5 mg sobre 50 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            51,
            'Neostigmina'
          );

        expect(
          resultado.dosisTotal
        ).toBe(2.5);

        expect(
          resultado.volumenMl
        ).toBe(5);
      }
    );

    // --------------------------------------------------
    // ROCURONIO
    // --------------------------------------------------

    test(
      'Rocuronio reproduce exactamente la fórmula del Excel para 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Rocuronio'
          );

        // Excel:
        // 0.6 mg/kg × 5 kg = 3 mg
        expect(
          resultado.dosisTotal
        ).toBeCloseTo(3);

        expect(
          resultado.volumenMl
        ).toBeCloseTo(0.3);
      }
    );

    test(
      'Rocuronio usa 2.5 mg cuando el peso supera 50 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            51,
            'Rocuronio'
          );

        expect(
          resultado.dosisTotal
        ).toBe(2.5);

        expect(
          resultado.volumenMl
        ).toBeCloseTo(0.25);
      }
    );

    // --------------------------------------------------
    // VERAPAMILO
    // --------------------------------------------------

    test(
      'Verapamilo limita la dosis a 10 mg sobre 100 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            101,
            'Verapamilo'
          );

        expect(
          resultado.dosisTotal
        ).toBe(10);

        expect(
          resultado.volumenMl
        ).toBe(4);
      }
    );

    // --------------------------------------------------
    // FENTANILO
    // --------------------------------------------------

    test(
      'Fentanilo conserva la unidad indicada en la planilla',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Fentanilo'
          );

        expect(
          resultado.dosisTotal
        ).toBe(10);

        expect(
          resultado.volumenMl
        ).toBeCloseTo(0.4);

        expect(
          resultado.unidad
        ).toBe('g');

        expect(
          resultado
            .requiereConfirmacionUnidad
        ).toBe(true);
      }
    );
  }
);