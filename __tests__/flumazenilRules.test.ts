import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  calcularFlumazenil,
  GUIA_FLUMAZENIL,
} from '../src/domain/medications/flumazenilRules';

describe(
  'Flumazenil pediátrico',
  () => {

    test(
      'utiliza 0.01 mg/kg por administración',
      () => {

        const resultado =
          calcularFlumazenil(
            5
          );

        expect(
          resultado
            .dosisPorAdministracion
            .dosisMgKg
        ).toBe(
          0.01
        );

        expect(
          resultado
            .dosisPorAdministracion
            .dosisFinalMg
        ).toBeCloseTo(
          0.05
        );

        expect(
          resultado
            .dosisPorAdministracion
            .volumenMl
        ).toBeCloseTo(
          0.5
        );
      }
    );

    test(
      'aplica máximo de 0.2 mg por administración',
      () => {

        const resultado =
          calcularFlumazenil(
            30
          );

        expect(
          resultado
            .dosisPorAdministracion
            .dosisCalculadaMg
        ).toBeCloseTo(
          0.3
        );

        expect(
          resultado
            .dosisPorAdministracion
            .dosisFinalMg
        ).toBe(
          0.2
        );

        expect(
          resultado
            .dosisPorAdministracion
            .volumenMl
        ).toBe(
          2
        );

        expect(
          resultado
            .dosisPorAdministracion
            .limitadaPorMaximo
        ).toBe(
          true
        );
      }
    );

    test(
      'define hasta cinco administraciones',
      () => {

        expect(
          GUIA_FLUMAZENIL
            .maximoAdministraciones
        ).toBe(
          5
        );
      }
    );

    test(
      'máximo total corresponde a 0.05 mg/kg en pesos pequeños',
      () => {

        const resultado =
          calcularFlumazenil(
            10
          );

        expect(
          resultado
            .dosisMaximaTotalMg
        ).toBeCloseTo(
          0.5
        );
      }
    );

    test(
      'máximo total absoluto es 1 mg',
      () => {

        const resultado =
          calcularFlumazenil(
            30
          );

        expect(
          resultado
            .dosisMaximaTotalPorPesoMg
        ).toBeCloseTo(
          1.5
        );

        expect(
          resultado
            .dosisMaximaTotalMg
        ).toBe(
          1
        );
      }
    );

    test(
      'utiliza concentración de 0.1 mg/ml',
      () => {

        const resultado =
          calcularFlumazenil(
            5
          );

        expect(
          resultado
            .concentracionMgMl
        ).toBe(
          0.1
        );
      }
    );

    test(
      'incluye advertencia sobre edad',
      () => {

        const resultado =
          calcularFlumazenil(
            5
          );

        expect(
          resultado
            .advertenciaEdad
        ).toContain(
          '1 año'
        );
      }
    );

    test(
      'incluye advertencia sobre convulsiones',
      () => {

        const resultado =
          calcularFlumazenil(
            5
          );

        expect(
          resultado
            .advertenciaSeguridad
        ).toContain(
          'convulsiones'
        );
      }
    );

    test(
      'rechaza pesos inválidos',
      () => {

        expect(
          () =>
            calcularFlumazenil(
              0
            )
        ).toThrow();

        expect(
          () =>
            calcularFlumazenil(
              -5
            )
        ).toThrow();
      }
    );
  }
);