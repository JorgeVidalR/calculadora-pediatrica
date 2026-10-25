import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  obtenerPesoDesdeParametro,
} from '../src/domain/patient/routeWeight';

describe(
  'obtenerPesoDesdeParametro',
  () => {

    test(
      'convierte correctamente un peso decimal',
      () => {
        expect(
          obtenerPesoDesdeParametro(
            '26.6'
          )
        ).toBe(26.6);
      }
    );

    test(
      'acepta coma como separador decimal',
      () => {
        expect(
          obtenerPesoDesdeParametro(
            '26,6'
          )
        ).toBe(26.6);
      }
    );

    test(
      'acepta un peso entero',
      () => {
        expect(
          obtenerPesoDesdeParametro(
            '20'
          )
        ).toBe(20);
      }
    );

    test(
      'acepta un peso sobre 30 kg',
      () => {
        expect(
          obtenerPesoDesdeParametro(
            '45'
          )
        ).toBe(45);
      }
    );

    test(
      'rechaza undefined',
      () => {
        expect(
          obtenerPesoDesdeParametro(
            undefined
          )
        ).toBeNull();
      }
    );

    test(
      'rechaza texto vacío',
      () => {
        expect(
          obtenerPesoDesdeParametro(
            ''
          )
        ).toBeNull();
      }
    );

    test(
      'rechaza espacios vacíos',
      () => {
        expect(
          obtenerPesoDesdeParametro(
            '   '
          )
        ).toBeNull();
      }
    );

    test(
      'rechaza texto no numérico',
      () => {
        expect(
          obtenerPesoDesdeParametro(
            'abc'
          )
        ).toBeNull();
      }
    );

    test(
      'rechaza NaN escrito como texto',
      () => {
        expect(
          obtenerPesoDesdeParametro(
            'NaN'
          )
        ).toBeNull();
      }
    );

    test(
      'rechaza peso igual a cero',
      () => {
        expect(
          obtenerPesoDesdeParametro(
            '0'
          )
        ).toBeNull();
      }
    );

    test(
      'rechaza peso negativo',
      () => {
        expect(
          obtenerPesoDesdeParametro(
            '-5'
          )
        ).toBeNull();
      }
    );

    test(
      'si Expo Router entrega un array utiliza el primer valor',
      () => {
        expect(
          obtenerPesoDesdeParametro(
            [
              '18.5',
              '20',
            ]
          )
        ).toBe(18.5);
      }
    );

    test(
      'rechaza array vacío',
      () => {
        expect(
          obtenerPesoDesdeParametro(
            []
          )
        ).toBeNull();
      }
    );
  }
);