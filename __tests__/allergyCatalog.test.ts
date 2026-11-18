import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  alergiaYaRegistrada,
  normalizarTextoAlergia,
  obtenerSugerenciasAlergia,
} from '../src/domain/patient/allergyCatalog';

describe(
  'Autocompletado de alergias',
  () => {

    test(
      'normaliza mayúsculas y minúsculas',
      () => {

        expect(
          normalizarTextoAlergia(
            'MIDAZOLAM'
          )
        ).toBe(
          'midazolam'
        );
      }
    );

    test(
      'normaliza tildes',
      () => {

        expect(
          normalizarTextoAlergia(
            'Fenitoína'
          )
        ).toBe(
          'fenitoina'
        );
      }
    );

    test(
      'encuentra Midazolam escribiendo mida',
      () => {

        const resultado =
          obtenerSugerenciasAlergia(
            'mida',
            []
          );

        expect(
          resultado
        ).toContain(
          'Midazolam'
        );
      }
    );

    test(
      'encuentra Fenitoína sin escribir tilde',
      () => {

        const resultado =
          obtenerSugerenciasAlergia(
            'fenitoina',
            []
          );

        expect(
          resultado
        ).toContain(
          'Fenitoína'
        );
      }
    );

    test(
      'encuentra calcio dentro del nombre',
      () => {

        const resultado =
          obtenerSugerenciasAlergia(
            'calcio',
            []
          );

        expect(
          resultado
        ).toContain(
          'Cloruro de calcio'
        );

        expect(
          resultado
        ).toContain(
          'Gluconato de calcio'
        );
      }
    );

    test(
      'no sugiere una alergia ya registrada',
      () => {

        const resultado =
          obtenerSugerenciasAlergia(
            'mida',
            [
              'Midazolam',
            ]
          );

        expect(
          resultado
        ).not.toContain(
          'Midazolam'
        );
      }
    );

    test(
      'detecta duplicado ignorando mayúsculas',
      () => {

        expect(
          alergiaYaRegistrada(
            'MIDAZOLAM',
            [
              'Midazolam',
            ]
          )
        ).toBe(
          true
        );
      }
    );

    test(
      'detecta duplicado ignorando tildes',
      () => {

        expect(
          alergiaYaRegistrada(
            'Fenitoina',
            [
              'Fenitoína',
            ]
          )
        ).toBe(
          true
        );
      }
    );

    test(
      'no considera duplicado un nombre diferente',
      () => {

        expect(
          alergiaYaRegistrada(
            'Diazepam',
            [
              'Midazolam',
            ]
          )
        ).toBe(
          false
        );
      }
    );

    test(
      'limita sugerencias',
      () => {

        const resultado =
          obtenerSugerenciasAlergia(
            'a',
            [],
            3
          );

        expect(
          resultado.length
        ).toBeLessThanOrEqual(
          3
        );
      }
    );
  }
);