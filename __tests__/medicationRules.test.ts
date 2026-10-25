import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  calcularMedicamentos,
} from '../src/domain/medications/medicationRules';

// ==================================================
// FUNCIÓN AUXILIAR
// ==================================================

function obtenerMedicamento(
  pesoKg: number,
  nombre: string
) {
  const medicamentos =
    calcularMedicamentos(
      pesoKg
    );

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

// ==================================================
// TESTS
// ==================================================

describe(
  'Medicamentos según nueva Hoja de PARO',
  () => {

    // ==================================================
    // TOTAL DE MEDICAMENTOS
    // ==================================================

    test(
      'incluye los 23 medicamentos implementados',
      () => {
        const medicamentos =
          calcularMedicamentos(
            5
          );

        expect(
          medicamentos.length
        ).toBe(
          23
        );
      }
    );

    // ==================================================
    // ATROPINA
    // ==================================================

    test(
      'Atropina aplica mínimo equivalente a 5 kg bajo 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            4.9,
            'Atropina'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          0.1
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          1
        );
      }
    );

    test(
      'Atropina calcula 0.1 mg exactamente a 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Atropina'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          0.1
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          1
        );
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
        ).toBeCloseTo(
          0.12
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          1.2
        );
      }
    );

    // ==================================================
    // ADENOSINA
    // ==================================================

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
        ).toBeCloseTo(
          0.5
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.1666666667
        );
      }
    );

    // ==================================================
    // AMIODARONA
    // ==================================================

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
        ).toBe(
          295
        );
      }
    );

    test(
      'Amiodarona llega a 300 mg exactamente a 60 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            60,
            'Amiodarona'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          300
        );

        expect(
          resultado.volumenMl
        ).toBe(
          60
        );
      }
    );

    test(
      'Amiodarona mantiene máximo de 300 mg sobre 60 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            61,
            'Amiodarona'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          300
        );

        expect(
          resultado.volumenMl
        ).toBe(
          60
        );
      }
    );

    // ==================================================
    // ATRACURIUM
    // ==================================================

    test(
      'Atracurium calcula correctamente para 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Atracurium'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          3
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.3
        );
      }
    );

    // ==================================================
    // BICARBONATO
    // ==================================================

    test(
      'Bicarbonato 8,4% calcula correctamente para 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Bicarbonato 8,4%'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          5
        );

        expect(
          resultado.volumenMl
        ).toBe(
          10
        );
      }
    );

    // ==================================================
    // CLORURO DE CALCIO
    // ==================================================

    test(
      'Cloruro de calcio calcula normalmente exactamente a 50 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            50,
            'Cloruro de Ca 10%'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          1000
        );

        expect(
          resultado.volumenMl
        ).toBe(
          20
        );
      }
    );

    test(
      'Cloruro de calcio limita dosis y volumen sobre 50 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            50.1,
            'Cloruro de Ca 10%'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          1000
        );

        expect(
          resultado.volumenMl
        ).toBe(
          20
        );
      }
    );

    // ==================================================
    // DIAZEPAM
    // ==================================================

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
        ).toBeCloseTo(
          9.9
        );
      }
    );

    test(
      'Diazepam limita la dosis a 10 mg sobre 33 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            33.1,
            'Diazepam'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          10
        );
      }
    );

    // ==================================================
    // FENITOÍNA
    // ==================================================

    test(
      'Fenitoína calcula correctamente para 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Fenitoína'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          100
        );

        expect(
          resultado.volumenMl
        ).toBe(
          20
        );
      }
    );

    // ==================================================
    // FENOBARBITAL
    // ==================================================

    test(
      'Fenobarbital calcula correctamente para 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Fenobarbital'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          100
        );

        expect(
          resultado.volumenMl
        ).toBe(
          10
        );
      }
    );

    // ==================================================
    // FENTANILO
    // ==================================================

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
        ).toBe(
          10
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.4
        );

        expect(
          resultado.unidad
        ).toBe(
          'g'
        );

        expect(
          resultado
            .requiereConfirmacionUnidad
        ).toBe(
          true
        );

        expect(
          resultado.observacion
        ).toContain(
          'Hoja de PARO'
        );
      }
    );

    // ==================================================
    // FLUMAZENIL
    // ==================================================

    test(
      'Flumazenil calcula correctamente para 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Flumazenil'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          0.05
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.5
        );
      }
    );

    // ==================================================
    // GLUCONATO DE CALCIO
    // ==================================================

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
        ).toBe(
          2500
        );

        expect(
          resultado.volumenMl
        ).toBe(
          20
        );
      }
    );

    test(
      'Gluconato de calcio mantiene máximo sobre 50 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            50.1,
            'Gluconato de Ca 10%'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          2500
        );

        expect(
          resultado.volumenMl
        ).toBe(
          20
        );
      }
    );

    // ==================================================
    // GLUCOSA 30%
    // ==================================================

    test(
      'Glucosa 30% calcula un ml por kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Glucosa 30%'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          5
        );

        expect(
          resultado.volumenMl
        ).toBe(
          5
        );
      }
    );

    // ==================================================
    // KETAMINA
    // ==================================================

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
        ).toBeCloseTo(
          10
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.2
        );
      }
    );

    // ==================================================
    // LIDOCAÍNA
    // ==================================================

    test(
      'Lidocaína calcula normalmente exactamente a 100 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            100,
            'Lidocaína'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          100
        );

        expect(
          resultado.volumenMl
        ).toBe(
          50
        );
      }
    );

    test(
      'Lidocaína mantiene máximo de 100 mg sobre 100 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            100.1,
            'Lidocaína'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          100
        );

        expect(
          resultado.volumenMl
        ).toBe(
          50
        );
      }
    );

    // ==================================================
    // LORAZEPAM
    // ==================================================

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
        ).toBeCloseTo(
          0.5
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.25
        );
      }
    );

    // ==================================================
    // MIDAZOLAM
    // ==================================================

    test(
      'Midazolam calcula 4.95 mg exactamente a 16.5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            16.5,
            'Midazolam'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          4.95
        );
      }
    );

    test(
      'Midazolam limita la dosis a 5 mg sobre 16.5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            16.6,
            'Midazolam'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          5
        );

        expect(
          resultado.volumenMl
        ).toBe(
          5
        );
      }
    );

    // ==================================================
    // MORFINA
    // ==================================================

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
        ).toBeCloseTo(
          0.5
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.5
        );
      }
    );

    // ==================================================
    // NALOXONA
    // ==================================================

    test(
      'Naloxona calcula 400 exactamente a 40 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            40,
            'Naloxona'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          400
        );

        expect(
          resultado.volumenMl
        ).toBe(
          10
        );

        expect(
          resultado.unidad
        ).toBe(
          'g'
        );

        expect(
          resultado
            .requiereConfirmacionUnidad
        ).toBe(
          true
        );
      }
    );

    test(
      'Naloxona mantiene la dosis máxima sobre 40 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            40.1,
            'Naloxona'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          400
        );

        expect(
          resultado.volumenMl
        ).toBe(
          10
        );

        expect(
          resultado.unidad
        ).toBe(
          'g'
        );

        expect(
          resultado
            .requiereConfirmacionUnidad
        ).toBe(
          true
        );
      }
    );

    // ==================================================
    // NEOSTIGMINA
    // ==================================================

    test(
      'Neostigmina llega a 2.5 mg exactamente a 50 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            50,
            'Neostigmina'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          2.5
        );

        expect(
          resultado.volumenMl
        ).toBe(
          5
        );
      }
    );

    test(
      'Neostigmina mantiene máximo de 2.5 mg sobre 50 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            50.1,
            'Neostigmina'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          2.5
        );

        expect(
          resultado.volumenMl
        ).toBe(
          5
        );
      }
    );

    // ==================================================
    // ROCURONIO
    // ==================================================

    test(
      'Rocuronio reproduce exactamente la fórmula del Excel para 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Rocuronio'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          3
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.3
        );
      }
    );

    test(
      'Rocuronio utiliza 0.6 mg/kg exactamente a 50 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            50,
            'Rocuronio'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          30
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          3
        );
      }
    );

    test(
      'Rocuronio cambia a 2.5 mg cuando el peso supera 50 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            50.1,
            'Rocuronio'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          2.5
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.25
        );
      }
    );

    // ==================================================
    // VECURONIO
    // ==================================================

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
        ).toBeCloseTo(
          0.5
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          5
        );
      }
    );

    // ==================================================
    // VERAPAMILO
    // ==================================================

    test(
      'Verapamilo llega a 10 mg exactamente a 100 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            100,
            'Verapamilo'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          10
        );

        expect(
          resultado.volumenMl
        ).toBe(
          4
        );
      }
    );

    test(
      'Verapamilo mantiene máximo de 10 mg sobre 100 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            100.1,
            'Verapamilo'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          10
        );

        expect(
          resultado.volumenMl
        ).toBe(
          4
        );
      }
    );
  }
);