import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  deserializarAlergias,
  limpiarAlergias,
  medicamentoTieneAlergia,
  normalizarNombreAlergia,
  serializarAlergias,
} from '../src/domain/patient/allergies';

// ==================================================
// TESTS
// ==================================================

describe(
  'Alergias del paciente',
  () => {

    // ==================================================
    // NORMALIZACIÓN
    // ==================================================

    test(
      'normaliza mayúsculas y espacios',
      () => {

        expect(
          normalizarNombreAlergia(
            '  FENTANILO  '
          )
        ).toBe(
          'fentanilo'
        );
      }
    );

    test(
      'ignora acentos al comparar',
      () => {

        expect(
          normalizarNombreAlergia(
            'Lidocaína'
          )
        ).toBe(
          'lidocaina'
        );
      }
    );

    // ==================================================
    // LIMPIEZA
    // ==================================================

    test(
      'elimina alergias vacías',
      () => {

        expect(
          limpiarAlergias([
            'Fentanilo',
            '',
            '   ',
          ])
        ).toEqual([
          'Fentanilo',
        ]);
      }
    );

    test(
      'elimina duplicados aunque cambien mayúsculas',
      () => {

        expect(
          limpiarAlergias([
            'Fentanilo',
            'fentanilo',
            ' FENTANILO ',
          ])
        ).toEqual([
          'Fentanilo',
        ]);
      }
    );

    // ==================================================
    // COINCIDENCIA
    // ==================================================

    test(
      'detecta una alergia declarada',
      () => {

        const resultado =
          medicamentoTieneAlergia(
            'Fentanilo',
            [
              'Fentanilo',
              'Ketamina',
            ]
          );

        expect(
          resultado
        ).toBe(
          true
        );
      }
    );

    test(
      'detecta coincidencia aunque cambie el uso de acentos',
      () => {

        const resultado =
          medicamentoTieneAlergia(
            'Lidocaína',
            [
              'Lidocaina',
            ]
          );

        expect(
          resultado
        ).toBe(
          true
        );
      }
    );

    test(
      'no inventa alergias por coincidencia parcial',
      () => {

        const resultado =
          medicamentoTieneAlergia(
            'Fentanilo',
            [
              'Fenta',
            ]
          );

        expect(
          resultado
        ).toBe(
          false
        );
      }
    );

    test(
      'no marca un medicamento distinto',
      () => {

        const resultado =
          medicamentoTieneAlergia(
            'Ketamina',
            [
              'Fentanilo',
            ]
          );

        expect(
          resultado
        ).toBe(
          false
        );
      }
    );

    // ==================================================
    // SERIALIZACIÓN
    // ==================================================

    test(
      'serializa y recupera las alergias',
      () => {

        const original = [
          'Fentanilo',
          'Ketamina',
        ];

        const serializado =
          serializarAlergias(
            original
          );

        const recuperado =
          deserializarAlergias(
            serializado
          );

        expect(
          recuperado
        ).toEqual(
          original
        );
      }
    );

    test(
      'rechaza parámetros inválidos sin producir error',
      () => {

        expect(
          deserializarAlergias(
            'esto no es JSON'
          )
        ).toEqual(
          []
        );
      }
    );

    test(
      'acepta parámetros en formato array de Expo Router',
      () => {

        const parametro = [
          '["Fentanilo"]',
          'otro',
        ];

        expect(
          deserializarAlergias(
            parametro
          )
        ).toEqual([
          'Fentanilo',
        ]);
      }
    );
  }
);