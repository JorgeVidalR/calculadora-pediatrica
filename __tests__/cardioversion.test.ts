import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  calcularCardioversion,
} from '../src/domain/resuscitation/cardioversion';

describe(
  'Cardioversión según Hoja de PARO',
  () => {

    test(
      'calcula 0.5 J/kg correctamente para 10 kg',
      () => {

        const resultado =
          calcularCardioversion(
            10
          );

        expect(
          resultado.dosis05JouleKg
        ).toBe(5);
      }
    );

    test(
      'calcula 1 J/kg correctamente para 10 kg',
      () => {

        const resultado =
          calcularCardioversion(
            10
          );

        expect(
          resultado.dosis1JouleKg
        ).toBe(10);
      }
    );

    test(
      'elimina decimales igual que INT del Excel',
      () => {

        const resultado =
          calcularCardioversion(
            26.6
          );

        expect(
          resultado.dosis05JouleKg
        ).toBe(13);

        expect(
          resultado.dosis1JouleKg
        ).toBe(26);
      }
    );

    test(
      'trunca correctamente 0.5 J/kg',
      () => {

        const resultado =
          calcularCardioversion(
            5.5
          );

        expect(
          resultado.dosis05JouleKg
        ).toBe(2);

        expect(
          resultado.dosis1JouleKg
        ).toBe(5);
      }
    );
  }
);