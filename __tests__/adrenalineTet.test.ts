import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  calcularAdrenalinaTet,
} from '../src/domain/medications/adrenalineTet';

// ==================================================
// TESTS
// ==================================================

describe(
  'Adrenalina por TET según Hoja de PARO',
  () => {

    test(
      'utiliza dosis de 0.1 mg/kg',
      () => {

        const resultado =
          calcularAdrenalinaTet(
            10
          );

        expect(
          resultado.dosisPorKgMg
        ).toBe(
          0.1
        );
      }
    );

    test(
      'calcula correctamente para 10 kg',
      () => {

        const resultado =
          calcularAdrenalinaTet(
            10
          );

        expect(
          resultado.dosisTotalMg
        ).toBeCloseTo(
          1
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          1
        );
      }
    );

    test(
      'calcula correctamente para 5 kg',
      () => {

        const resultado =
          calcularAdrenalinaTet(
            5
          );

        expect(
          resultado.dosisTotalMg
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

    test(
      'calcula correctamente con peso decimal',
      () => {

        const resultado =
          calcularAdrenalinaTet(
            26.6
          );

        expect(
          resultado.dosisTotalMg
        ).toBeCloseTo(
          2.66
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          2.66
        );
      }
    );

    test(
      'utiliza concentración de 1 mg/ml',
      () => {

        const resultado =
          calcularAdrenalinaTet(
            10
          );

        expect(
          resultado.concentracionMgMl
        ).toBe(
          1
        );
      }
    );

    test(
      'la preparación es sin diluir',
      () => {

        const resultado =
          calcularAdrenalinaTet(
            10
          );

        expect(
          resultado.preparacion
        ).toBe(
          'Sin diluir'
        );

        expect(
          resultado.via
        ).toBe(
          'TET'
        );
      }
    );
  }
);