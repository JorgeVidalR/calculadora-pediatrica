import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  medicamentoCoincideConAlergia,
  obtenerNombreBaseMedicamento,
} from '../src/domain/patient/medicationAllergy';

describe(
  'Coincidencia de alergias con medicamentos',
  () => {

    test(
      'Ketamina Sedación usa Ketamina como nombre base',
      () => {

        expect(
          obtenerNombreBaseMedicamento(
            'Ketamina (Sedación)'
          )
        ).toBe(
          'Ketamina'
        );
      }
    );

    test(
      'Ketamina Anestesia usa Ketamina como nombre base',
      () => {

        expect(
          obtenerNombreBaseMedicamento(
            'Ketamina (Anestesia)'
          )
        ).toBe(
          'Ketamina'
        );
      }
    );

    test(
      'Propofol 1% usa Propofol como nombre base',
      () => {

        expect(
          obtenerNombreBaseMedicamento(
            'Propofol 1%'
          )
        ).toBe(
          'Propofol'
        );
      }
    );

    test(
      'Propofol 2% usa Propofol como nombre base',
      () => {

        expect(
          obtenerNombreBaseMedicamento(
            'Propofol 2%'
          )
        ).toBe(
          'Propofol'
        );
      }
    );

    test(
      'un medicamento normal conserva su nombre',
      () => {

        expect(
          obtenerNombreBaseMedicamento(
            'Fentanilo'
          )
        ).toBe(
          'Fentanilo'
        );
      }
    );

    test(
      'detecta Fentanilo directamente',
      () => {

        expect(
          medicamentoCoincideConAlergia(
            'Fentanilo',
            [
              'Fentanilo',
            ]
          )
        ).toBe(
          true
        );
      }
    );

    test(
      'detecta coincidencia sin importar mayúsculas',
      () => {

        expect(
          medicamentoCoincideConAlergia(
            'Midazolam',
            [
              'midazolam',
            ]
          )
        ).toBe(
          true
        );
      }
    );

    test(
      'Ketamina declarada marca Ketamina Sedación',
      () => {

        expect(
          medicamentoCoincideConAlergia(
            'Ketamina (Sedación)',
            [
              'Ketamina',
            ]
          )
        ).toBe(
          true
        );
      }
    );

    test(
      'Ketamina declarada marca Ketamina Anestesia',
      () => {

        expect(
          medicamentoCoincideConAlergia(
            'Ketamina (Anestesia)',
            [
              'Ketamina',
            ]
          )
        ).toBe(
          true
        );
      }
    );

    test(
      'Propofol declarado marca Propofol 1%',
      () => {

        expect(
          medicamentoCoincideConAlergia(
            'Propofol 1%',
            [
              'Propofol',
            ]
          )
        ).toBe(
          true
        );
      }
    );

    test(
      'Propofol declarado marca Propofol 2%',
      () => {

        expect(
          medicamentoCoincideConAlergia(
            'Propofol 2%',
            [
              'Propofol',
            ]
          )
        ).toBe(
          true
        );
      }
    );

    test(
      'no utiliza coincidencias parciales',
      () => {

        expect(
          medicamentoCoincideConAlergia(
            'Fentanilo',
            [
              'Fenta',
            ]
          )
        ).toBe(
          false
        );
      }
    );

    test(
      'no considera medicamentos diferentes',
      () => {

        expect(
          medicamentoCoincideConAlergia(
            'Midazolam',
            [
              'Ketamina',
            ]
          )
        ).toBe(
          false
        );
      }
    );

    test(
      'lista vacía nunca genera alerta',
      () => {

        expect(
          medicamentoCoincideConAlergia(
            'Propofol 1%',
            []
          )
        ).toBe(
          false
        );
      }
    );
  }
);